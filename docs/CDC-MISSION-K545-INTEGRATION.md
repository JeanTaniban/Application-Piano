# Mission — Deuxième œuvre intégrale dans Nota : Mozart K.545
Date : 28 novembre 2026.

## Objectif
Rendre jouable le premier mouvement complet de la Sonate K.545 de Mozart dans le lecteur existant, avec 16 journées progressives et progression propre à l'œuvre.

## Inclus
- API locale pour l'édition MusicXML archivée sous licence MIT.
- Chargement contrôlé de 73 mesures et 1 279 notes non-silences.
- Exécution avec reprises implicite et explicite : 146 passages de mesures.
- Partie une main ou deux mains, 16 jours cumulatifs, mode libre, sauvegarde par œuvre et par main.
- Bouton Mozart dans le mode Histoire, titres et sources cohérents avec l'œuvre chargée.
- Tests de sécurité serveur, intégrité, rendu et parcours Chromium.

## Exclusions
Pas de prétention à une édition musicologique certifiée ; ni évaluation du rythme, ni amélioration du détecteur micro, ni troisième morceau.

## Vérification
- Parcours de reprise simulé sur 146 passages, source valide.
- Vérification du total de notes rendues à chaque page.
- Succès du déblocage, du passage une/deux mains et de la sauvegarde séparée.
- Contrôles d'absence de fuite des sources MusicXML via serveur local.
- Test de perception acoustique sur Android restant nécessaire.

## Risques
La gravure reste pédagogique (faisceaux, ornements et certaines indications complexes), et des notes simultanées peuvent être difficiles à reconnaître au microphone. Les éléments du score ne sont pas volontairement inventés.
