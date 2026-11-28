# CDC de mission — Chapitres progressifs de Für Elise
Date : 28 novembre 2026.

## Objectif
Répartir l’œuvre intégrale de Beethoven en 16 jours cumulés, jusqu'aux 127 passages de mesures de la performance, tout en conservant la source OpenScore CC0 et les règles de validation sans tempo.

## Périmètre inclus
- Choix et déblocage d'un jour, avec nombre de mesures croissant et travail depuis le début.
- Jour 1 : 4 passages ; jour 10 : 64 ; jour 16 : 127 passages incluant les reprises, jusqu'à la fin.
- Sauvegarde par jour et par nombre de mains, sessions re-jouables.
- Bouton « Jour suivant », page courante, manuel des notes et microphone inchangés.
- Conservation de l'ancienne progression intégrale dans un mode libre distinct.
- Tests avec données synthétiques, sur l'édition de référence réelle et dans Chromium.

## Exclusions
Conversion des 29 autres œuvres, certification complète de la gravure, mesure du micro sur téléphone, interprétation du rythme par l'élève.

## Tests attendus
- Module : 16 seuils strictement croissants, dernier seuil couvrant toutes les attaques.
- Sauvegarde : pas de déblocage prématuré, reprise après rechargement, mains indépendantes, données invalides bornées.
- Source : 127 passages et dernière attaque incluse, deux mains et une main.
- Navigateur : accès au jour 1, sauvegarde après validation, déblocage du jour 2, impossibilité de sauter le verrou, accès libre à l'œuvre entière, lecture/partition toujours fonctionnelles.
- Non-régression des autres modes et du serveur loopback.

## Risques
La longueur de la journée 16 est importante ; un futur découpage « nouveauté seule » pourra s'ajouter sans modifier la partition source. L'édition demeure expérimentale pour les détails de notation. Un microphone réel peut présenter des échecs de reconnaissance.
