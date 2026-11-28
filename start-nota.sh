#!/data/data/com.termux/files/usr/bin/bash
# Compatibilité avec l'ancienne commande de démarrage.
set -euo pipefail
cd -- "$(dirname -- "$0")"
exec python3 tools/piano_cli.py start
