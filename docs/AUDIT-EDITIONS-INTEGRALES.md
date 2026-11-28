# Audit de fidélité — mode Histoire

**28 novembre 2026.**

Les 30 exercices introduits dans `src/story-catalog.mjs` comportent actuellement **8 mesures chacun**, avec rythmes pédagogiques et accords de main gauche créés pour Nota. **Aucun de ces 30 exercices ne doit être qualifié d'édition complète et exacte.**

## État de validation

- 30/30 exercices : **extraits pédagogiques, non vérifiés** par comparaison note à note.
- Für Elise : **première édition complète de référence identifiée et archivée**, sous OpenScore CC0 ; édition XML de 106 mesures, avec deux portées et reprises. **Un lecteur intégral expérimental est désormais disponible** sur `/integrale.html`, avec 127 passages de mesure, 554 attaques main droite et 723 attaques deux mains. Le rendu pédagogique et le micro réel ne sont pas encore validés ; l'ancien exercice de huit mesures reste indépendant.
- **Mozart, Sonate K.545 (premier mouvement)** : source MusicXML intégrale de 73 mesures identifiée et archivée sous la licence MIT du dépôt source. Le moteur reconnaît les deux reprises et le morceau est désormais **jouable en version intégrale expérimentale** (146 passages). La gravure, les ornements et la reconnaissance acoustique restent à valider.
- Autres morceaux : sources intégrales et éditions pour piano encore à sélectionner et contrôler.

## Critères obligatoires avant qu'un morceau passe au statut « fidèle »

1. Partition complète de référence clairement identifiable, licence et URL.
2. Concordance du nombre de mesures et des notes écrites, y compris les voix, les deux portées et les altérations.
3. Gestion des silences, accords, valeurs originales, mesures non 4/4, reprises, première/seconde fins, octaves et ornements.
4. Jeu une main sans inventer des notes ni supprimer silencieusement les passages polyphoniques ; jeu deux mains fidèle aux véritables parties de piano.
5. Tests automatiques de conversion, lecture intégrale, rendu et progression, avec contrôle d'un musicien ou comparaison visuelle de passages difficiles.

Les extraits pédagogiques restent utilisables, mais aucun indicateur ne doit les appeler « complets ». Pour les thèmes issus d'œuvres orchestrales, une **réduction pour piano précise et explicitement choisie** est nécessaire ; il n'existe pas une transcription unique et « exacte » de toutes les versions.

Voir `docs/SOURCE-FUR-ELISE.md` pour la première édition archivée.
