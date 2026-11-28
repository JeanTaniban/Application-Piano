#!/data/data/com.termux/files/usr/bin/bash
# Installation idempotente des commandes utilisateur et des raccourcis Widget.
set -euo pipefail
ROOT="$(cd -- "$(dirname -- "$0")/.." && pwd -P)"
BIN="$HOME/.local/bin"
mkdir -p "$BIN" "$HOME/.shortcuts"

# Utiliser des scripts réels, pas des liens hors de ~/.shortcuts : Widget les refuse.
{
  printf '#!/data/data/com.termux/files/usr/bin/bash\n'
  printf 'exec python3 %q "$@"\n' "$ROOT/tools/piano_cli.py"
} > "$BIN/piano"
chmod 700 "$BIN/piano"

# stop est un mot générique : ne pas écraser un fichier personnel existant.
if [[ ! -e "$BIN/stop" ]]; then
  {
    printf '#!/data/data/com.termux/files/usr/bin/bash\n'
    printf 'if [[ "${1:-}" != piano || "$#" -ne 1 ]]; then echo "Usage : stop piano"; exit 2; fi\n'
    printf 'exec python3 %q stop\n' "$ROOT/tools/piano_cli.py"
  } > "$BIN/stop"
  chmod 700 "$BIN/stop"
else
  echo "La commande 'stop' existe déjà dans $BIN : non remplacée. Utilise 'piano stop'."
fi

for file in "$HOME/.bashrc" "$HOME/.zshrc"; do
  # N'ajouter qu'à la configuration existante, et seulement pour le shell utilisé.
  case "$(basename "${SHELL:-bash}"):$(basename "$file")" in
    bash:.bashrc|zsh:.zshrc) ;;
    *) continue ;;
  esac
  if [[ ! -f "$file" ]] || ! grep -Fq '# NOTA_TERMUX_PATH' "$file"; then
    printf '\n# NOTA_TERMUX_PATH\nexport PATH="$HOME/.local/bin:$PATH"\n' >> "$file"
  fi
done

for shortcut in Nota-demarrer Nota-arreter; do
  case "$shortcut" in
    Nota-demarrer) command=start ;;
    Nota-arreter) command=stop ;;
  esac
  {
    printf '#!/data/data/com.termux/files/usr/bin/bash\n'
    printf 'exec python3 %q %s\n' "$ROOT/tools/piano_cli.py" "$command"
  } > "$HOME/.shortcuts/$shortcut"
  chmod 700 "$HOME/.shortcuts/$shortcut"
done
chmod 700 "$HOME/.shortcuts"
printf '\nInstallation terminée. Lance maintenant :\n'
printf '  source ~/.bashrc\n  piano\n  piano status\n  stop piano (ou piano stop)\n\n'
printf 'Pour un raccourci sur l\047écran d\047accueil : installe Termux:Widget depuis la même source que Termux.\n'
