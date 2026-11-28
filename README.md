# Nota — Lecture de notes et oreille musicale

Application musicale en français pour **Chrome sur Android**, utilisable avec un instrument ou la voix. Le projet utilise un **HTML principal** (`index.html`) et des modules JavaScript locaux sous `src/` : aucun build et aucun serveur Internet ne sont nécessaires.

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

## Mode Histoire — 30 extraits pianistiques (1 ou 2 mains)

- **30 jours**, désormais avec des thèmes connus et variés : *Ode à la joie*, *Für Elise*, *Korobeïniki* (mélodie folklorique connue via Tetris), *Marche turque*, *Canon de Pachelbel*, *Dans l’antre du roi de la montagne*, *Casse-Noisette*, *The Entertainer*, *Sakura Sakura*, *La Marseillaise* et d'autres.
- Ces **extraits pédagogiques volontairement courts (environ huit mesures)** sont des adaptations simplifiées originales ; ils ne sont **pas des partitions intégrales, ni des transcriptions critiques fidèles** des sources historiques. Les accords de main gauche sont créés pour Nota. Voir [le catalogue détaillé](docs/CATALOGUE-30-MORCEAUX.md).
- **Histoire → Une main** : joue les notes de la mélodie sur la portée en clé de sol.
- **Histoire → Deux mains** : mélodie à droite (clé de sol) et accords de trois notes à gauche (clé de fa), un accord au début de chaque mesure, avec maintien possible pendant la suite.
- **Écouter** joue le thème en respectant les durées pédagogiques affichées. **Pour valider, seuls les numéros des notes et leurs octaves comptent** : ni la durée, ni la régularité, ni le tempo, ni la dynamique ne sont vérifiés.
- La partition complète est disponible avec **⛶ Partition** (défilement et suivi automatique). Elle présente noires, croches et blanches, des barres de mesure, les ♯ et les lignes supplémentaires. Des rondes sont utilisées pour les accords main gauche.
- Le bouton **? Manuel** (vue normale et plein écran) rappelle la lecture en clé de sol/fa, les figures rythmiques (ronde 4, blanche 2, noire 1, croche ½), les mesures à 4 temps et les altérations.
- Le nombre d'essais dépend des réglages. Une erreur ne fait jamais passer à la note suivante. Après épuisement, il faut recommencer l'étape.
- Chaque monde possède sa propre progression sauvegardée localement. Les premiers niveaux commencent avec des thèmes plus attractifs que *Frère Jacques* ; les anciens jours sont remplacés. Les niveaux déjà débloqués restent débloqués en nombre, mais leurs titres changent.
- Aucun morceau pop récent protégé n'a été recopié : un projet personnel hébergé dans un dépôt public n'annule pas les droits sur ces compositions.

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
node tests/test_score_view.mjs
node tests/test_ledger_lines.js
```

Les tests utilisent des signaux ou des détecteurs simulés. Ils ne constituent pas une mesure de reconnaissance sur un piano réel.

## La de référence dans le mode Oreille musicale

L'interrupteur **« La 440 Hz avant la note »** est accessible directement sous la note cachée, uniquement dans le mode **Oreille musicale** :

- **Activé** : Nota joue d'abord La4 (440 Hz), puis la note à retrouver.
- **Désactivé** : Nota joue uniquement la note à retrouver.
- Le changement est immédiat, la note courante est réécoutée avec le nouveau réglage et le score n'est pas réinitialisé.
- Le choix reste mémorisé et synchronisé avec **Réglages → La 440 Hz de référence**.

## Diagnostic micro

En cas de blocage, dérouler **Diagnostic du microphone** sous le bouton et noter l'origine (`http:`), le caractère sûr (`oui`), l'état de l'API et le nom de l'erreur. Le microphone doit être autorisé à la fois pour Chrome dans les paramètres Android et pour `localhost` dans Chrome.

## Documents

- [`CDC.md`](./CDC.md) : cahier des charges fonctionnel de référence.
- [`docs/CDC-MISSION-TERMUX.md`](./docs/CDC-MISSION-TERMUX.md) : objectifs et critères de cette mise en dépôt.
- [`docs/CATALOGUE-30-MORCEAUX.md`](./docs/CATALOGUE-30-MORCEAUX.md) : liste complète des thèmes et leurs limites.
- [`docs/CDC-MISSION-30-MORCEAUX.md`](./docs/CDC-MISSION-30-MORCEAUX.md) : critères de validation du nouveau catalogue.

## Tests et limites

Le moteur original V2 a été vérifié avec **17 tests unitaires** et deux scénarios de navigateur simulé (lecture, oreille, notes justes/fausses, refus micro). Le navigateur de test n'utilise **pas** le véritable microphone Android ; le premier test acoustique sur le téléphone reste nécessaire.

Le HTML est l’entrée de l’application et les modules métier sont dans `src/`. Les modes Lecture et Oreille valident une note isolée ; en Histoire deux mains, un accord peut être reconnu par le modèle optionnel installé. Les tests de navigateur utilisent un microphone simulé : la précision du modèle devra être mesurée sur ton piano et ton téléphone Android. Aucun son n'est téléchargé ni conservé pendant les exercices.

## Licence

MIT (voir `LICENSE`). Les formes des clés de sol/fa proviennent de Noto Music, voir `assets/NOTICE.txt` dans les sources V2 d'origine. Le HTML autonome intègre ces tracés sous forme de données SVG, sans redistribution de police.

## Vue Partition — mode histoire (paysage)

Dans **Histoire**, le bouton **⛶ Partition** situé sur la portée ouvre une vue dédiée. L'affichage compact habituel reste disponible. La partition complète est présentée horizontalement : des mesures pédagogiques de **4 temps**, parfois avec trois, quatre ou cinq notes de mélodie, en clé de sol, et en monde **Deux mains**, clé de fa avec un accord tenu sur chaque mesure. Elle affiche des croches, noires, blanches, rondes, des ♯ et les lignes supplémentaires. Elle **ne contrôle pas** le rythme joué ni les nuances.

- La vue demande le **plein écran** et le **paysage** à Chrome Android. Selon le téléphone, ces autorisations peuvent être refusées : dans ce cas, l'affichage immersif reste utilisable et il faut tourner manuellement le téléphone.
- La note attendue est surlignée, les notes terminées deviennent atténuées, et la partition **défile automatiquement** à mesure que le joueur valide ses notes.
- Un balayage horizontal permet d'explorer librement le morceau ; cela **suspend le suivi automatique**, jusqu'à un appui sur **Recentrer**.
- **Réglages** ouvre le même panneau qu'en mode compact (nombre d'essais, sensibilité du micro). **Écouter** joue le morceau ; **Micro** active ou coupe la reconnaissance dans la vue partition ; **Quitter** revient à l'affichage normal sans perdre l'étape en cours.
- La progression et la validation restent exactement les mêmes dans les deux présentations. En mode deux mains, le détecteur polyphonique local PitchPlease demeure nécessaire.

Tests : `node tests/test_score_view.mjs`, `python tests/check_score_browser.py` (Playwright et Chromium requis seulement pour le test de navigateur). Le plein écran et la rotation forcée sont **à vérifier sur Chrome Android réel** : un navigateur de bureau ne peut pas valider ces comportements système.

## Exactitude des partitions (travail en cours)

**Les 30 exercices existants sont des extraits pédagogiques, pas les morceaux intégraux.** Il ne faut pas les confondre avec des partitions certifiées. Voir [l'audit de fidélité](docs/AUDIT-EDITIONS-INTEGRALES.md).

La première partition intégrale de référence, **Für Elise** (édition OpenScore CC0, 106 mesures), se trouve dans `scores/source/fuer-elise.musicxml`. La source est archivée ; **la version jouable de huit mesures n'a pas encore été remplacée**. Le lecteur actuel ne prend pas correctement en charge toutes les voix, reprises et octaves d'une œuvre intégrale.

Importer, sans modifier la source ni inventer d'accompagnement :

```bash
python tools/import_musicxml.py scores/source/fuer-elise.musicxml /tmp/fuer-elise-import.json \
  --source-url "https://github.com/sightreader/sheet-music/blob/master/Beethoven%20-%20Bagatelle%20No.%2025%20%28Fur%20Elise%29.musicxml" \
  --license "OpenScore CC0"
python -m unittest discover -s tests -p 'test_musicxml_import.py' -v
```

Le JSON est un **format de travail**, non une édition jouable. La conversion ne devient fiable qu'après tests complets du jeu, du rendu et des reprises.


## Lecteur expérimental de Für Elise, édition complète

Dans **Histoire**, utiliser le lien **« Découvrir Für Elise intégral »** ou ouvrir directement
http://localhost:8000/integrale.html

Ce lecteur séparé exploite le MusicXML **OpenScore CC0** archivé dans le dépôt
(106 mesures écrites, 815 notes, 127 passages de mesure après reprises). Les attaques évaluées sont celles de la vraie partition, et non les accords inventés des anciens extraits. **Aucune évaluation du rythme.** Une seule main (partie haute) ou deux mains. Le modèle PitchPlease local est nécessaire pour valider des accords acoustiques, y compris si plusieurs notes sont écrites pour la main droite.

L'interface utilise six mesures par page, permet de parcourir la partition et suit automatiquement la progression. La lecture audio couvre la page courante. L'état est conservé séparément pour une et deux mains.

**Statut : expérimental, pas encore certifié « édition intégrale jouable sans erreur ».** L'affichage pédagogique ne retranscrit pas encore toutes les subtilités de l'édition (par exemple les faisceaux, triolets et octaves graphiques). Les tests automatiques de conversion et de répétition sont disponibles dans GitHub Actions ; la comparaison visuelle et le microphone réel sur Android restent à effectuer.

[CDC du lecteur expérimental](docs/CDC-MISSION-LECTEUR-INTEGRAL.md).

## Für Elise intégral : progression sur 16 jours (nouveau)

La partition de référence OpenScore CC0 est utilisée **sans inventer de notes**. Dans **Histoire → Découvrir Für Elise intégral** (`/integrale.html`), la liste des jours propose désormais **16 sessions cumulatives** : jour 1 = 4 passages de mesures, jour 10 = 64 passages et jour 16 = l'ensemble des 127 passages après reprises (106 mesures écrites). Tous les jours redémarrent au début et ajoutent progressivement de nouvelles mesures, sans évaluer le rythme.

- Un jour est débloqué **seulement après la réussite du précédent**, et la réussite est sauvegardée localement.
- Les progressions **une main** et **deux mains** sont distinctes ; reprendre une session retrouve la bonne étape.
- Le bouton **Jour suivant** apparaît après la dernière attaque du jour. Les jours déjà acquis peuvent être rejoués.
- **Œuvre entière · mode libre** garde l'accès à la partition intégrale, ainsi que l'ancienne sauvegarde de la page intégrale. Ce mode n'entraîne pas de déblocage automatique des jours.
- Le micro PitchPlease ou le clavier manuel servent à valider les hauteurs ; **l'exactitude acoustique Android reste à mesurer**.

Important : cette progression organise une édition intégrale expérimentale, sans prétendre que la gravure et toutes les indications instrumentales soient déjà certifiées. Les 29 autres thèmes du catalogue restent à convertir individuellement, avec leurs sources de référence.

### Deuxième partition intégrale en préparation

Une source du **premier mouvement de la Sonate K.545 de Mozart** (73 mesures, deux portées) est archivée sous `scores/source/mozart-k545-mvt1.musicxml`. La provenance et la licence MIT du dépôt source sont documentées dans [SOURCE-MOZART-K545.md](docs/SOURCE-MOZART-K545.md). Cette œuvre n'apparaît **pas encore** comme exercice jouable : ses reprises doivent être ajoutées puis vérifiées avant de l'activer. Il s'agit de progresser vers des partitions intégrales, sans transformer de faux extraits en « versions exactes ».

### Mozart K.545 maintenant jouable en version intégrale expérimentale

Depuis **Histoire → Mozart K.545**, le premier mouvement de la Sonate n°16 est désormais accessible sur 16 jours cumulatifs, avec 73 mesures écrites et **146 passages après les deux reprises**. La source est l'édition MusicXML sous licence MIT archivée dans le dépôt. Comme pour Für Elise, le mode libre préserve la partition complète, et les sauvegardes sont **isolées par œuvre et par main**.

Le piano n'est évalué que sur les hauteurs. Le lecteur est encore expérimental : gravure complexe, ornements, éditions différentes et reconnaissance réelle du microphone nécessitent d'autres vérifications. Cette œuvre constitue une **deuxième partition intégrale expérimentale**, et non une transcription musicologique certifiée.
