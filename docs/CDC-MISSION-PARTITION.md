# CDC de mission — Partition immersive et défilement automatique

Date : 28 novembre 2026

## Objectif

Ajouter au mode Histoire une vue de partition horizontale plein écran, adaptée au paysage Android, sans modifier la logique de validation des notes ni les mondes à une/deux mains.

## Périmètre inclus

- Bouton Partition depuis la notation compacte, retour à la vue normale.
- Génération d'une portée continue sur huit mesures (32 événements), barres de mesure, clés et lignes supplémentaires.
- En deux mains : deuxième portée en clé de fa, accords sur des rondes à chaque mesure.
- Suivi automatique de la note active, visualisation des étapes réussies et futures.
- Défilement manuel avec suspension du suivi, bouton Recentrer.
- Plein écran et demande d'orientation paysage, avec dégradation progressive si indisponibles.
- Accès aux réglages, écoute intégrale et bouton micro dans la vue.
- Tests unitaires et tests du parcours Chromium.

## Exclus

- Nouvelle méthode de reconnaissance, analyse rythmique, import MusicXML, gravure automatique avec changement de système, tablatures et doigtés.
- Garantie de verrouillage de l'orientation (dépend d'Android et du navigateur).

## Fichiers

- `src/score-view.mjs` : dessin SVG pur et calcul de suivi.
- `index.html` : interface, commandes, affichage, mode plein écran et adaptation.
- `tests/test_score_view.mjs` et `tests/check_score_browser.py` : non-régression.
- `CDC.md`, `README.md`, ce document : spécifications et consignes.

## Critères et tests

- Portées et hauteurs exactes (y compris Do4 sous clé de sol), barres et accords.
- Aucun clippage même pour des notes au-dessus et au-dessous.
- Aucun saut automatique en cas d'erreur ; suivi après une réponse correcte.
- Défilement manuel conservé jusqu'au recentrage explicite.
- Aucun rechargement du jour ni interruption du micro lors de l'ouverture/fermeture.
- Le panneau de réglages reste utilisable pendant le plein écran.
- Le serveur Termux délivre le nouveau module local et bloque `.git`.

## Risques et limites

- Selon Chrome Android, `requestFullscreen()` ou `screen.orientation.lock()` peut échouer ; l'interface doit rester exploitable.
- Affichage horizontal d'une seule ligne pédagogique ; pas de mesures multi-voix rythmiquement exactes.
- La capture audio réelle du piano et la rotation forcée doivent être validées sur Android.
- Un accord de main gauche est une ronde sur quatre événements de mélodie ; le logiciel ne contrôle pas sa tenue exacte.
