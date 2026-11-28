# Nota — Lecture de notes et oreille musicale

Application musicale en français pour **Chrome sur Android**, utilisable avec un instrument ou la voix. Le projet est actuellement fourni sous la forme d'un **HTML autonome** (`index.html`) : aucun build et aucune dépendance JavaScript ne sont nécessaires.

## Fonctions

- Mode **Lecture** : clé de sol, clé de fa ou mélange, difficultés et altérations.
- Mode **Oreille** : entendre une note cachée et la reproduire ; La4 (440 Hz) de référence facultatif.
- Reconnaissance d'une note isolée via microphone (analyse locale), essais et scores.
- Clavier tactile de secours sans microphone ; paramètres persistants sur l'appareil.

## Installer et lancer dans Termux (Android)

Installer une version récente de Termux (F-Droid ou version officielle GitHub). Dans Termux neuf :

```bash
pkg update && pkg upgrade -y
pkg install -y git python gh
mkdir -p ~/projets
cd ~/projets
git clone https://github.com/JeanTaniban/Application-Piano.git
cd Application-Piano
bash start-nota.sh
```

Dans Chrome Android, ouvrir **http://localhost:8000** et cliquer sur **« Activer le microphone »**. Autoriser le micro pour cette adresse. **Ne pas** ouvrir directement `index.html` depuis le gestionnaire de fichiers Android : `content://` peut bloquer l'API du microphone. `localhost` est considéré comme une origine fiable par Chrome.

Le serveur écoute uniquement `127.0.0.1` : ni compte, ni hébergement distant, ni connexion Internet nécessaires pour les exercices après le clonage. Laisser Termux tourner pendant la séance. Arrêt : `Ctrl+C` dans Termux.

## Git propre sous Termux

Après authentification GitHub via `gh auth login --web --git-protocol https` puis `gh auth setup-git` :

```bash
cd ~/projets/Application-Piano
git status
git pull --ff-only
# modifier les fichiers du projet
git add index.html
git commit -m "feat: amélioration des exercices"
git push
```

Ne jamais committer de mot de passe, token, `.env` ou enregistrements vocaux. `git pull --ff-only` avant chaque nouvelle modification. Ne pas utiliser `git push --force` sur `main`.

## Tests rapides

```bash
python -m unittest discover -s tests -v
```

Ces tests statiques contrôlent la présence des composants et du moteur. Le moteur source V2 avait passé **17 tests unitaires** et des tests de navigateur avec microphone **simulé**. Cela ne remplace pas un test acoustique sur Android. La version publiée est monofichier ; les sources originales modulaires ont été conservées dans l'archive V2 de développement, mais ne figurent pas dans ce dépôt.

## Diagnostic micro

En cas de blocage, dérouler **Diagnostic du microphone** sous le bouton et noter l'origine (`http:`), le caractère sûr (`oui`), l'état de l'API et le nom de l'erreur. Le microphone doit être autorisé à la fois pour Chrome dans les paramètres Android et pour `localhost` dans Chrome.

## Documents

- [CDC.md](CDC.md) : cahier des charges fonctionnel de référence.
- [docs/CDC-MISSION-TERMUX.md](docs/CDC-MISSION-TERMUX.md) : mission de cette livraison.

## Limites et licence

Une seule note est reconnue à la fois, pas d'accords. Le téléphone doit accorder l'autorisation micro et laisser Termux actif. L'audio est traité localement, sans stockage ni transfert réseau.

Licence MIT (voir `LICENSE`). Les tracés SVG des clés musicales sont issus des glyphes Noto Music sous SIL Open Font License 1.1 ; aucune police n'est redistribuée.
