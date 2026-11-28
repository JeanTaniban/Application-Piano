# CDC de mission — Exactitude et intégralité des 30 œuvres

28 novembre 2026. Mode Histoire une et deux mains.

## Objectif
Remplacer les extraits pédagogiques de huit mesures par des **éditions intégrales fidèles à une source vérifiable**, sans invention de notes, de durées, d'accords ni de structure. Le joueur continue à être évalué uniquement sur les hauteurs.

## État confirmé
- **0/30 éditions intégrales jouables et validées**.
- Für Elise : source OpenScore CC0 archivée ; 106 mesures, 815 notes écrites, 127 passages après reprises, lecteur intégral expérimental sur `/integrale.html`.
- L'ancien mode Histoire demeure un extrait provisoire ; le nouveau lecteur intégral est indépendant et n'est pas encore certifié.
- Les 30 extraits existants sont explicitement étiquetés comme tels.

## Périmètre
1. Provenance et licence d'une partition de référence par œuvre.
2. Conversion conservant hauteurs, altérations, durées, deux portées, voix, silences, accords et numéros de mesure.
3. Gestion des reprises, fins alternatives, ornements, tuplets et changements d'octave sans suppression silencieuse.
4. Jeu intégral, rendu fidèle, progression, synthèse et synchronisation des deux mains.
5. Tests automatiques de conversion et d'intégration plus comparaison visuelle de passages délicats.

## Exclusions
Pas de contrôle du tempo du pianiste. Pas d'arrangements modernes protégés sans autorisation. Les œuvres orchestrales nécessitent une réduction piano explicitement choisie.

## Critères d'acceptation
Pour chaque morceau : édition, source, droits et numéro d'œuvre renseignés ; nombre de mesures, notes MIDI, durées, silences et reprises comparés à la source ; aucun événement omis ; tests réussis, écoute et visualisation vérifiées. La fiabilité du microphone physique est contrôlée séparément.

## Risques
Le moteur d'origine est monophonique pour la mélodie et utilise des accords inventés. Le passage au format intégral nécessite une gestion de la polyphonie et des voix, des reprises et de l'affichage long. Une conversion syntaxique correcte ne prouve pas l'exactitude du rendu jouable.

## Tests de cette étape
- 3 tests de conversion exécutés dans GitHub Actions : réussite.
- 106 mesures, 815 notes écrites importées.
- 14 tests Python sur le jeu actuel et l'étiquetage : réussite en environnement de développement.
- 15 groupes de tests JavaScript existants : réussite.
- La validation des morceaux intégraux reste à faire.
