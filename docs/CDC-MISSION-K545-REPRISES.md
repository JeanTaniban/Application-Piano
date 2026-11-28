# Mission — Reprises implicites de Mozart K.545
Date : 28 novembre 2026.

## Objectif
Prendre en charge l'absence de barre de début de reprise, sans affecter les reprises à fins alternatives de Für Elise.

## Inclus
- Définition du début implicite de répétition pour un mouvement.
- Rejet des nombres de reprises et des fins alternatives non gérées.
- Parcours des 73 mesures écrites de Mozart : 146 passages exécutés avec les deux reprises.
- Vérification du total d'événements et de la gravure affichée sur l'intégralité des mesures de l'édition.
- Tests de non-régression de Für Elise.

## Exclusions
Pas encore de nouveau bouton Mozart : publication après que le lecteur et ses tests soient vérifiés. Évaluation du rythme inchangée.

## Critères
- Pour Mozart, 146 passages, jamais plus ou moins, bon point de reprise aux mesures 1 et 29, dernière mesure 73 conservée.
- Pour Für Elise, séquence de 127 passages strictement inchangée.
- Comptes des notes au rendu cohérents avec les sources, à une et deux mains.

## Risques
Les fins alternatives associées à des reprises implicites restent volontairement rejetées plutôt que mal interprétées.
