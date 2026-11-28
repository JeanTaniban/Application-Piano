# CDC de mission — Interrupteur La 440 Hz en Oreille musicale

Date : 28 novembre 2026.

## Objectif
Permettre de choisir immédiatement, dans le mode Oreille musicale, si Nota joue le La 440 Hz avant la note mystère.

## Inclus
- Interrupteur accessible sans ouvrir les réglages.
- Synchronisation bidirectionnelle avec le paramètre `referenceLa` existant.
- Sauvegarde locale ; aucun effacement des scores.
- Réécoute immédiate de la note courante après changement, sans redémarrage de session.
- Accessibilité au clavier, label associé au contrôle, affichage de l'état.
- Tests de non-régression Lecture, Oreille, Histoire et Partition.

## Exclus
Aucun changement du détecteur micro, de la plage de notes ni du moteur polyphonique. Aucun changement de synthèse musicale, sauf l'activation du La existant.

## Fichiers
`index.html`, `README.md`, `CDC.md`, `tests/test_ear_reference.mjs`, `.github/workflows/test-ear-reference.yml`.

## Tests prévus et critères
1. Interface Chromium Android simulé : interrupteur visible seulement en Oreille, états corrects, changement en cours d'exercice, dialogue Réglages cohérent, scores conservés.
2. Test Node avec faux moteur sonore : paramètres et lecture changent, aucune lecture hors mode Oreille et aucune réécoute pendant une correction.
3. Suites de non-régression Node et Python déjà présentes.
4. Passage de la CI GitHub Actions avant livraison.

## Limites et risques
Pas de validation acoustique réelle sur Android ; Chromium sert à valider l'interface et les appels audio simulés. L'API audio réelle et ses permissions restent inchangées.
