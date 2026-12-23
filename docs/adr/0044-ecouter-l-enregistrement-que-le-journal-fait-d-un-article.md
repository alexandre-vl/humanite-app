---
format: 1
status: proposed
significance: [dependency, boundary, data-format, reversal-cost]
---

# Écouter l’enregistrement que le journal fait d’un article

## Contexte et problème

- Jusqu’à la version 0.1.9, un serveur du mainteneur lisait les articles avec Pocket TTS et la voix Estelle. Il recevait le texte et le jeton du lecteur ([historique](../article-audio.md)).
- Mesuré le 23/12/2026 : le nouveau service (ADR-0047) dit d’un article la durée de son enregistrement, `audio.duration_seconds`, ou `null`.
- Mesuré le même jour : `/wp/posts/<id>/audio` rend l’adresse d’un MP3 sous le jeton de l’abonné, et `403`, `not_entitled`, à qui n’en a pas, même pour un article gratuit.
- Le fichier est public, servi par `www.humanite.fr`, à 64 kb/s sur une voie, soit 3,9 Mo pour huit minutes ; son serveur en rend n’importe quelle partie.
- Mesuré le même jour : 90 des 100 articles les plus récents ont un enregistrement ; aucun des 42 articles sondés de 2015 ou d’avant n’en a ([relevé](../article-audio.md)).

Comment proposer l’écoute d’un article, maintenant que le journal l’enregistre lui-même ?

## Critères de décision

- **C1** — l’écoute commence vite, et continue pendant la navigation comme sous l’écran verrouillé
- **C2** — ce que le lecteur lit et son jeton ne vont qu’au journal
- **C3** — l’écoute ne s’ouvre que sur le droit que le journal accorde
- **C4** — l’écoute ne dépend d’aucun serveur que le mainteneur doive tenir
- **C5** — le plus d’articles possible s’écoutent

## Options étudiées

- L’enregistrement du journal
- Le serveur Pocket TTS du mainteneur
- L’enregistrement du journal, et le serveur du mainteneur là où il manque

## Décision

Option retenue : « L’enregistrement du journal », parce que rien ne part plus chez un tiers (C2), que le journal juge lui-même le droit (C3), et qu’aucun serveur n’est à tenir (C4).

- **R1** — L’app DOIT demander un enregistrement au service du journal, sous le jeton du lecteur.
- **R2** — L’app NE DOIT PAS lire un enregistrement à une adresse hors des fichiers publiés par le journal.
- **R3** — L’app NE DOIT PAS proposer l’écoute à un lecteur sans connexion, ni celle d’un article sans enregistrement ou au corps retenu.
- **R4** — Un droit d’écoute refusé NE DOIT PAS se lire comme un jeton mort, qui déconnecterait le lecteur.
- **R5** — Fermer le lecteur ou changer de compte DOIT arrêter l’écoute et libérer le lecteur natif.
- **R6** — La position gardée NE DOIT PAS valoir pour un autre enregistrement que celui où elle a été prise.

### Conséquences

- Bien, parce que le texte d’un article et le jeton de l’abonné ne quittent plus le journal, et que l’écran de consentement disparaît avec eux (C2).
- Bien, parce que la durée est connue avant l’écoute, et que l’article entier se parcourt dès la première seconde (C1).
- Bien, parce qu’expo-audio se passe du patch que demandait le flux continu du serveur (C4).
- Mauvais, parce qu’un lecteur sans connexion ne peut plus écouter un article gratuit (C5).
- Mauvais, parce que les archives d’avant l’été 2025 ne s’écoutent plus (C5).
- Mauvais, parce que le journal ne dit pas où commence chaque paragraphe : les sauts de paragraphe et le passage affiché disparaissent (C1).
- Neutre, parce que le serveur du mainteneur reste allumé pour les versions qui l’emploient encore, jusqu’à leur mise à jour (C4).

## Avantages et inconvénients des options

### L’enregistrement du journal

- Bien, parce que c’est un fichier ordinaire, que les lecteurs d’iOS et d’Android reprennent et parcourent seuls (C1).
- Bien, parce que l’app ne transmet qu’un numéro d’article, au service qui le lui a donné (C2, C3).
- Mauvais, parce que le journal peut cesser d’enregistrer ses articles, ou en changer la voix, sans prévenir (C5).

### Le serveur Pocket TTS du mainteneur

- Bien, parce que tout article lisible s’écoute, archives comprises (C5).
- Bien, parce que les passages lus sont connus, et s’affichent (C1).
- Mauvais, parce que le texte et le jeton du lecteur passent par une machine qui n’est pas celle du journal (C2).
- Mauvais, parce qu’une carte graphique, un cache et un déploiement sont à tenir (C4).

### L’enregistrement du journal, et le serveur du mainteneur là où il manque

- Bien, parce qu’elle couvre les archives sans perdre l’enregistrement du journal (C5).
- Mauvais, parce qu’elle garde les deux lecteurs, l’écran de consentement et le serveur pour les seuls articles que le journal n’a pas enregistrés (C2, C4).

## Informations complémentaires

- Preuves : `packages/contracts/src/intake.test.ts`, `packages/remote-api/src/api.test.ts`, `controller.test.ts`, `listen.test.tsx`, `audio.test.ts` ; R1 et R4 par `tools/guardrails/src/proofs/transport.ts`.
- Code : `packages/contracts/src/recording.ts`, `apps/mobile/src/features/listen`, `apps/mobile/src/shared/lib/audio`.
- Non établi : ce que le service répond à un compte sans abonnement. Le refus qu’il fait à qui n’a pas de compte est lu comme le même.
- Réévaluation : le journal cesse d’enregistrer ses articles, réserve ses fichiers eux-mêmes, ou donne les repères de ses paragraphes.
