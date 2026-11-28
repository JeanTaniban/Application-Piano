# Dépendance optionnelle : PitchPlease 3.1.0

Pour activer la reconnaissance polyphonique des accords du monde Deux mains :

```bash
cd ~/projets/Application-Piano
python scripts/install-pitchplease.py
piano restart
```

Le programme télécharge le paquet public `@markusstrasser/pitchplease` depuis le registre npm officiel, vérifie son intégrité SHA512, puis installe localement le script, le worklet, les fichiers WASM et le modèle piano. Licence MIT de la bibliothèque, selon le dépôt de l'auteur : https://github.com/markusstrasser/pitchplease . Les modèles ne sont pas inclus dans le Git de Nota.

Sans ce téléchargement, les deux modes originaux et le monde Une main restent disponibles. La reconnaissance des accords au microphone ne prétend pas fonctionner sans le modèle.
