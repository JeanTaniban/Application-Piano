"""Lifecycle manager for the local Nota server.

Usage: piano [start|stop|status|restart]
The server process is identified before termination to avoid killing unrelated PIDs.
"""

import argparse
import fcntl
import json
import os
from pathlib import Path
import shutil
import signal
import socket
import subprocess
import sys
import time
from urllib.error import URLError
from urllib.request import urlopen

ROOT = Path(__file__).resolve().parents[1]
SERVER = (ROOT / "tools" / "nota_server.py").resolve()
STATE_DIR = Path(os.environ.get("NOTA_STATE_DIR", str(Path.home() / ".local" / "state" / "nota"))).expanduser()
PIDFILE = STATE_DIR / "server.json"
LOGFILE = STATE_DIR / "server.log"
PORT = int(os.environ.get("NOTA_PORT", "8000"))
URL = f"http://localhost:{PORT}"


def read_state():
    try:
        state = json.loads(PIDFILE.read_text(encoding="utf-8"))
        return state if isinstance(state, dict) else None
    except (OSError, ValueError):
        return None


def process_is_ours(state):
    if not state or state.get("port") != PORT or state.get("root") != str(ROOT):
        return False
    try:
        pid = int(state["pid"])
        if pid <= 1:
            return False
        cmdline = Path(f"/proc/{pid}/cmdline").read_bytes().decode("utf-8", "replace").split("\0")
        # Never signal a PID that doesn't exactly match the process we launched.
        expected = [str(SERVER), "--port", str(PORT), "--root", str(ROOT)]
        return any(cmdline[i:i + len(expected)] == expected for i in range(len(cmdline)))
    except (OSError, KeyError, TypeError, ValueError):
        return False


def server_is_healthy():
    try:
        with urlopen(f"http://127.0.0.1:{PORT}/healthz", timeout=0.35) as response:
            return response.status == 200 and response.read(64).strip() == b"nota-ok"
    except (OSError, URLError):
        return False


def port_is_occupied():
    try:
        with socket.create_connection(("127.0.0.1", PORT), timeout=0.25):
            return True
    except OSError:
        return False


def cleanup_state():
    try:
        PIDFILE.unlink(missing_ok=True)
    except OSError as exc:
        print(f"Impossible de retirer l'état du serveur : {exc}", file=sys.stderr)


def open_browser():
    if os.environ.get("NOTA_NO_BROWSER") == "1":
        return
    opener = shutil.which("termux-open-url")
    if opener:
        try:
            subprocess.Popen([opener, URL], stdin=subprocess.DEVNULL,
                             stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL,
                             start_new_session=True)
            print("Ouverture du navigateur demandée.")
        except OSError as exc:
            print(f"Impossible d'ouvrir le navigateur automatiquement : {exc}")
    else:
        print(f"Ouvre cette adresse dans Chrome : {URL}")


def start():
    if not 1024 <= PORT <= 65535:
        print("Le port demandé doit être compris entre 1024 et 65535.", file=sys.stderr)
        return 2
    state = read_state()
    if process_is_ours(state) and server_is_healthy():
        print(f"Nota est déjà lancé : {URL}")
        open_browser()
        return 0
    if process_is_ours(state):
        print("Le processus Nota existe mais ne répond pas. Vérifie le journal avant de relancer.", file=sys.stderr)
        return 1
    if port_is_occupied():
        print(f"Le port {PORT} est déjà utilisé par un autre serveur. Rien n'a été arrêté.", file=sys.stderr)
        return 1
    if state and not process_is_ours(state):
        cleanup_state()
    STATE_DIR.mkdir(parents=True, exist_ok=True, mode=0o700)
    cmd = [sys.executable, str(SERVER), "--port", str(PORT), "--root", str(ROOT)]
    with LOGFILE.open("ab") as log:
        process = subprocess.Popen(cmd, stdin=subprocess.DEVNULL, stdout=log,
                                   stderr=subprocess.STDOUT, start_new_session=True,
                                   cwd=str(ROOT), close_fds=True)
    PIDFILE.write_text(json.dumps({"pid": process.pid, "port": PORT, "root": str(ROOT)}), encoding="utf-8")
    PIDFILE.chmod(0o600)
    for _ in range(50):
        if process.poll() is not None:
            print(f"Nota s'est arrêté au démarrage (code {process.returncode}). Consulte {LOGFILE}", file=sys.stderr)
            cleanup_state()
            return 1
        if process_is_ours(read_state()) and server_is_healthy():
            print(f"Nota démarré : {URL} (PID {process.pid})")
            open_browser()
            return 0
        time.sleep(0.1)
    print(f"Démarrage non confirmé. Consulte {LOGFILE}", file=sys.stderr)
    if process_is_ours(read_state()):
        process.terminate()
    cleanup_state()
    return 1


def stop():
    state = read_state()
    if not process_is_ours(state):
        if state:
            print("Ancien état détecté ; aucun autre processus ne sera arrêté.")
            cleanup_state()
        else:
            print("Nota est déjà arrêté.")
        return 0
    pid = int(state["pid"])
    try:
        os.kill(pid, signal.SIGTERM)
    except ProcessLookupError:
        cleanup_state()
        print("Nota était déjà arrêté.")
        return 0
    for _ in range(40):
        if not process_is_ours(state) or not server_is_healthy():
            cleanup_state()
            print("Nota arrêté.")
            return 0
        time.sleep(0.1)
    print("Arrêt demandé, mais le processus répond encore. Consulte le diagnostic.", file=sys.stderr)
    return 1


def status():
    state = read_state()
    if process_is_ours(state) and server_is_healthy():
        print(f"Nota actif : {URL} (PID {state['pid']})")
        return 0
    if port_is_occupied():
        print(f"Le port {PORT} est occupé, mais pas par ce serveur Nota.")
        return 1
    print("Nota arrêté.")
    return 1


def main():
    parser = argparse.ArgumentParser(description="Contrôle de Nota dans Termux")
    parser.add_argument("action", nargs="?", choices=("start", "stop", "status", "restart"), default="start")
    args = parser.parse_args()
    # Deux widgets/claviers lancés simultanément ne doivent jamais créer
    # deux serveurs concurrents ni écraser leur PID.
    STATE_DIR.mkdir(parents=True, exist_ok=True, mode=0o700)
    with (STATE_DIR / "control.lock").open("a+") as lock:
        fcntl.flock(lock.fileno(), fcntl.LOCK_EX)
        if args.action == "start":
            return start()
        if args.action == "stop":
            return stop()
        if args.action == "status":
            return status()
        result = stop()
        return start() if result == 0 else result


if __name__ == "__main__":
    sys.exit(main())
