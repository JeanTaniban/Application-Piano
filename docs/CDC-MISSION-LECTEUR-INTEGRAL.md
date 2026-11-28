# CDC de mission — Page intégrale expérimentale « Für Elise »

Date : 28 novembre 2026.

## Objectif
Offrir un premier lecteur du score MusicXML intégral de 106 mesures, avec progression sur les 127 passages de mesure et comparaison des vraies hauteurs des deux mains. Aucun rythme n'est imposé au pianiste.

## Fonctionnalités développées
- Accès depuis le mode Histoire sans remplacer les 30 adaptations existantes.
- Page dédiée en paysage facultatif, partition à plusieurs mesures, défilement et recentrage.
- Import depuis la **source exacte OpenScore CC0** en lecture seule sur le serveur Termux.
- 554 attaques main droite ; 723 attaques deux mains (reprises incluses).
- Affichage des 106 mesures de référence, avec les notes, altérations, silences, valeurs, répétitions et deux portées, paginés pour Android.
- Écoute d'une page avec durées de la source, microphone polyphonique local ou clavier de secours.
- Tentatives limitées, progression par main enregistrée, aucun défilement automatique pendant une exploration manuelle.

## Limites explicites
- Le rendu est **une notation pédagogique**, pas une gravure musicologique exacte : certains faisceaux de croches, indications de 8va, groupes de triolets et détails de voix ne reproduisent pas encore l'édition originale.
- L'exactitude de la hauteur importée et de l'ordre des événements ne certifie pas la lecture acoustique réelle sur Android.
- Les notes tenues et liaisons demandent des essais pratiques ; les notes de grâce sont traitées comme attaques distinctes.
- L'écoute est proposée page par page, sans timbre de piano échantillonné.
- Les modèles PitchPlease doivent être installés séparément ; aucune installation silencieuse ni CDN.

## Tests attendus
- 3 tests Python import source MusicXML.
- Tests Node de 127 passages et de chaque note écrite rendue en une ou deux mains.
- Tests HTTP d'accès à la page et au JSON uniquement autorisé.
- Tests historiques de Nota.
- Test micro réel sur téléphone et contrôle manuel d'affichage vis-à-vis de l'édition OpenScore restent à faire.

## Critère de validation
Cette page reste expérimentale tant que l'affichage, les reprises et la détection acoustique n'ont pas fait l'objet d'une validation complète sur l'instrument.
