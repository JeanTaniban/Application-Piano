"""Serve the self-contained Nota application exclusively on loopback.

No dependency on a Termux-specific Python package is required.
"""

from argparse import ArgumentParser
import json
from xml.etree import ElementTree as ET
if __package__:
    from .import_musicxml import read_score
else:
    from import_musicxml import read_score
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import unquote


class NotaHandler(BaseHTTPRequestHandler):
    html = b""
    root = Path(".")
    cached_integral = None
    cached_mozart = None

    def do_GET(self):
        path = unquote(self.path.split("?", 1)[0].split("#", 1)[0])
        if path in ("/", "/index.html"):
            self.send_response(200)
            self.send_header("Content-Type", "text/html; charset=utf-8")
            body = self.html
        elif path == "/integrale.html":
            target = self.root / "integrale.html"
            if not target.is_file():
                self.send_error(404, "Partition indisponible")
                return
            body = target.read_bytes()
            self.send_response(200)
            self.send_header("Content-Type", "text/html; charset=utf-8")
        elif path in ("/api/score/fuer-elise", "/api/score/mozart-k545"):
            try:
                mozart = path.endswith("mozart-k545")
                cache_key = "cached_mozart" if mozart else "cached_integral"
                if getattr(type(self), cache_key) is None:
                    if mozart:
                        source_path = "scores/source/mozart-k545-mvt1.musicxml"
                        url = "https://github.com/sightreader/sheet-music/blob/master/Mozart%20-%20Sonata%20No.%2016%20Mvt.%201.musicxml"
                        license_name, expected_measures, expected_notes = "SightReader MIT", 73, 1279
                    else:
                        source_path = "scores/source/fuer-elise.musicxml"
                        url = "https://github.com/sightreader/sheet-music/blob/master/Beethoven%20-%20Bagatelle%20No.%2025%20%28Fur%20Elise%29.musicxml"
                        license_name, expected_measures, expected_notes = "OpenScore (CC0)", 106, 815
                    content = (self.root / source_path).read_bytes()
                    data = read_score(content, source_url=url, license_=license_name)
                    if data["measureCount"] != expected_measures or data["noteCount"] != expected_notes:
                        raise ValueError("Édition de référence non conforme")
                    setattr(type(self), cache_key, json.dumps(data, ensure_ascii=False,
                                          separators=(",", ":")).encode("utf-8"))
                body = getattr(type(self), cache_key)
            except (OSError, ValueError, ET.ParseError) as error:
                self.log_error("Import de la partition : %s", error)
                self.send_error(503, "Partition indisponible")
                return
            self.send_response(200)
            self.send_header("Content-Type", "application/json; charset=utf-8")
        elif path == "/healthz":
            self.send_response(200)
            self.send_header("Content-Type", "text/plain; charset=utf-8")
            body = b"nota-ok\n"
        elif (path.startswith('/src/') and path.endswith('.mjs')) or path.startswith('/vendor/pitchplease/'):
            # Serve only the explicit application modules and pinned model files.
            relative = path.lstrip('/')
            target = (self.root / relative).resolve()
            try:
                target.relative_to(self.root)
            except ValueError:
                self.send_error(404, "Ressource introuvable")
                return
            if not target.is_file() or target.name.startswith('.') or any(part.startswith('.') for part in target.relative_to(self.root).parts):
                self.send_error(404, "Ressource introuvable")
                return
            extension = target.suffix.lower()
            content_types = {'.mjs':'text/javascript; charset=utf-8', '.js':'text/javascript; charset=utf-8', '.wasm':'application/wasm', '.bin':'application/octet-stream', '.json':'application/json; charset=utf-8'}
            if extension not in content_types:
                self.send_error(404, "Ressource introuvable")
                return
            self.send_response(200)
            self.send_header('Content-Type', content_types[extension])
            body = target.read_bytes()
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
    NotaHandler.root = args.root.resolve()
    NotaHandler.html = (NotaHandler.root / "index.html").read_bytes()
    with ThreadingHTTPServer(("127.0.0.1", args.port), NotaHandler) as server:
        print(f"Nota lancé sur http://localhost:{args.port}", flush=True)
        server.serve_forever(poll_interval=0.2)


if __name__ == "__main__":
    main()
