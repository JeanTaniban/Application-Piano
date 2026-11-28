# Mission — Préparer la Sonate K.545 de Mozart

## Objectif
Archiver le premier mouvement entier de la sonate K.545, sous licence documentée, et vérifier l'extraction de ses deux mains et de sa structure.

## Inclus
- MusicXML original et licence MIT du dépôt SightReader.
- Contrôles de 73 mesures, de la présence des deux portées et des marqueurs de reprises.
- Métadonnées de provenance.
- Non-régression de l'import MusicXML de Für Elise.

## Exclus
- Intégration dans l'interface : elle sera entreprise après la prise en charge sûre des reprises implicites.
- Contrôle acoustique réel.
- Validation musicologique externe.

## Tests attendus
- Vérification Git du fichier original.
- Tests Python de l'importateur sur les deux œuvres.
- GitHub Actions concluants.

## Risques
La première reprise est implicite au début de la partition : le lecteur Für Elise ne sait pas encore gérer correctement cette structure. Aucun accompagnement ne sera inventé.
