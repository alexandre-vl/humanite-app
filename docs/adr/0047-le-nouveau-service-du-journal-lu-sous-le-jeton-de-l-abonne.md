---
format: 1
status: proposed
significance: [guarded-config, boundary, data-format]
supersedes: [ADR-0033, ADR-0041]
---

# Le nouveau service du journal, lu sous le jeton de l’abonné

## Contexte et problème

- Mesuré dans la capture du 23/12/2026, prise sur la nouvelle app du journal : 133 requêtes vers `api.humanite.fr`, aucune vers `phenix2.immanens.com`, le service que ce dépôt lisait (ADR-0033).
- L’ancien service (ADR-0033) répondait encore à un lecteur sans compte le 23/12/2026 ; rien ne dit jusqu’à quand.
- Mesuré le même jour, sans jeton et sous le nom de ce client : les listes, un article, la une, la recherche et `links/resolve` rendent `200` ; une page de liste tient vingt articles et compte le total.
- Un article dit `paywalled`, et porte son corps entier dans `full_content_html` ou son début dans `visible_content_html`.
- Un jeton mort rend `401`, `invalid_token`, sur la lecture d’un article ; aucune des 133 réponses ne rend de jeton neuf, ce que lisait ADR-0041.
- Un droit qui manque rend `403`, `not_entitled`, sur l’enregistrement d’un article (ADR-0044).
- Le client officiel déclare lui-même, dans `x-lhumanite-cache-entitlement`, si son lecteur a payé.
- La capture ne montre ni recherche ni lien résolu : leurs adresses ont été trouvées en sondant le service (`packages/remote-api/src/recorded.ts`).

Comment l’app lit-elle le nouveau service, en ne disant de son lecteur que ce que sa connexion a prouvé ?

## Critères de décision

- **C1** — l’abonné lit ce que son abonnement paie, et chacun lit ce qui est offert
- **C2** — aucune requête ne parle pour quelqu’un que ce lecteur n’est pas, ni ne déclare un droit
- **C3** — chaque règle a son juge, hors ligne
- **C4** — l’app survit à la fin de l’ancien service

## Options étudiées

- Le nouveau service, sous le nom de ce client et le jeton de l’abonné
- Le nouveau service, avec les en-têtes du client officiel
- L’ancien service, tant qu’il répond

## Décision

Option retenue : « Le nouveau service, sous le nom de ce client et le jeton de l’abonné », parce qu’il répond déjà à qui se nomme (C1, C4), et que le droit reste au service, qui le lit dans le jeton (C2).

- **R1** — Le client du service DOIT être importé par la seule place `api`.
- **R2** — Une requête au service DOIT rendre la main passé un délai fixe, en lâchant sa connexion.
- **R3** — Un échec DOIT porter le code de sa cause : réseau, délai, statut ou réponse illisible.
- **R4** — Une requête NE DOIT PAS porter le nom du client officiel, ni un droit qu’elle déclare, ni un jeton qu’aucune connexion de ce lecteur n’a gagné.
- **R5** — Une adresse demandée au service DOIT avoir la forme d’une adresse à laquelle il a été enregistré en train de répondre.
- **R6** — Une build qui ne nomme aucune source DOIT lire le corpus simulé.
- **R7** — Une requête d’un lecteur connecté DOIT porter son jeton.
- **R8** — Un jeton que le service ne reconnaît plus DOIT porter une cause distincte d’un droit que le service refuse.
- **R9** — L’app DOIT oublier un jeton que le service ne reconnaît plus et que rien ne rouvre.

### Conséquences

- Bien, parce que l’app ne dépend plus d’un service que le journal a quitté (C4).
- Bien, parce que « En continu » se lit en une requête, là où il fallait une page de chaque rubrique (C1).
- Bien, parce que le juge rejoue chaque route deux fois, et nomme qui déclare un droit comme qui oublie son jeton (C2, C3).
- Mauvais, parce que R5 accepte une adresse sondée par ce dépôt, là où ADR-0033 exigeait celle du client officiel (C3).
- Bien, parce qu’un article réservé s’ouvre en entier sans l’en-tête du client officiel : lu dans le simulateur le 23/12/2026, sous un vrai abonnement (C1, C2).
- Mauvais, parce qu’un cache du service qui se fierait un jour à ce seul en-tête rendrait le mur à un abonné (C1).
- Neutre, parce qu’un jeton vit trois jours et ne glisse plus : ADR-0042 le rouvre.

## Avantages et inconvénients des options

### Le nouveau service, sous le nom de ce client et le jeton de l’abonné

- Bien, parce que le service voit qui demande, et le journal peut l’écarter s’il le veut (C2).
- Bien, parce que le jeton seul dit le droit, et que le banc peut le vérifier sans réseau (C2, C3).
- Mauvais, parce que l’article de démonstration offert aux inconnus du client officiel n’est pas demandé (C1).

### Le nouveau service, avec les en-têtes du client officiel

- Bien, parce que les réponses seraient celles que la capture montre, au mot près (C1).
- Mauvais, parce que l’app déclarerait un abonnement au lieu de le prouver (C2).

### L’ancien service, tant qu’il répond

- Bien, parce que rien ne change (C1).
- Mauvais, parce que l’app s’arrêterait le jour où le journal l’éteint, sans prévenir (C4).

## Informations complémentaires

- Preuves : `tools/guardrails/src/proofs/transport.ts` ; R6 et R9 tiennent par les tests de l’app.
- Code : `packages/remote-api/src/routes.ts`, `packages/remote-api/src/transport.ts`, `apps/mobile/src/shared/api/source.service.ts`.
- Réévaluation : une lecture sous un abonnement rend le mur, le service change de version, ou le journal ouvre une clé à ce client.
