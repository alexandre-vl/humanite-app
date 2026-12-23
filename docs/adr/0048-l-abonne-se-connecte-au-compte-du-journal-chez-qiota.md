---
format: 1
status: proposed
significance: [boundary, reversal-cost]
supersedes: [ADR-0040]
---

# L’abonné se connecte au compte du journal, chez Qiota

## Contexte et problème

- Le nouveau service (ADR-0047) lit un jeton `Bearer` que rend le compte du journal, tenu chez Qiota ; la clé publique du client et l’attestation d’appareil d’ADR-0040 n’y sont demandées nulle part.
- Mesuré sur les deux connexions de la capture du 23/12/2026 : `POST https://sso.qiota.com/api/v1/login`, puis trois redirections, dont la dernière mène à `humanite://auth/callback` avec le jeton.
- Le jeton vit trois jours (`exp` moins `iat`, 72 h dans les deux de la capture). La route qui le renouvelle n’y est pas.
- Mesuré le même jour avec un compte qui n’existe pas : le parcours finit sur `error=bad_credential`.
- Le `fetch` de React Native suit chaque redirection et perd la dernière, qu’aucun réseau n’atteint ; celui d’Expo les rend (`redirect: 'manual'`).

Comment une release ouvre-t-elle la connexion de l’abonné au nouveau service, sans confier ce qu’il tape à personne d’autre que le journal ?

## Critères de décision

- **C1** — une release publiée ouvre la connexion, et la rouvre sans redemander le mot de passe (ADR-0042)
- **C2** — ce que l’abonné tape ne va qu’au compte du journal, et aucun de ses secrets n’entre dans un fichier suivi
- **C3** — un corps ne s’ouvre que sur le droit que le service accorde
- **C4** — l’app ne porte ni clé ni identité empruntée au client officiel

## Options étudiées

- Le parcours de Qiota, suivi par l’app adresse après adresse
- La page de connexion du journal, dans un navigateur
- La connexion de l’ancien service, gardée

## Décision

Option retenue : « Le parcours de Qiota, suivi par l’app adresse après adresse », parce qu’elle rouvre une connexion depuis les identifiants gardés (C1), et que l’app ne suit que les adresses du journal et de son compte (C2).

- **R1** — Une lecture d’un article NE DOIT PAS ouvrir un corps ailleurs que sur le droit que le service accorde.
- **R2** — Une requête du client de lecture NE DOIT PAS porter une clé ou un jeton anonyme du client officiel.
- **R3** — L’app PEUT demander à l’abonné les identifiants de son compte, pour les porter à la connexion du journal.
- **R4** — Le parcours de connexion NE DOIT PAS suivre une adresse hors du compte du journal et de son retour au service.
- **R5** — Un fichier suivi ou un binaire NE DOIT PAS porter un secret propre à l’abonné : son identifiant, son mot de passe ou son jeton.
- **R6** — Un échec de connexion NE DOIT PAS porter une adresse du parcours, qui peut tenir un code ou le jeton.

### Conséquences

- Bien, parce que l’app perd la clé publique, le chiffrement et l’identifiant d’appareil qu’ADR-0040 lui faisait porter (C4).
- Bien, parce qu’un code ou un témoin de session n’est jamais envoyé à un tiers, même si une réponse y renvoie (C2).
- Bien, parce que le témoin de session de Qiota meurt avec le parcours : rien n’en reste sur le téléphone (C2).
- Mauvais, parce que l’app porte le numéro du client officiel chez Qiota, `client_id`, que l’adresse de sa page de connexion montre à tout navigateur (C4).
- Mauvais, parce qu’un second facteur ajouté par le journal fermerait la connexion (C1).
- Mauvais, parce que le dépôt ne rejoue pas une connexion réussie, qui demande un vrai compte : un abonné l’a faite dans le simulateur le 23/12/2026, et sa réouverture au bout de trois jours reste à voir (C1).

## Avantages et inconvénients des options

### Le parcours de Qiota, suivi par l’app adresse après adresse

- Bien, parce que c’est ce que fait la nouvelle app du journal, trois redirections comprises (C1).
- Bien, parce que chaque adresse est relue avant d’être suivie (C2).
- Bien, parce que le jeton qu’il rend est celui que le service lit pour ouvrir un corps (C3).
- Mauvais, parce que l’app voit le mot de passe passer, et le garde au trousseau (C2).

### La page de connexion du journal, dans un navigateur

- Bien, parce que l’app ne verrait jamais le mot de passe (C2).
- Mauvais, parce que le retour vise `humanite://`, le schéma de l’app officielle, que ce client ne peut pas disputer (C4).
- Mauvais, parce que l’abonné devrait retaper son mot de passe tous les trois jours (C1).

### La connexion de l’ancien service, gardée

- Bien, parce qu’elle est éprouvée (C1).
- Mauvais, parce que son jeton vient d’un service que le journal a quitté, et que rien ne dit que le nouveau le lise (C1, C3).
- Mauvais, parce que la clé publique resterait dans le binaire (C4).

## Informations complémentaires

- Preuves : R1 par `right/*`, R2 par `transport/borrows-key`, R5 par `secret/*` ; R4 et R6 par `packages/remote-api/src/session.test.ts`.
- Code : `packages/remote-api/src/session.ts`, `apps/mobile/src/shared/api/reader.ts`.
- Réévaluation : une capture montre la route qui renouvelle un jeton, le journal change de compte, ou il donne un `client_id` à ce client.
