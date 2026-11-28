# Nota — Lecture de notes et oreille musicale

Application musicale en français pour **Chrome sur Android**, utilisable avec un instrument ou la voix. Le projet est actuellement fourni sous la forme d'un **HTML autonome** (`index.html`) : aucun build et aucune dépendance JavaScript ne sont nécessaires.

## Fonctions

- Mode **Lecture** : clé de sol, clé de fa ou mélange, difficultés et altérations.
- Mode **Oreille** : entendre une note cachée et la reproduire ; La4 (440 Hz) de référence facultatif.
- Reconnaissance d'une note isolée via microphone (analyse locale), essais et scores.
- Clavier tactile de secours sans microphone ; paramètres persistants sur l'appareil.

## Installer dans Termux (Android)

Installer une version récente de Termux depuis F-Droid ou GitHub (ne pas mélanger les sources des extensions). Dans un Termux neuf :

```bash
pkg update && pkg upgrade -y
pkg install -y git python gh
mkdir -p ~/projets
cd ~/projets
git clone https://github.com/JeanTaniban/Application-Piano.git
cd Application-Piano
bash scripts/installer-raccourcis-termux.sh
source ~/.bashrc
```

Si le dépôt est **déjà cloné** : `cd ~/projets/Application-Piano && git pull --ff-only` avant l'installation des raccourcis.

## Démarrer et arrêter Nota

| Commande | Effet |
| --- | --- |
| `piano` | Démarre Nota si nécessaire et ouvre `http://localhost:8000` dans le navigateur |
| `piano status` | Vérifie si Nota fonctionne |
| `piano stop` | Arrête seulement le serveur Nota |
| `stop piano` | Équivalent à `piano stop` si `stop` n'était pas déjà occupé par une autre commande |
| `piano restart` | Arrêt, puis redémarrage |

Le serveur tourne en arrière-plan, reste accessible **uniquement** sur `127.0.0.1`, et expose seulement la page de Nota (pas les autres fichiers du dépôt, ni `.git`). Il s'arrête explicitement avec `piano stop` ; quitter le terminal ne l'arrête normalement pas, mais Android peut supprimer les processus si Termux est forcé à s'arrêter ou optimisé en arrière-plan.

Il ne faut pas ouvrir directement `index.html` depuis le gestionnaire de fichiers Android : `content://` peut bloquer le microphone. Ouvrir plutôt **http://localhost:8000** et autoriser le micro dans Chrome. Ni hébergement Internet ni compte supplémentaire nécessaires au fonctionnement local.

Les journaux sont conservés dans `~/.local/state/nota/server.log` (ne sont pas envoyés sur GitHub).

## Ajouter un raccourci sur l'écran d'accueil Android

1. Installer **Termux:Widget** depuis la **même source** que Termux (F-Droid avec F-Droid, GitHub avec GitHub) : https://github.com/termux/termux-widget
2. Ajouter le widget Termux:Widget sur l'écran d'accueil Android ; rafraîchir la liste si nécessaire.
3. Cliquer sur **Nota-demarrer** pour démarrer/ouvrir Nota, ou **Nota-arreter** pour arrêter le serveur.

L'installateur place deux vrais scripts exécutables dans `~/.shortcuts/` (et non des liens symboliques), conformément aux restrictions de Termux:Widget. Sur certains Android, le lancement automatique du navigateur depuis l'arrière-plan peut être empêché : dans ce cas, ouvrir manuellement `http://localhost:8000`.

Après modification du code : `git pull --ff-only` dans le dépôt, puis `piano restart` pour prendre en compte le nouvel HTML. Un nouveau lancement n'ajoute pas une deuxième instance du serveur.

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

## Notes hors portée (mise à jour novembre 2026)

- **Débutant** : cinq lignes, sans lignes supplémentaires.
- **Intermédiaire** : notes proches au-dessus et au-dessous, avec petites lignes supplémentaires.
- **Avancé** : notes plus hautes et plus basses (étendue approximativement d'une octave au-delà de la portée, selon la clé et la tessiture détectable).
- La portée se redimensionne verticalement pour ne pas couper les notes extrêmes.
- La détection micro accepte une plage élargie ; les sons purs synthétiques Do1 à Do7 ont été vérifiés. Avec un instrument réel, la précision dépend du micro, de l'instrument et de l'environnement.

Test supplémentaire facultatif (avec Node.js) : `node tests/test_ledger_lines.js`.

## Diagnostic micro

En cas de blocage, dérouler **Diagnostic du microphone** sous le bouton et noter l'origine (`http:`), le caractère sûr (`oui`), l'état de l'API et le nom de l'erreur. Le microphone doit être autorisé à la fois pour Chrome dans les paramètres Android et pour `localhost` dans Chrome.

## Documents

- [`CDC.md`](./CDC.md) : cahier des charges fonctionnel de référence.
- [`docs/CDC-MISSION-TERMUX.md`](./docs/CDC-MISSION-TERMUX.md) : objectifs et critères de cette mise en dépôt.

## Tests et limites

Le moteur original V2 a été vérifié avec **17 tests unitaires** et deux scénarios de navigateur simulé (lecture, oreille, notes justes/fausses, refus micro). Le navigateur de test n'utilise **pas** le véritable microphone Android ; le premier test acoustique sur le téléphone reste nécessaire.

La version du dépôt est monofichier ; les sources originales modulaires et les suites de tests correspondantes ont été conservées dans l'archive V2 de développement mais ne sont pas incluses ici. Fonction actuelle : **une note à la fois**, pas d'accords. Aucun son n'est téléchargé ni conservé par Nota.

## Licence

MIT (voir `LICENSE`). Les formes des clés de sol/fa proviennent de Noto Music, voir `assets/NOTICE.txt` dans les sources V2 d'origine. Le HTML autonome intègre ces tracés sous forme de données SVG, sans redistribution de police.
