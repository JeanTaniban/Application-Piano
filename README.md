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

Le serveur tourne en arrière-plan, reste accessible **uniquement** sur `127.0.0.1`, et expose uniquement la page, les modules nécessaires et les fichiers du modèle piano s'il est installé (jamais `.git`, documents privés ou fichiers de travail). Il s'arrête explicitement avec `piano stop` ; quitter le terminal ne l'arrête normalement pas, mais Android peut supprimer les processus si Termux est forcé à s'arrêter ou optimisé en arrière-plan.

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

## Mode histoire — piano (1 et 2 mains)

- **Histoire → Une main** : quatre jours d'apprentissage avec *Frère Jacques*, *Au clair de la lune*, *Ode à la joie* et *Ah ! vous dirai-je, maman* (mélodies traditionnelles / classiques, arrangements pédagogiques simplifiés créés pour Nota). Les notes s'affichent en clé de sol et la mélodie complète peut être écoutée avant de la jouer.
- **Histoire → Deux mains** : clé de sol (mélodie main droite) et clé de fa (accord de trois notes main gauche au début de chaque groupe de quatre notes, puis accord éventuellement maintenu). La partition affiche les accords, et le moteur attend les notes simultanées aux étapes d'accord.
- Le joueur avance **uniquement après la bonne note ou le bon accord**. Le nombre d'essais est celui des paramètres : une fois épuisé, un bouton **Réessayer cette étape** est proposé, sans saut automatique.
- La progression des jours est conservée localement et séparément pour les deux mondes. Aucun enregistrement sonore n'est envoyé ou stocké.
- L'exercice ne vérifie pas encore le rythme, la durée ou le doigté ; les accords sont estimés par le microphone et **l'application ne peut pas savoir quelle main presse physiquement les touches**.

### Activer le détecteur polyphonique pour deux mains

Après `git pull --ff-only`, dans Termux, une seule fois avec Internet :

```bash
cd ~/projets/Application-Piano
python scripts/install-pitchplease.py
piano restart
```

L'installateur récupère précisément **PitchPlease 3.1.0** depuis le registre npm officiel, vérifie l'empreinte SHA512 publiée par npm, puis copie dans `vendor/pitchplease/` le module, le modèle piano et les fichiers AudioWorklet/WASM. **Pas besoin de Node.js ni de CDN à l'exécution.** Le paquet est sous licence MIT (voir `vendor/pitchplease/README.md` et la licence livrée par le paquet).

Le modèle n'est **pas** versionné dans GitHub : sans cette installation, les anciens modes et le monde à une main continuent de fonctionner, mais Nota refuse explicitement de faire croire qu'il peut vérifier les accords au micro. Après installation, un modèle se charge au premier démarrage du micro deux mains.

Le détecteur renvoie une liste de notes MIDI et leurs probabilités (hauteur avec octave) ; Nota exige la présence de **toutes les notes attendues**, une stabilité temporelle et l'absence de notes supplémentaires fortement détectées. Les notes encore résonantes de l'accord précédent sont tolérées si l'étape demande uniquement la main droite. Une nouvelle attaque/reprise est nécessaire après les notes répétées.

**Ce qui reste à mesurer sur le téléphone :** taux de succès par accord, faux positifs, délai de validation, CPU et qualité en présence de pédale / réverbération. Dans Histoire → Deux mains, ouvrir **Diagnostic des accords** pour observer les notes détectées, leur probabilité, la charge CPU et la latence estimée par le modèle. Ce sont des mesures de l'algorithme, pas une certification de fiabilité acoustique.

### Tests du parcours

```bash
python -m unittest discover -s tests -v
# Si Node est disponible sur l'appareil ou le PC :
node tests/test_story.mjs
node tests/test_ledger_lines.js
```

Les tests utilisent des signaux ou des détecteurs simulés. Ils ne constituent pas une mesure de reconnaissance sur un piano réel.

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

## Vue Partition — mode histoire (paysage)

Dans **Histoire**, le bouton **⛶ Partition** situé sur la portée ouvre une vue dédiée. L'affichage compact habituel reste disponible. La partition complète est présentée horizontalement : quatre notes de mélodie par mesure, clé de sol et, en monde **Deux mains**, clé de fa avec l'accord de main gauche tenu sur quatre notes. Ce format est pédagogique : il ne contrôle pas encore la durée exacte des notes ni les nuances.

- La vue demande le **plein écran** et le **paysage** à Chrome Android. Selon le téléphone, ces autorisations peuvent être refusées : dans ce cas, l'affichage immersif reste utilisable et il faut tourner manuellement le téléphone.
- La note attendue est surlignée, les notes terminées deviennent atténuées, et la partition **défile automatiquement** à mesure que le joueur valide ses notes.
- Un balayage horizontal permet d'explorer librement le morceau ; cela **suspend le suivi automatique**, jusqu'à un appui sur **Recentrer**.
- **Réglages** ouvre le même panneau qu'en mode compact (nombre d'essais, sensibilité du micro). **Écouter** joue le morceau ; **Micro** active ou coupe la reconnaissance dans la vue partition ; **Quitter** revient à l'affichage normal sans perdre l'étape en cours.
- La progression et la validation restent exactement les mêmes dans les deux présentations. En mode deux mains, le détecteur polyphonique local PitchPlease demeure nécessaire.

Tests : `node tests/test_score_view.mjs`, `python tests/check_score_browser.py` (Playwright et Chromium requis seulement pour le test de navigateur). Le plein écran et la rotation forcée sont **à vérifier sur Chrome Android réel** : un navigateur de bureau ne peut pas valider ces comportements système.
