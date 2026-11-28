# CDC de mission — Commandes de lancement et raccourcis Android

Date : 28 novembre 2026

## Objectif

Permettre de démarrer et d'arrêter l'application Nota dans Termux avec des commandes simples, tout en prenant en charge deux raccourcis sur l'écran d'accueil via Termux:Widget.

## Périmètre inclus

- Commandes `piano`, `piano status`, `piano stop`, `piano restart` et `stop piano` lorsqu'aucune commande utilisateur préexistante `stop` ne doit être écrasée.
- Démarrage en arrière-plan d'un serveur HTTP limité à `127.0.0.1` et à la page Nota.
- Ouverture du navigateur via `termux-open-url` quand disponible.
- Contrôle du processus et vérification de son identité avant arrêt.
- Installation idempotente dans `~/.local/bin` et deux scripts dans `~/.shortcuts/`.
- Documentation et tests reproductibles.

## Périmètre exclu

- Application Android native/APK ; lancement garanti du navigateur sous toutes les restrictions Android.
- Démarrage automatique au démarrage du téléphone.
- Détection ou analyse micro réelle sur le matériel Android.
- Modification des exercices musicaux ou du cahier des charges pédagogique.

## Composants

- `tools/nota_server.py` : HTTP local (seulement `/`, `/index.html`, `/healthz`).
- `tools/piano_cli.py` : gestion PID, santé, journal, verrou et ouverture Chrome.
- `scripts/installer-raccourcis-termux.sh` : installation des commandes et widgets.
- `start-nota.sh` : compatibilité avec l'ancienne commande.
- `tests/test_launcher.py` : tests d'intégration Python.
- `README.md` : installation/usage.

## Risques et prévention

- Un port 8000 occupé par un autre programme doit provoquer une erreur, sans tuer ce programme.
- Un PID réutilisé ou un état périmé ne doit pas provoquer l'arrêt d'un processus tiers.
- Deux démarrages simultanés ne doivent pas créer de doublons.
- Android peut interrompre les processus ou bloquer le lancement d'une activité depuis un widget ; l'utilisateur doit pouvoir démarrer manuellement.
- Les scripts d'utilisateur existants (notamment `stop`) ne sont pas écrasés.

## Critères de validation

1. `piano` fait répondre un vrai HTTP 200 sur l'adresse locale et `piano status` confirme le service.
2. Deux lancements successifs, même simultanés, ne créent pas un deuxième serveur.
3. `stop piano` et `piano stop` arrêtent le bon service et seulement celui-là.
4. Un port occupé est signalé sans opération destructive.
5. Les dossiers de lancement, les commandes et les permissions sont créés de façon idempotente.
6. Le serveur ne donne pas accès aux fichiers privés du dépôt.
7. Les tests standard peuvent être exécutés sans dépendance externe.

## Limites des vérifications

Les tests automatisés sont réalisés dans un environnement Linux ; l'ouverture automatique de Chrome, Termux:Widget et la persistance du serveur lorsque le téléphone est verrouillé nécessitent un test réel sur Android.
