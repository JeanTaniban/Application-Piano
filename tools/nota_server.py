"""Serve the self-contained Nota application exclusively on loopback.

No dependency on a Termux-specific Python package is required.
"""

from argparse import ArgumentParser
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path


class NotaHandler(BaseHTTPRequestHandler):
    html = b""

    def do_GET(self):
        path = self.path.split("?", 1)[0].split("#", 1)[0]
        if path in ("/", "/index.html"):
            self.send_response(200)
            self.send_header("Content-Type", "text/html; charset=utf-8")
            body = self.html
        elif path == "/healthz":
            self.send_response(200)
            self.send_header("Content-Type", "text/plain; charset=utf-8")
            body = b"nota-ok\n"
        else:
            self.send_error(404, "Ressource introuvable")
            return
        self.send_header("Cache-Control", "no-store")
        self.send_header("X-Content-Type-Options", "nosniff")
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        self.wfile.write(body)


def main():
    parser = ArgumentParser()
    parser.add_argument("--port", type=int, default=8000)
    parser.add_argument("--root", type=Path, required=True)
    args = parser.parse_args()
    if not 1024 <= args.port <= 65535:
        parser.error("le port doit être compris entre 1024 et 65535")
    NotaHandler.html = (args.root.resolve() / "index.html").read_bytes()
    with ThreadingHTTPServer(("127.0.0.1", args.port), NotaHandler) as server:
        print(f"Nota lancé sur http://localhost:{args.port}", flush=True)
        server.serve_forever(poll_interval=0.2)


if __name__ == "__main__":
    main()
