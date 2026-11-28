# CDC de mission — Extension des notes hors portée

Date : 28 novembre 2026

## Objectif
Élargir l'apprentissage des notes en clé de sol et de fa, avec lignes supplémentaires au-dessous et au-dessus de la portée. Les notes ne doivent jamais être masquées.

## Inclus
- Étendre la plage des niveaux Intermédiaire et Avancé.
- Dessiner les traits supplémentaires à chaque position appropriée.
- Adapter la zone visible de la portée aux notes extrêmes.
- Ajuster la plage du détecteur pour couvrir les nouvelles notes et borner les questions à sa tessiture.
- Ajouter des tests de géométrie et de signal synthétique.

## Exclus
- Reconnaissance polyphonique, changements du fonctionnement Git/Termux, nouveau mode d'exercice.

## Fichiers
- index.html ; tests/test_ledger_lines.js ; README.md ; ce CDC.

## Tests et critères
- 9 tests Python existants : réussis (environnement Linux).
- Test JavaScript : 18 positions basses/aiguës et nombres de lignes supplémentaires, 2 000 questions et sept fréquences synthétiques Do1–Do7 : réussis (Node.js).
- Contrôle visuel sur Android et capture acoustique réelle : restent à effectuer.

## Risques
Les notes extrêmes réduisent la taille relative de la portée à l'écran. Les fréquences très basses ou très hautes restent sensibles à la qualité du microphone et au timbre de l'instrument.
