---
format: 1
status: proposed
significance: [dependency, boundary]
---

# Les liens d’un article ouvrent ses pairs dans l’app

## Contexte et problème

- Un lien du corps vers humanite.fr ouvrait le navigateur du téléphone, même vers un article que l’app sait lire (`openExternal`, `apps/mobile/src/pages/article/ui/article-page.tsx`).
- Aucune route du service ne prend un slug : l’app ne retrouve un article par son adresse que parmi les listes lues et les dix derniers du fil (ADR-0043), qui portent rarement l’article plus ancien qu’un corps cite.
- Mesuré le 05/12/2026 : `curl -I` sur trois pages d’article de humanite.fr rend `link: <https://www.humanite.fr/?p=3861029>; rel=shortlink` en 0,16 à 0,81 s, le numéro sous lequel le service classe le même article ; `/wp-json/wp/v2/posts?slug=` rend `401`.
- `SFSafariViewController` tient ses propres cookies, à part de Safari ([documentation d’Apple](https://developer.apple.com/documentation/safariservices/sfsafariviewcontroller)) ; un abonné connecté au site dans Safari y est un inconnu.

Comment un lien du corps ouvre-t-il dans l’app l’article qu’il nomme, quel que soit son âge, sans couper l’abonné de sa connexion au site ?

## Critères de décision

- **C1** — un lien vers un article du journal ouvre cet article dans le lecteur de l’app, quelle que soit sa date
- **C2** — une page du journal que l’app ne lit pas s’ouvre là où l’abonné est connecté au site
- **C3** — un lien touché réagit en moins d’une seconde, et n’est jamais sans effet
- **C4** — rien ne part vers le site pour un lien hors du journal, ni sous le jeton du lecteur

## Options étudiées

- L’en-tête Link de la page, demandé au site
- Les listes lues et le fil, comme une alerte
- La page entière, lue pour son lien court

## Décision

Option retenue : « L’en-tête Link de la page, demandé au site », parce qu’elle seule nomme l’article de toute page du journal (C1), en une réponse sans corps (C3).

- **R1** — Un lien du corps vers une page du journal DOIT ouvrir dans le lecteur l’article que la lecture ou le site nomme.
- **R2** — La demande au site DOIT viser une page du journal par `HEAD`, sans jeton ni cookie, et rendre la main en trois secondes.
- **R3** — Une page du journal que l’app ne lit pas DOIT s’ouvrir dans le navigateur du téléphone.
- **R4** — Une page d’un autre site PEUT s’ouvrir dans le navigateur de l’app.

### Conséquences

- Bien, parce qu’un article cité, d’hier ou d’il y a dix ans, s’ouvre dans le lecteur (C1).
- Bien, parce que l’abonné retrouve sa connexion au site sur les pages que l’app ne lit pas (C2).
- Mauvais, parce que l’app dépend d’un en-tête que WordPress émet par défaut et que le journal peut retirer sans prévenir (C1).
- Mauvais, parce qu’`expo-web-browser` est un module natif : il exige de reconstruire le dev client et chaque build (C3).

## Avantages et inconvénients des options

### L’en-tête Link de la page, demandé au site

- Bien, parce que le site donne le numéro de toute page d’article, ancienne comme récente (C1).
- Bien, parce que la réponse n’a pas de corps et arrive en 0,16 à 0,81 s (C3).
- Mauvais, parce que chaque lien que l’app n’a pas lu coûte une requête au site (C4).

### Les listes lues et le fil, comme une alerte

- Bien, parce qu’aucune requête ne part vers le site (C4).
- Mauvais, parce que le fil ne tient que les dix derniers articles, quand un corps cite surtout des articles plus anciens (C1).
- Mauvais, parce que chaque article ancien part vers le site, où l’abonné doit encore être connecté pour le lire (C2).
- Mauvais, parce qu’un lien manqué attend le fil avant de s’ouvrir (C3).

### La page entière, lue pour son lien court

- Bien, parce que la page écrit aussi son lien court (C1).
- Mauvais, parce que la page pèse 205 Ko et répond en 0,73 s (C3).

## Informations complémentaires

- Code : `packages/remote-api/src/site.ts`, `apps/mobile/src/entities/article/model/destination.ts`, `apps/mobile/src/shared/lib/routing/routing.ts`.
- Les alertes gardent ADR-0043 R5 ; leur passage à cette résolution demanderait un ADR qui le remplace.
- Réévaluation : le site cesse d’émettre l’en-tête `Link` de lien court, ou le service ouvre une route qui prend un slug.
