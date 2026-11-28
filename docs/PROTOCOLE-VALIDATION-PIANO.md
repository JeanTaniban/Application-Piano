# Plan de validation — piano réel avec Chrome Android

**Statut : à effectuer sur l'appareil utilisateur. Aucune mesure réelle n'est enregistrée à ce jour.**

## Préparation

1. Démarrer `piano` dans Termux, ouvrir `http://localhost:8000` et activer le micro.
2. En Histoire → Deux mains, installer d'abord le moteur `python scripts/install-pitchplease.py`, puis `piano restart`.
3. Ouvrir « Diagnostic des accords » : enregistrer la charge CPU, la latence estimée, les notes et leurs probabilités ; couper la pédale au départ.

## Séquences à répéter (minimum 20 répétitions chacune)

- Une note seule : Do4, Ré4, Mi4, Sol4, Do5 (à plusieurs volumes).
- Deux notes : Do3 + Sol3 ; Do4 + Mi4 ; Mi3 + Sol4.
- Trois notes : Do3-Mi3-Sol3 ; Fa3-La3-Do4 ; Sol2-Si2-Ré3.
- Mélodie + accord : Do3-Mi3-Sol3 + Do4, puis mélodie Ré4 avec l'accord tenu.
- Accords incorrects : Do3-Mi3-La3 + Do4, absence de Mi3, ou ajout d'une touche très audible.
- Avec et sans pédale ; en position téléphone proche/éloignée du piano ; niveaux sonore doux/fort.

## Mesures

- Proportion de réponses correctes validées en moins de 600 ms après la frappe.
- Proportion de faux accords validés par erreur (objectif de conception : 0 sur ce petit protocole, pas une garantie statistique).
- Notes manquées, confusions d'octaves, note la plus faible d'un accord, répétitions sans réattaque.
- Charge CPU et interruptions du modèle ; ralentissements visibles et comportement en verrouillage d'écran.

## Critère de promotion

Ne pas déclarer la reconnaissance deux mains « fiable » sans un rapport daté présentant les mesures et les limites observées sur un appareil réel.
