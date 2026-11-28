# CDC de mission — 30 thèmes et manuel de partition

Date : 28 novembre 2026

## Objectif
Élargir le mode Histoire de 4 à 30 jours attractifs, avec extraits de thèmes célèbres du domaine public et un manuel rythmique compréhensible.

## Inclus
- 30 morceaux courts, réarrangés et transposés si utile pour la pratique au piano.
- Harmonisations élémentaires à 3 notes pour la main gauche, au début de chaque mesure.
- Rythmes pédagogiques à 4/4 (croche, noire, blanche et rondes de la main gauche).
- Support des altérations ♯ et des lignes supplémentaires dans la partition compacte et continue.
- Un guide rapide accessible depuis le mode compact et la vue plein écran.
- Écoute avec les valeurs pédagogiques ; réponses jugées uniquement sur les hauteurs.
- Progression distincte des mondes une/deux mains préservée dans le stockage local.

## Hors périmètre
- Contrôle du rythme, technique de doigts, transcription fidèle de partitions historiques complètes.
- Chansons pop contemporaines protégées ; usage d'enregistrements ou de MIDI commerciaux.
- Vérification acoustique d'un piano réel dans Chrome Android.

## Fichiers
`src/story-catalog.mjs`, `src/story.mjs`, `src/score-view.mjs`, `index.html`, `tests/test_story.mjs`, `tests/test_score_view.mjs`, `tests/check_browser.py`, `tests/check_score_browser.py`, `tests/test_launcher.py`, `README.md`, `CDC.md`, `docs/CATALOGUE-30-MORCEAUX.md`, ce document.

## Tests et critères
- 30 thèmes distincts, tous dans la plage MIDI du piano.
- Chaque mesure vaut exactement quatre temps ; aucun rythme n'est comparé à la réponse utilisateur.
- 30 partitions une main et 30 partitions deux mains sans clipping, with correct step counts.
- Détecteur polyphonique simulé : accord incomplet et note supplémentaire rejetés ; accord complet accepté.
- Progression par jour et état du stockage ; affichage manuel depuis les deux vues.
- Serveur Termux refuse de servir les fichiers sensibles et expose uniquement les modules demandés.
- Tests Chromium : parcours, notes, écoute, manuel, paramètres, défilement, deux mains.

## Risques et limites
La fidélité musicale des arrangements simplifiés n'est pas attestée par des relevés note par note de partitions de référence ; les thèmes doivent être validés musicalement si une fidélité stricte est exigée. Le modèle d'accords reste non testé sur piano réel. Les choix rythmiques sont pédagogiques et ne représentent pas nécessairement les rythmes d'origine. Le micro et la rotation forcée sont à valider sur le téléphone Android.
