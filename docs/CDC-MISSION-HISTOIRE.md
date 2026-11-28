# CDC mission — Mode histoire et piano polyphonique

**Date :** 28 novembre 2026  
**Dépôt :** `JeanTaniban/Application-Piano`  
**Branche :** `main`

## Objectif
Ajouter un parcours de mélodies à une main puis deux mains, avec une analyse polyphonique ciblée guidée par la partition et un diagnostic mesurable dans Chrome Android.

## Périmètre inclus
- Quatre mélodies traditionnelles / classiques, arrangements pédagogiques originaux, progression par jour.
- Réécoute des mélodies, saisie note par note et accords main gauche à chaque début de groupe de quatre notes.
- Validation stricte des notes et de leurs octaves, essais configurables et absence de passage après échec.
- Rendu double portée avec lignes supplémentaires et prolongement visuel des accords.
- Adaptateur PitchPlease 3.1 (modèle `piano`) et vérificateur de partition `ScoreMatch` indépendant.
- Téléchargement local optionnel via une commande Termux avec intégrité SHA512.
- Contrôles de sécurité du serveur : seuls index, modules JS et modèles nécessaires sont accessibles depuis 127.0.0.1.
- Préservation des deux modes historiques ; mise à jour des instructions et tests.

## Hors périmètre
- Entraînement rythmé et tempo obligatoire ; transcription polyphonique arbitraire ; suivi du doigté.
- Connectivité MIDI, synchronisation entre appareils, cloud, compte utilisateur.
- Garantie de reconnaissance sur piano acoustique sans mesures en situation réelle.

## Architecture et composants
- `index.html` : interface, sessions, lecture, oreille, histoire et moteur de synthèse.
- `src/story.mjs` : données musicales, progression et notation SVG.
- `src/score-match.mjs` : validation indépendante des notes attendues (présence / bruit / stabilité / réarmement).
- `src/polyphonic.mjs` : adaptateur explicite de la bibliothèque externe.
- `scripts/install-pitchplease.py` : installation vérifiée à partir de npm 3.1.0.
- `tools/nota_server.py` : servir uniquement les ressources nécessaires.
- `tests/test_story.mjs`, `tests/test_pitchplease_install.py`, `tests/test_launcher.py` : tests unitaires et d'intégration sans micro réel.

## Risques et mesures
- Faux négatifs et faux positifs du modèle selon téléphone, piano, acoustique et pédale : conserver un diagnostic et refuser les validations sans présence suffisante de notes.
- Fichiers du modèle non versionnés : mode une main accessible, deux mains explicitement indisponible jusqu'à installation.
- Interruption de Termux ou permission micro révoquée : offrir une erreur claire et un redémarrage.
- Régressions sur les anciennes fonctionnalités : conserver leurs composants et exécuter leurs tests.

## Critères et tests
- Exécuter `python -m unittest discover -s tests -v` et `node tests/test_story.mjs`.
- Vérifier le HTML dans Chromium avec les modules de test inlinés : modes, clavier, sélection, accord, absence d'erreurs JavaScript.
- Vérifier la desserte HTTP 200 des modules et l'interdiction 404 des ressources privées.
- Exécuter sur le téléphone le protocole de tests de reconnaissance documenté dans `docs/PROTOCOLE-VALIDATION-PIANO.md`.
- Les tests simulés ne prouvent pas l'aptitude en production de la reconnaissance polyphonique.
