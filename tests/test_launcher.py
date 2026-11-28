"""Integration tests: real background loopback server and safe process lifecycle."""

import json
import os
from pathlib import Path
import socket
import subprocess
import sys
import tempfile
import unittest
from urllib.error import HTTPError
from urllib.request import urlopen

ROOT = Path(__file__).resolve().parents[1]
CLI = ROOT / "tools" / "piano_cli.py"


def unused_port():
    with socket.socket() as sock:
        sock.bind(("127.0.0.1", 0))
        return sock.getsockname()[1]


class LauncherTest(unittest.TestCase):
    def setUp(self):
        self.directory = tempfile.TemporaryDirectory()
        self.port = unused_port()
        self.env = os.environ.copy()
        self.env.update({"NOTA_STATE_DIR": self.directory.name, "NOTA_PORT": str(self.port), "NOTA_NO_BROWSER": "1"})

    def tearDown(self):
        self.run_cli("stop")
        self.directory.cleanup()

    def run_cli(self, *args):
        return subprocess.run([sys.executable, str(CLI), *args], env=self.env,
                              capture_output=True, text=True, timeout=15)

    def test_start_reopen_status_and_stop(self):
        first = self.run_cli("start")
        self.assertEqual(first.returncode, 0, first.stderr)
        with urlopen(f"http://127.0.0.1:{self.port}/", timeout=3) as response:
            self.assertEqual(response.status, 200)
            self.assertIn(b"getUserMedia", response.read())
        self.assertEqual(self.run_cli("status").returncode, 0)
        old = json.loads((Path(self.directory.name) / "server.json").read_text())
        second = self.run_cli("start")
        self.assertEqual(second.returncode, 0, second.stderr)
        self.assertEqual(old["pid"], json.loads((Path(self.directory.name) / "server.json").read_text())["pid"])
        self.assertEqual(self.run_cli("stop").returncode, 0)
        self.assertNotEqual(self.run_cli("status").returncode, 0)

    def test_only_serves_app_and_health(self):
        self.assertEqual(self.run_cli("start").returncode, 0)
        with urlopen(f"http://127.0.0.1:{self.port}/healthz", timeout=3) as response:
            self.assertEqual(response.read(), b"nota-ok\n")
        with self.assertRaises(HTTPError) as err:
            urlopen(f"http://127.0.0.1:{self.port}/.git/config", timeout=3)
        self.assertEqual(err.exception.code, 404)

    def test_local_modules_and_blocked_paths(self):
        self.assertEqual(self.run_cli("start").returncode, 0)
        for path in ("src/story.mjs", "src/story-catalog.mjs", "src/polyphonic.mjs", "src/score-match.mjs", "src/score-view.mjs"):
            with urlopen(f"http://127.0.0.1:{self.port}/{path}", timeout=3) as response:
                self.assertEqual(response.status, 200)
                self.assertIn("javascript", response.headers["Content-Type"])
        for path in ("CDC.md", "tools/nota_server.py", "src/../../.git/config",
                     "vendor/pitchplease/README.md", "src/%2e%2e/index.html"):
            with self.assertRaises(HTTPError, msg=path) as error:
                urlopen(f"http://127.0.0.1:{self.port}/{path}", timeout=3)
            self.assertEqual(error.exception.code, 404)

    def test_refuses_foreign_port_and_never_terminates_foreign_process(self):
        with socket.socket() as blocker:
            blocker.bind(("127.0.0.1", self.port))
            blocker.listen()
            r = self.run_cli("start")
            self.assertNotEqual(r.returncode, 0)
            self.assertIn("déjà utilisé", r.stderr)
            self.assertEqual(self.run_cli("stop").returncode, 0)
            blocker.settimeout(0.1)
            self.assertTrue(blocker.fileno() >= 0)

    def test_pid_reuse_protection(self):
        f = Path(self.directory.name) / "server.json"
        f.write_text(json.dumps({"pid": os.getpid(), "port": self.port, "root": str(ROOT)}))
        self.assertEqual(self.run_cli("stop").returncode, 0)
        self.assertFalse(f.exists())

    def test_install_creates_shell_commands_and_widget_scripts_idempotently(self):
        tmp_home = Path(self.directory.name) / "home"
        tmp_home.mkdir()
        env = self.env.copy()
        env.update({"HOME": str(tmp_home), "SHELL": "/bin/bash"})
        installer = ROOT / "scripts" / "installer-raccourcis-termux.sh"
        for _ in range(2):
            result = subprocess.run(["bash", str(installer)], capture_output=True,
                                    text=True, env=env, timeout=15)
            self.assertEqual(result.returncode, 0, result.stderr)
        rc = (tmp_home / ".bashrc").read_text()
        self.assertEqual(rc.count("# NOTA_TERMUX_PATH"), 1)
        for path in (tmp_home / ".local/bin/piano", tmp_home / ".local/bin/stop",
                     tmp_home / ".shortcuts/Nota-demarrer", tmp_home / ".shortcuts/Nota-arreter"):
            self.assertTrue(path.is_file(), str(path))
            self.assertTrue(os.access(path, os.X_OK))
            self.assertEqual(subprocess.run(["bash", "-n", str(path)]).returncode, 0)
        stop = subprocess.run(["bash", str(tmp_home / ".local/bin/stop"), "piano"],
                              capture_output=True, text=True, env=env, timeout=15)
        self.assertEqual(stop.returncode, 0, stop.stderr)

    def test_simultaneous_starts_are_singleton(self):
        cmds = [[sys.executable, str(CLI), "start"] for _ in range(3)]
        procs = [subprocess.Popen(cmd, env=self.env, stdout=subprocess.PIPE,
                                  stderr=subprocess.PIPE, text=True) for cmd in cmds]
        results = [p.communicate(timeout=15) for p in procs]
        self.assertTrue(all(p.returncode == 0 for p in procs), results)
        self.assertEqual(self.run_cli("status").returncode, 0)
        pid = json.loads((Path(self.directory.name) / "server.json").read_text())["pid"]
        self.assertGreater(pid, 1)


if __name__ == "__main__":
    unittest.main()
