# Cahier des charges fonctionnel — NOTA

**Application d’entraînement à la lecture des notes et à la reconnaissance auditive**  
**Version du document :** 1.0  
**Date :** 27 novembre 2026  
**Nature du document :** cahier des charges fonctionnel et pédagogique  
**Périmètre :** expérience utilisateur, fonctionnalités, règles des exercices et critères de validation  

> Ce document décrit **ce que Nota doit permettre de faire**, sans imposer de langage, de méthode de développement ou de solution technique. Les fonctionnalités essentielles sont distinguées des améliorations envisageables.

---

## 1. Présentation du projet

### 1.1. Nom

**Nota** — application d’apprentissage et d’entraînement musical.

### 1.2. Contexte

L’apprentissage des notes repose souvent sur deux compétences complémentaires :

- **Lire une note écrite** sur une portée, puis la jouer avec un instrument ou la chanter.
- **Reconnaître une note à l’oreille** et parvenir à la reproduire sans connaître son nom à l’avance.

Les exercices traditionnels nécessitent souvent une correction extérieure ou obligent l’élève à vérifier lui-même ses réponses. Nota a pour but de rendre ces entraînements **autonomes, immédiats et progressifs**.

### 1.3. Finalité

Proposer un outil simple qui présente des exercices musicaux, écoute la réponse de l’utilisateur, indique si elle est correcte et adapte les exercices aux réglages choisis.

L’application doit privilégier **la pratique musicale** plutôt que l’accumulation de menus ou de fonctionnalités complexes.

### 1.4. Public visé

- Débutants qui apprennent à identifier les notes sur une portée.
- Élèves de musique souhaitant s’entraîner régulièrement.
- Instrumentistes voulant améliorer leur déchiffrage.
- Musiciens souhaitant développer leur oreille musicale.
- Utilisateurs souhaitant s’exercer avec leur voix ou un instrument produisant des notes distinctes.

Aucune connaissance particulière de l’informatique ne doit être nécessaire.

---

## 2. Objectifs du logiciel

### 2.1. Objectifs principaux

1. Permettre l’entraînement à la **lecture des notes en clé de sol et en clé de fa**.
2. Permettre l’entraînement à la **reconnaissance auditive** de notes jouées par l’application.
3. Vérifier automatiquement les notes produites par l’utilisateur grâce au microphone.
4. Permettre de régler la difficulté et le déroulement des exercices.
5. Donner un retour clair sur les réussites et les erreurs.
6. Rendre la pratique rapide : ouvrir Nota, choisir un mode et commencer.

### 2.2. Résultats attendus pour l’utilisateur

L’utilisateur doit pouvoir :

- Reconnaître progressivement davantage de notes, dans plusieurs registres.
- Apprendre les positions des notes en clé de sol et en clé de fa.
- Gagner en rapidité lors de la lecture de partitions simples.
- Mieux distinguer et reproduire des hauteurs musicales à l’oreille.
- S’entraîner sans professeur présent pour corriger chaque réponse.
- Constater sa progression au cours d’une séance.

### 2.3. Principes de conception fonctionnelle

- **Simplicité :** l’exercice en cours occupe la place principale à l’écran.
- **Lisibilité :** notes et indications doivent être faciles à voir sur téléphone.
- **Progressivité :** chaque utilisateur choisit son niveau.
- **Autonomie :** l’application guide les actions et corrige les réponses.
- **Transparence :** les erreurs et les limitations sont expliquées clairement.
- **Respect de la pratique :** le logiciel doit laisser le temps de jouer ou de chanter.

---

## 3. Cadre d’utilisation

### 3.1. Appareils et usage

L’application est destinée **en priorité aux téléphones Android**, avec une utilisation simple dans Chrome. Elle doit également rester confortable sur un écran plus grand.

Les exercices sont conçus pour être utilisés :

- Chez soi, pendant une séance de travail musical.
- Avec un instrument de musique ou la voix.
- Durant une courte pause, pour quelques questions.
- En séance libre, sans durée imposée.

### 3.2. Démarrage

À l’ouverture, l’utilisateur doit trouver immédiatement :

1. Le choix du mode d’exercice.
2. L’exercice à réaliser.
3. Une commande claire pour activer l’écoute de son instrument.
4. Un accès simple aux réglages.

L’utilisateur ne doit pas être obligé de créer un compte ou de suivre une procédure d’inscription.

### 3.3. Connexion et disponibilité

L’objectif est que l'entraînement puisse être utilisé **sans connexion Internet permanente**, une fois l’application mise à disposition et ouverte dans des conditions compatibles avec ses fonctions.

Les exercices essentiels ne doivent pas dépendre d’un service externe pendant la séance.

---

## 4. Organisation générale de l’application

L’application comprend **deux modes d’entraînement indépendants** :

| Mode | Consigne donnée à l’utilisateur | Réponse attendue |
|---|---|---|
| **Lecture de notes** | Une note est affichée sur une portée. | Jouer ou chanter la note affichée. |
| **Oreille musicale** | Une note est jouée sans être affichée. | Retrouver et reproduire cette note. |

Le passage d’un mode à l’autre doit être immédiat et facile à comprendre.

Chaque mode utilise un ensemble cohérent de réglages et un suivi des réponses pendant la séance.

---

## 5. Mode 1 — Lecture de notes

### 5.1. Objectif

Entraîner l’utilisateur à **identifier une note sur une portée et à la reproduire**.

### 5.2. Déroulement d’une question

1. Nota affiche une portée et la clé correspondant à l’exercice.
2. Une seule note à identifier apparaît sur la portée.
3. L’utilisateur observe sa position et la joue sur son instrument ou la chante.
4. Nota écoute la réponse.
5. Si la note est correcte, l’application valide la question.
6. Si la note est incorrecte, elle signale l’erreur selon les réglages choisis.
7. La question suivante est proposée lorsque la question actuelle est terminée.

### 5.3. Présentation musicale

L’affichage doit représenter correctement :

- Les cinq lignes de la portée.
- La clé de sol ou la clé de fa.
- La note à jouer, sur une ligne ou dans un interligne.
- Les lignes supplémentaires nécessaires aux notes hors de la portée.
- Les dièses et bémols lorsque ces altérations sont activées.

La représentation doit être fidèle aux conventions musicales usuelles.

### 5.4. Sélection des clés

L’utilisateur peut choisir :

- **Clé de sol uniquement**.
- **Clé de fa uniquement**.
- **Clés de sol et de fa mélangées**, avec une clé choisie pour chaque nouvelle question.

La clé utilisée doit toujours être visible dans ce mode.

### 5.5. Choix des notes

Les notes sont proposées dans la plage correspondant au niveau choisi. L’application doit varier les questions et éviter, dans la mesure du possible, la répétition immédiate de la même note.

Le choix des notes doit être musicalement cohérent avec la clé et la difficulté.

### 5.6. Réponse et correction

- **Bonne réponse :** confirmation visuelle explicite, puis passage à la suite.
- **Mauvaise réponse :** indication d’erreur ; l’utilisateur peut réessayer si des essais restent disponibles.
- **Aucun son détecté :** la question reste en attente, sans sanction.
- **Abandon volontaire :** l’utilisateur peut passer la question et consulter sa correction.

Le comportement en cas d’épuisement des essais est défini à la section 9.

---

## 6. Mode 2 — Oreille musicale

### 6.1. Objectif

Développer la capacité à **reconnaître et reproduire une note entendue**, sans indication visuelle préalable de son identité.

### 6.2. Déroulement d’une question

1. Nota sélectionne une note selon le niveau choisi.
2. L’application joue cette note de manière audible.
3. **La note cible reste cachée** : ni son nom ni sa position sur une portée ne sont affichés.
4. L’utilisateur écoute, puis reproduit la note avec son instrument ou sa voix.
5. Nota vérifie la réponse et annonce si elle est correcte.
6. La question continue, se termine ou affiche la correction, selon le nombre d’essais disponibles.

### 6.3. Écoute et réécoute

L’utilisateur doit pouvoir **réécouter la note cible** à la demande.

Une réécoute de la consigne :

- Ne compte pas comme un essai.
- N’est pas considérée comme une réponse.
- Ne doit pas déclencher une validation de la question.

Le volume du son joué doit être confortable et réglable.

### 6.4. Aide à l’oreille relative — La de référence

Une option permet à Nota de jouer un **La de référence (440 Hz)** avant la note cible.

Lorsque cette aide est activée, chaque nouvelle question suit l’ordre suivant :

1. Lecture du La de référence.
2. Courte séparation perceptible.
3. Lecture de la note à retrouver.
4. Début de la période de réponse.

Cette aide permet à l’utilisateur de comparer les hauteurs plutôt que de devoir retrouver la note à partir de sa seule mémoire auditive.

L’utilisateur peut désactiver cette aide à tout moment. La possibilité de rejouer séparément la référence constitue une amélioration facultative.

### 6.5. Conservation du secret

Tant que la question est en cours :

- Le nom de la note cible n’est pas affiché.
- La note n’apparaît pas sur une portée.
- La correction ne doit pas révéler involontairement la réponse avant la fin.
- L’utilisateur doit pouvoir faire plusieurs tentatives sans divulgation de la solution.

Une fois la question terminée, la réponse correcte est affichée clairement.

### 6.6. Difficulté en mode oreille

La difficulté dépend notamment :

- Du nombre de notes susceptibles d’être proposées.
- De l’étendue des notes disponibles, des graves aux aiguës.
- De l’introduction éventuelle des notes altérées.
- De la présence ou non du La de référence.

L’objectif est de permettre un entraînement progressif, du petit ensemble de notes familières à un ensemble plus large.

---

## 7. Niveaux de difficulté

### 7.1. Niveaux proposés

| Niveau | Lecture de notes | Oreille musicale |
|---|---|---|
| **Débutant** | Notes naturelles, positions simples et plage réduite. | Petit ensemble de notes, registre limité. |
| **Intermédiaire** | Plage plus large, premières lignes supplémentaires, altérations possibles. | Davantage de notes et plage étendue ; altérations possibles. |
| **Avancé** | Grande étendue, lignes supplémentaires, altérations plus fréquentes. | Ensemble étendu de hauteurs, notes naturelles et altérées. |

### 7.2. Personnalisation

Indépendamment du niveau prédéfini, l’utilisateur doit pouvoir, lorsque l’option est disponible :

- Choisir une plage de notes adaptée à son instrument.
- Activer ou désactiver les notes altérées.
- Choisir la clé utilisée en lecture.
- Ajuster le nombre d’essais par question.
- Choisir la longueur de sa séance.

La sélection d’un niveau doit donner un point de départ simple ; la personnalisation ne doit pas être obligatoire.

### 7.3. Cohérence pédagogique

L’application ne doit jamais proposer une note en dehors de la plage de travail explicitement définie par l’utilisateur.

Un niveau plus difficile doit correspondre à un **véritable élargissement de la tâche**, et pas uniquement à un changement de présentation.

---

## 8. Écoute des réponses et reconnaissance des notes

### 8.1. Principe de fonctionnement pour l’utilisateur

Lorsqu’il active l’écoute, Nota peut reconnaître la hauteur de la note qu’il joue ou chante et la comparer à la réponse attendue.

L’état de l’écoute doit être compréhensible :

- Écoute désactivée.
- Autorisation demandée ou en attente.
- Écoute active, en attente d’une note.
- Note entendue, en cours de vérification.
- Réponse validée ou refusée.
- Écoute indisponible, avec explication.

### 8.2. Conditions de validation

Une réponse ne doit être jugée correcte que si :

1. Une note suffisamment nette a été entendue.
2. Sa hauteur correspond à la note demandée.
3. La réponse est assez stable pour être considérée comme volontaire.
4. La note provient de la réponse de l’utilisateur et non du son que Nota vient de produire.

**Par défaut, la note et son octave doivent correspondre à la consigne.** Une validation limitée au nom de la note, indépendamment de l’octave, n’est pas prévue dans le périmètre essentiel.

### 8.3. Tolérance de justesse

La validation doit accepter les petites imprécisions normales d’un instrument ou de la voix, sans confondre deux notes distinctes.

Un réglage de tolérance peut être proposé pour les situations difficiles (instrument peu stable, voix débutante), sans rendre les exercices inutilement permissifs.

### 8.4. Protection contre les fausses réponses

- Un bruit ambiant ne doit pas être interprété comme une réponse certaine.
- Une note trop brève ou instable ne doit pas entraîner une erreur automatique.
- Une note incorrecte tenue longtemps ne doit pas être comptée plusieurs fois de suite comme autant d’essais.
- Les sons diffusés par Nota pour les consignes ou les aides ne doivent pas valider une question.
- Une réponse validée ne doit pas déclencher plusieurs passages à la question suivante.

### 8.5. Activation et arrêt

- L’écoute doit être déclenchée volontairement par l’utilisateur.
- L’utilisateur peut la désactiver facilement.
- Si l’accès au microphone n’est pas disponible, l’application doit l’indiquer sans empêcher l’utilisation des autres fonctions.
- L’application doit rester utilisable en mode silencieux ou sans microphone grâce au clavier de secours.

### 8.6. Limites explicites

Le périmètre initial concerne **une seule note à la fois**.

La reconnaissance simultanée d’accords, de mélodies complètes ou de plusieurs instruments ne fait pas partie des fonctions exigées.

---

## 9. Essais, erreurs et fin d’une question

### 9.1. Nombre d’essais

L’utilisateur peut définir un nombre maximal d’essais pour chaque question :

- **1 essai**.
- **2 essais**.
- **3 essais**.
- **5 essais**.
- **Essais illimités**.

### 9.2. Définition d’un essai

Un essai est consommé uniquement lorsqu’une **réponse musicale identifiable, mais incorrecte**, a été jouée.

Ne consomment pas d’essai :

- Le silence.
- Les bruits non identifiables.
- Une tentative trop courte pour être évaluée.
- La réécoute de la note cible ou du La de référence.
- Une note diffusée par l’application elle-même.

### 9.3. Bonne réponse

Lorsqu’une bonne réponse est reconnue :

1. L’exercice affiche une confirmation claire.
2. La réussite est enregistrée dans le score de la séance.
3. La question est clôturée.
4. La suite est proposée après un délai confortable ou une action de l’utilisateur.

Le passage automatique à la suite doit rester suffisamment lent pour laisser percevoir le résultat.

### 9.4. Mauvaise réponse

- Si des essais restent disponibles, Nota signale l’erreur et invite à recommencer.
- Si le maximum d’essais est atteint, la question est terminée et la correction apparaît.
- En mode oreille, la cible doit rester cachée **jusqu’à la clôture effective** de la question.

### 9.5. Passer une question

Un bouton **« Passer »** doit permettre d’abandonner la question sans attendre.

La question passée est comptabilisée séparément d’une réussite. La correction est présentée avant de poursuivre.

---

## 10. Clavier musical de secours

### 10.1. Objectif

Permettre de réaliser les exercices **sans instrument et sans utiliser le microphone**, notamment pour vérifier la lecture de notes ou essayer l’application.

### 10.2. Fonctionnement

- Un petit clavier musical est accessible sur l’écran.
- L’utilisateur peut choisir le registre du clavier.
- Un appui sur une touche constitue une réponse.
- Le résultat suit les mêmes règles de correction et de nombre d’essais qu’une réponse jouée avec un instrument.

### 10.3. Présentation

Le clavier doit rester secondaire et pouvoir être masqué afin de laisser une place importante à l’exercice principal.

En mode oreille, le clavier ne doit pas afficher indirectement la solution avant la fin de la question.

---

## 11. Réglages disponibles

### 11.1. Réglages essentiels

| Réglage | Choix attendus | Effet |
|---|---|---|
| Mode | Lecture / Oreille | Choisit le type d’exercice. |
| Clé | Sol / Fa / Mélange | Définit les portées utilisées en lecture. |
| Difficulté | Débutant / Intermédiaire / Avancé | Définit le niveau des questions. |
| Notes altérées | Activées / Désactivées | Autorise ou non dièses et bémols. |
| Nombre d’essais | 1, 2, 3, 5 ou illimité | Définit le droit à l’erreur par question. |
| Taille de séance | 10, 20, 50 ou illimitée | Définit le nombre de questions. |
| La de référence | Activé / Désactivé | Ajoute la référence auditive en mode oreille. |
| Écoute | Activée / Désactivée | Autorise l’évaluation de la réponse jouée. |

### 11.2. Réglages complémentaires souhaitables

- Plage de notes personnalisée.
- Volume des sons joués par Nota.
- Durée d’écoute de la note proposée.
- Tolérance de justesse.
- Activation ou désactivation du passage automatique à la question suivante.
- Possibilité de rejouer le La de référence indépendamment de la note cible.

Ces options doivent rester discrètes pour ne pas compliquer le premier usage.

### 11.3. Conservation des préférences

Lorsque l’utilisateur revient dans Nota, ses préférences précédentes doivent, autant que possible, être retrouvées automatiquement.

Il doit également être possible de **rétablir les réglages par défaut**.

---

## 12. Séances et suivi de progression

### 12.1. Modes de séance

- **Séance courte :** 10 questions.
- **Séance standard :** 20 questions.
- **Séance longue :** 50 questions.
- **Entraînement libre :** pas de limite de questions.

L’utilisateur doit pouvoir arrêter une séance à tout moment.

### 12.2. Informations affichées pendant l’exercice

- Nombre de questions réussies.
- Nombre de réponses incorrectes.
- Série actuelle de réponses réussies.
- Progression de la séance quand un nombre de questions a été fixé.
- Nombre d’essais restants pour la question en cours.

### 12.3. Règles de comptage

Pour éviter toute ambiguïté :

- **Question réussie :** question finalement résolue correctement dans la limite des essais autorisés.
- **Erreur :** réponse identifiable mais incorrecte ; plusieurs erreurs peuvent survenir dans une même question.
- **Question échouée :** question terminée sans bonne réponse après épuisement des essais.
- **Question passée :** question abandonnée volontairement.
- **Série :** nombre de questions réussies consécutivement ; elle est interrompue par une question échouée ou passée.

Une erreur intermédiaire suivie d’une bonne réponse conserve la réussite de la question, tout en étant comptée dans le total d’erreurs.

### 12.4. Bilan de fin de séance

Pour les séances limitées, un bilan doit afficher :

- Nombre total de questions proposées.
- Nombre de réussites.
- Nombre d’échecs.
- Nombre de questions passées.
- Nombre d’erreurs pendant les tentatives.
- Pourcentage de questions réussies.

L’utilisateur doit pouvoir recommencer une séance ou modifier ses réglages.

### 12.5. Historique

Un **historique détaillé d’une séance à l’autre** est une amélioration envisageable, mais n’est pas exigé dans le périmètre initial.

---

## 13. Interface et expérience utilisateur

### 13.1. Écran principal

L’écran doit faire apparaître en priorité :

1. Le nom de l’application.
2. Le choix entre les deux modes.
3. La consigne de l’exercice.
4. La portée ou l’indication d’écoute, selon le mode.
5. Le bouton d’activation de l’écoute.
6. Le message de résultat.
7. Les commandes « Réécouter », « Passer » ou « Suivant » selon le contexte.
8. Les statistiques simples de la séance.
9. L’accès aux réglages et au clavier de secours.

### 13.2. Différences entre les modes

**En mode lecture :**

- La portée et la note occupent la partie centrale de l’écran.
- La consigne est du type **« Joue la note affichée »**.

**En mode oreille :**

- Aucun indice visuel ne révèle la note cible.
- La consigne est du type **« Écoute, puis reproduis la note »**.
- La commande « Réécouter » est particulièrement visible.

### 13.3. Messages utilisateur

Le vocabulaire doit être direct et compréhensible. Exemples :

- « Microphone désactivé ».
- « En attente de ta note… ».
- « Bravo, bonne note ! ».
- « Ce n’est pas la bonne note. Réessaie. ».
- « Encore 2 essais. ».
- « La bonne réponse était : Fa♯4. ».
- « Aucun son suffisamment clair détecté. ».
- « L’accès au microphone n’est pas disponible. ».

### 13.4. Confort d’usage

- Commandes assez grandes pour être utilisées au doigt.
- Texte et portée lisibles sans zoom.
- Interface utilisable en orientation verticale.
- Informations importantes visibles sans manipulation excessive.
- Aucun élément essentiel caché derrière une animation.
- Retours visuels suffisamment longs pour être lus.

---

## 14. Accessibilité

L’application doit convenir à des utilisateurs aux capacités et aux habitudes variées.

Exigences souhaitées :

- Contrastes suffisants entre le texte et son fond.
- Ne pas communiquer une erreur ou une réussite **uniquement par une couleur**.
- Accompagner les symboles d’indications explicites lorsque nécessaire.
- Éviter les animations rapides ou distrayantes.
- Permettre la consultation des réglages et des résultats sans précision gestuelle excessive.
- Ne pas imposer de limite de temps pour répondre.
- Rendre les commandes compréhensibles par leur libellé, même sans icône.

La possibilité de répondre au clavier à l’écran est un élément important de cette accessibilité.

---

## 15. Confidentialité et respect de l’utilisateur

Le fonctionnement attendu est simple : **l’application écoute pour vérifier les notes, pas pour enregistrer des conversations**.

Les exigences fonctionnelles sont :

- Demander clairement l’autorisation d’utiliser le microphone.
- Ne commencer l’écoute qu’après une action de l’utilisateur.
- Permettre d’arrêter cette écoute.
- Ne pas conserver d’enregistrement sonore des séances.
- Ne pas transmettre les sons captés à un tiers.
- Ne pas imposer de compte pour utiliser les exercices.
- Expliquer clairement toute indisponibilité du microphone.

---

## 16. Gestion des situations particulières

| Situation | Comportement attendu |
|---|---|
| L’utilisateur refuse le microphone. | Expliquer que l’écoute n’est pas disponible ; laisser les autres fonctions accessibles. |
| Le microphone cesse de fonctionner. | Signaler le problème et permettre un nouvel essai. |
| Aucun instrument n’est disponible. | Proposer le clavier musical à l’écran. |
| Il n’y a pas de son identifiable. | Attendre sans pénaliser l’utilisateur. |
| Un son est trop bref ou instable. | Ne pas compter automatiquement une mauvaise réponse. |
| La note cible est réécoutée. | Ne pas considérer cette lecture comme la réponse de l’utilisateur. |
| L’utilisateur change de mode. | Afficher clairement les règles du nouveau mode et éviter toute ambiguïté sur la séance en cours. |
| L’utilisateur modifie la difficulté. | Appliquer les nouveaux choix aux prochaines questions. |
| Le nombre d’essais est épuisé. | Arrêter la question et révéler la bonne réponse. |
| L’utilisateur quitte une séance. | Ne pas le bloquer ; indiquer clairement si la séance sera réinitialisée. |
| L’utilisateur revient plus tard. | Retrouver ses préférences lorsque cela est possible. |

---

## 17. Scénarios de référence

### Scénario A — Apprentissage en clé de sol

Une personne sélectionne « Lecture de notes », « Clé de sol » et « Débutant ». Une note apparaît. Elle joue la note sur son instrument. Nota vérifie la réponse, confirme la réussite et présente une nouvelle note.

**Résultat attendu :** l’utilisateur enchaîne les exercices sans devoir chercher la solution lui-même.

### Scénario B — Entraînement en clé de fa

Une personne sélectionne « Lecture de notes » puis « Clé de fa ». La portée comporte la clé correspondante et une note à identifier. Une erreur entraîne une nouvelle tentative jusqu’à validation ou épuisement des essais.

**Résultat attendu :** les mêmes règles d’exercice s’appliquent en clé de fa qu’en clé de sol.

### Scénario C — Reconnaissance auditive sans aide

Une personne sélectionne « Oreille musicale », désactive le La de référence et choisit trois essais. Nota joue une note cachée. Elle la reproduit. En cas d’erreur, la note reste cachée et un nouvel essai est possible.

**Résultat attendu :** la réponse n’est révélée qu’après réussite, épuisement des essais ou abandon.

### Scénario D — Reconnaissance auditive avec aide

Une personne active le La de référence. Au début de chaque question, Nota joue le La, puis la note à retrouver. La personne compare les hauteurs et joue sa réponse.

**Résultat attendu :** l’aide est audible, mais ne révèle pas le nom de la note cible.

### Scénario E — Utilisation sans microphone

Une personne ne peut pas ou ne souhaite pas autoriser le microphone. Elle utilise le clavier musical présent à l’écran et peut effectuer les exercices.

**Résultat attendu :** Nota demeure utilisable sans écoute du monde extérieur.

---

## 18. Critères d’acceptation

La version initiale est considérée comme fonctionnellement conforme lorsque tous les critères obligatoires suivants sont satisfaits.

### 18.1. Présentation et navigation

- [ ] L’application est utilisable sur un téléphone Android dans Chrome.
- [ ] Les deux modes d’entraînement sont clairement identifiables.
- [ ] Le passage d’un mode à l’autre est compréhensible.
- [ ] Une question peut être lancée sans inscription.
- [ ] Les réglages sont accessibles sans quitter définitivement la pratique.

### 18.2. Lecture de notes

- [ ] Une note correctement positionnée apparaît sur une portée.
- [ ] La clé de sol fonctionne.
- [ ] La clé de fa fonctionne.
- [ ] Le mélange des deux clés fonctionne.
- [ ] Les lignes supplémentaires sont représentées lorsqu’elles sont nécessaires.
- [ ] Les altérations apparaissent uniquement lorsqu’elles sont autorisées.
- [ ] La note demandée correspond réellement à la notation affichée.

### 18.3. Oreille musicale

- [ ] Nota joue une note cible audible.
- [ ] Son nom et sa position ne sont pas révélés pendant la question.
- [ ] L’utilisateur peut réécouter la cible.
- [ ] Le La de référence peut être activé et désactivé.
- [ ] Lorsque cette aide est active, le La est joué avant la note cible.
- [ ] La solution est révélée uniquement lorsque la question est terminée.

### 18.4. Réponses et correction

- [ ] L’utilisateur peut activer et désactiver l’écoute.
- [ ] Une bonne note jouée est reconnue comme correcte dans des conditions normales d’utilisation.
- [ ] Une mauvaise note jouée n’est pas validée.
- [ ] Une absence de note identifiable ne compte pas comme erreur.
- [ ] Une note incorrecte tenue ne consomme pas plusieurs essais immédiatement.
- [ ] La lecture sonore d’une consigne par Nota ne valide pas la question.
- [ ] Le nombre maximal d’essais choisi est respecté.
- [ ] Une correction claire apparaît en fin de question si nécessaire.
- [ ] Le clavier musical permet de répondre sans microphone.

### 18.5. Réglages et séances

- [ ] Trois niveaux de difficulté sont disponibles.
- [ ] Le réglage des clés fonctionne en mode lecture.
- [ ] Les altérations peuvent être activées ou désactivées.
- [ ] Les essais par question sont configurables.
- [ ] Une séance peut être limitée à 10, 20 ou 50 questions, ou rester libre.
- [ ] Les réussites, erreurs et séries sont affichées correctement.
- [ ] Un bilan est présenté à la fin d’une séance limitée.
- [ ] L’utilisateur peut interrompre ou réinitialiser une séance.

### 18.6. Confort et confidentialité

- [ ] Les notes restent lisibles sur un petit écran.
- [ ] Les commandes principales sont utilisables au doigt.
- [ ] L’application indique clairement si l’écoute n’est pas disponible.
- [ ] L’utilisateur peut utiliser Nota sans créer de compte.
- [ ] Les sons captés ne sont ni enregistrés durablement ni transmis à un tiers.

---

## 19. Périmètre de la première version

### 19.1. Obligatoire

La première version doit comprendre :

- Les **deux modes** : lecture de notes et oreille musicale.
- Les **clés de sol et de fa**.
- Les **trois niveaux** de difficulté.
- Le réglage des **altérations**.
- La **reconnaissance de notes isolées** jouées ou chantées.
- La **validation et la correction** des réponses.
- Le **nombre d’essais configurable**.
- Le **La de référence facultatif**.
- La **réécoute de la note cible** en mode oreille.
- Le **clavier musical de secours**.
- Les **séances de longueur configurable**.
- L’affichage des **résultats de la séance**.
- Une interface adaptée au téléphone.
- L’utilisation sans inscription et sans stockage d’enregistrements sonores.

### 19.2. Souhaitable, mais non bloquant pour la première version

- Plage de notes personnalisable.
- Réglage du confort d’écoute et de la tolérance de justesse.
- Bilan de séance plus détaillé.
- Ajustement du passage automatique à la question suivante.
- Choix plus précis des notes à travailler.

### 19.3. Non inclus dans la première version

- Lecture d’une partition complète.
- Travail du rythme ou de la durée des notes.
- Reconnaissance d’accords et de plusieurs notes simultanées.
- Exercices de mélodies entières.
- Cours théoriques complets de solfège.
- Accompagnement instrumental automatique.
- Comparaison ou classement entre plusieurs utilisateurs.
- Comptes personnels et partage social.
- Enregistrement et réécoute des prestations musicales de l’utilisateur.

---

## 20. Évolutions envisageables

Ces fonctions pourraient être étudiées ultérieurement, sans être considérées comme déjà prévues ou réalisées :

1. **Programme de progression** avec niveaux débloqués progressivement.
2. **Révision ciblée** des notes sur lesquelles l’utilisateur se trompe souvent.
3. **Entraînement par intervalles** : reconnaître la distance entre deux notes.
4. **Reconnaissance de mélodies courtes**.
5. **Exercices rythmiques**.
6. **Statistiques dans le temps**, par mode et par clé.
7. **Objectifs quotidiens** et séances personnalisées.
8. **Plusieurs profils d’élèves** sur le même appareil.
9. **Parcours spécifiques à un instrument** et à son registre.
10. **Autres clés musicales** si le besoin pédagogique est confirmé.

---

## 21. Points fonctionnels restant à arbitrer

Les choix ci-dessous ne remettent pas en cause les deux modes principaux, mais devront être fixés pour éviter des interprétations différentes pendant le développement.

| Sujet | Proposition retenue dans ce document | Alternative possible |
|---|---|---|
| Référence auditive | Le La est joué avant **chaque question** lorsqu’il est activé. | Le jouer seulement au début de la séance. |
| Justesse | La bonne note doit être reconnue **avec son octave**. | Autoriser toute octave portant le même nom. |
| Réponse erronée | Un essai est consommé pour chaque nouvelle réponse incorrecte identifiable. | Compter uniquement les questions échouées. |
| Erreur puis réussite | La question compte comme réussite ; les erreurs restent comptabilisées. | Distinguer « réussite du premier coup » et « réussite après correction ». |
| Transition | La question suivante arrive après un bref temps de lecture du résultat. | Exiger un appui sur « Suivant ». |
| Réécoute de la cible | Libre et sans pénalité. | Limiter le nombre de réécoutes par difficulté. |
| Historique | Résultats de la séance en cours uniquement. | Historique durable de toutes les séances. |

Ces propositions constituent la **base fonctionnelle par défaut** du projet, et non des contraintes techniques.

---

## 22. Définition de la réussite du projet

Nota remplit sa mission si une personne peut, depuis son téléphone :

1. Ouvrir rapidement l’application.
2. Choisir **Lecture de notes** ou **Oreille musicale**.
3. Adapter le niveau et les règles à sa pratique.
4. Recevoir une question claire.
5. Répondre en jouant ou en chantant une note.
6. Obtenir une correction fiable, sans fausses validations répétées.
7. Continuer les exercices et comprendre ses résultats.

**Principe directeur :** Nota doit être un entraîneur musical simple, fiable et autonome. La priorité n’est pas la quantité de fonctionnalités, mais la qualité des exercices, la justesse des corrections et la facilité d’utilisation.


---

## 23. Extension validée : mode Histoire (novembre 2026)

Le présent addendum complète les exigences initiales. L'ancienne section « non inclus dans la première version » concerne historiquement Nota V1 et ne décrit plus le périmètre actuel.

### 23.1. Objectif

Un parcours quotidien musical pour le piano, décliné en deux mondes indépendants : **Une main** et **Deux mains**. Une mélodie traditionnelle ou classique connue peut être écoutée, puis jouée progressivement en lisant les portées.

### 23.2. Contenu

- Jours numérotés et progressifs, avec titre de la mélodie et accès débloqué par achèvement.
- Mélodies traditionnelles ou du domaine public ; arrangements pédagogiques simplifiés et interprétation générée localement.
- Une main : une note de mélodie par étape, clé de sol, validation après identification de la bonne hauteur et de l'octave.
- Deux mains : clé de sol pour la mélodie, clé de fa pour les accords de trois notes aux étapes prévues. Les accords précédents peuvent rester maintenus entre leurs attaques, sans être exigés à chaque note suivante.
- Relecture complète du morceau avant l'exercice, sans consommer d'essai.
- Nombre d'essais par étape repris des paramètres globaux. Après épuisement, étape bloquée jusqu'à sa relance ; **aucune validation ou progression automatique sur erreur**.
- Progression et déblocages sauvegardés séparément pour chacun des deux mondes, sans compte utilisateur.
- Sans obligation rythmique dans cette étape de développement.

### 23.3. Fiabilité des accords

La reconnaissance simultanée des notes de piano sera considérée comme **expérimentale tant qu'aucune validation sur matériel réel n'aura été documentée**. La connaissance de la partition est utilisée pour comparer les réponses, et non pour fabriquer des notes présumées présentes. Les résultats incertains doivent rester en attente plutôt que d'avancer artificiellement.

### 23.4. Critères d'acceptation

1. Les anciens modes Lecture et Oreille restent fonctionnels.
2. La sélection des deux mondes met à jour correctement les portées.
3. L'écoute du morceau n'est pas prise pour la réponse du joueur.
4. La note suivante n'est affichée qu'après la validation de la note en cours.
5. Les accords attendus sont représentés et vérifiés à leur étape.
6. Les réponses incorrectes consomment les essais configurés ; l'épuisement bloque l'étape.
7. Les niveaux débloqués sont conservés sans mélanger les deux mondes.
8. Les limites de la détection acoustique sont explicites, notamment sans prétendre identifier la main physique.

---

## 24. Mode Histoire — vue Partition étendue

### 24.1. Accès

L'utilisateur peut ouvrir un affichage **Partition** depuis la portée du mode Histoire, sans changer de jour, de monde, de note en cours ou de nombre d'essais. Il peut revenir à la vue ordinaire avec **Quitter**.

### 24.2. Présentation

Le mode Partition est prioritairement conçu pour un téléphone tenu à l'horizontale. Les notes sont représentées sur une longue partition défilante avec lignes, clés, barres de mesure, lignes supplémentaires et plusieurs notes à venir visibles simultanément. En mode deux mains, la portée de main droite et celle de main gauche sont superposées et les accords sont présentés au début de chaque mesure.

### 24.3. Avancement

La note ou le groupe de notes attendu est mis en évidence. Les étapes validées se distinguent des étapes futures. Quand l'utilisateur joue correctement, le parcours avance et recentre automatiquement la zone visible sur la nouvelle étape. L'utilisateur doit également pouvoir faire défiler lui-même la partition sans être immédiatement ramené à la note courante ; un bouton lui permet de reprendre le suivi.

### 24.4. Commandes

L'affichage possède des commandes pour écouter le morceau, activer ou couper le microphone, ouvrir les réglages, reprendre le suivi et quitter la vue Partition. Les paramètres et la progression sont communs avec la vue compacte.

### 24.5. Adaptation de l'affichage

L'application essaie d'afficher la partition en plein écran et en orientation paysage. Si le téléphone ou le navigateur ne permet pas de forcer ce mode, la partition reste consultable avec défilement horizontal. L'échec du plein écran ne doit pas faire perdre la progression ni empêcher de quitter l'écran.

### 24.6. Critères d'acceptation complémentaires

- AC-P01 — Chaque jour affiche la mélodie complète et toutes ses mesures.
- AC-P02 — La vue à deux mains affiche simultanément les deux portées et les accords.
- AC-P03 — Les notes hors portée disposent des lignes supplémentaires nécessaires.
- AC-P04 — Le curseur suit la bonne note après validation sans saut de progression.
- AC-P05 — Le défilement manuel reste libre jusqu'au bouton Recentrer.
- AC-P06 — Le panneau de réglages et l'activation du microphone restent accessibles en vue Partition.
- AC-P07 — La sortie de la partition ne réinitialise pas le jour, les essais ou la note en cours.
- AC-P08 — Les restrictions de plein écran/paysage ne bloquent pas le mode.


---

## Extension du 28 novembre 2026 — catalogue de 30 jours et lecture des valeurs

**Objectif :** rendre le mode histoire suffisamment attractif pour une pratique régulière en remplaçant les premiers airs enfantins par un catalogue de 30 extraits musicaux reconnaissables, à une ou deux mains.

**Exigences fonctionnelles de cette extension :**

1. Afficher exactement 30 journées avec un titre identifiable et un compositeur ou une origine.
2. Permettre l’écoute de chaque extrait, avec la bonne suite de hauteurs et une version rythmique pédagogique audible.
3. Afficher sur la partition une ou deux portées, des barres de mesure, des lignes supplémentaires, des altérations et des figures rythmiques variées.
4. Ne jamais juger le rythme, le tempo ou la durée des notes **jouées par l’utilisateur** ; seule la conformité des hauteurs présentées, avec les octaves, décide de la progression.
5. En monde deux mains, exiger un accord au début de chaque mesure, puis la mélodie ; le maintien de l’accord précédent doit être toléré selon les règles actuelles.
6. Respecter les réglages existants du nombre d’essais et conserver la progression distincte des deux mondes.
7. Ouvrir un manuel rapide depuis les vues compacte et plein écran, couvrant ronde (4 temps), blanche (2), noire (1), croche (½), clés, lignes supplémentaires et altérations.
8. Fonctionner hors ligne après installation du modèle optionnel pour les accords. Conserver le serveur privé à `127.0.0.1`.
9. Utiliser uniquement des œuvres anciennes ou traditionnelles du domaine public ; tous les arrangements pédagogiques embarqués doivent être créés pour Nota. Ne pas recopier des mélodies pop récentes protégées.

**Périmètre et limite :** chaque journée contient un extrait simplifié, non une édition complète ou une retranscription fidèle du rythme original. Les arrangements sont à tester à l’oreille contre des sources musicologiques avant d’en revendiquer l’exactitude. Le piano réel et le microphone Android nécessitent toujours une validation acoustique.

**Critères de validation :** 30 identifiants uniques, 30 séries de mesures à 4 temps, 30 accompagnements à deux mains ; représentations graphiques correctes, tests de progression, tests du détecteur simulé et test de navigation en plein écran sans erreurs JavaScript. Le rythme ne figure dans aucun critère de correction des réponses.

---

## Exigence d'exactitude des œuvres du mode Histoire (mission en cours)

Les 30 exercices actuellement publiés sont des adaptations pédagogiques, **et non des partitions intégrales exactes**. Chaque morceau devra désormais être fondé sur une édition intégrale librement réutilisable, avec origine, licence, musique complète, hauteurs, silences, deux mains, reprises et variantes éditoriales vérifiées. Le rythme doit être transcrit comme dans la source, mais **le joueur n'est pas évalué sur sa vitesse ou la durée des notes**.

Aucun morceau ne doit être présenté comme « intégral et fidèle » avant réussite des contrôles du [CDC de mission](docs/CDC-MISSION-EDITIONS-INTEGRALES.md). Statut initial : **0/30 morceaux vérifiés ; source intégrale de Für Elise archivée, import testée, non encore intégrée dans le jeu**.

## Interrupteur direct — référence La en mode Oreille

- Afficher un interrupteur « La 440 Hz avant la note » directement dans **Oreille musicale**, et le masquer dans **Lecture** et **Histoire**.
- Activé : jouer La4 440 Hz avant chaque note cible ; désactivé : ne jouer que la note cible.
- Lors d'un changement, réécouter la note en cours avec le nouveau réglage si l'exercice n'est ni terminé ni en validation.
- Synchroniser cet interrupteur avec les paramètres existants, conserver le choix entre les sessions, et ne jamais réinitialiser score ou progression par cette action.

## Progression cumulative du mode Histoire sur les œuvres intégrales

Les œuvres intégrales peuvent être réparties en jours successifs. Chaque jour réutilise les premières mesures puis introduit de nouveaux passages provenant **exclusivement de la partition de référence**, sans altérer leur hauteur ou leur ordre. Le dernier jour comporte la totalité de l'œuvre et les reprises. Chaque main possède sa propre progression ; un jour n'est débloqué qu'après réussite du précédent. Un mode libre continue d'autoriser l'accès intégral, sans déverrouiller artificiellement le parcours. La progression et le passage en mode libre ne modifient pas le principe d'évaluation : seules les notes correctes sont exigées, pas le rythme.
