# CDC de mission — Déploiement GitHub et exécution Termux

Date : 28 novembre 2026

## Objectif
Publier Nota V2 dans `JeanTaniban/Application-Piano`, préparer le travail Git et rendre possible son exécution sur Chrome Android avec le microphone via `http://localhost:8000`.

## Inclus
- Application HTML autonome `index.html`.
- Cahier des charges fonctionnel complet `CDC.md`.
- Serveur local lié exclusivement à `127.0.0.1`.
- Instructions pour Git, GitHub et Termux.
- Test de cohérence structurelle reproductible.

## Exclus
- APK, exposition du serveur au réseau public, changement des exercices.
- Validation acoustique réelle sur le téléphone, impossible sans l'appareil.

## Fichiers
`index.html`, `README.md`, `CDC.md`, `start-nota.sh`, `.gitignore`, `LICENSE`, `tests/test_standalone.py`, ce document.

## Critères et risques
- Test des sources V2 : 17 tests unitaires réussis ; tests Chromium simulés réussis.
- Test du HTML autonome : 3 contrôles structurels réussis.
- Reste à vérifier le microphone sur l'Android réel.
- Risque de restrictions Android, performance de détection et nécessité de garder Termux actif.
- Les sources sont monofichier pour faciliter l'exécution, plutôt que modulaires pour faciliter l'évolution.
