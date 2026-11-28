#!/data/data/com.termux/files/usr/bin/bash
# Serveur strictement local, non accessible sur le Wi-Fi.
set -euo pipefail
cd -- "$(dirname -- "$0")"
if ! command -v python >/dev/null 2>&1; then
  echo "Python absent : exécute 'pkg install python -y' dans Termux."
  exit 1
fi
printf '\nNota : ouvre http://localhost:8000 dans Chrome Android.\n'
printf 'Arrêt du serveur : Ctrl+C dans Termux.\n\n'
exec python -m http.server 8000 --bind 127.0.0.1
