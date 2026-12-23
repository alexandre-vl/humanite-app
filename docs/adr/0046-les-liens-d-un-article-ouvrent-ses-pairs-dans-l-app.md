---
format: 1
status: proposed
significance: [dependency, boundary]
---

# Les liens d’un article ouvrent ses pairs dans l’app

## Contexte et problème

- Un lien du corps vers humanite.fr ouvrait le navigateur du téléphone, même vers un article que l’app sait lire (`openExternal`, `apps/mobile/src/pages/article/ui/article-page.tsx`).
- Un article se lit par son numéro : sans aide, l’app n’en retrouve un par son adresse que parmi les listes lues et les vingt derniers du fil (ADR-0043), qui portent rarement l’article plus ancien qu’un corps cite.
- Le nouveau service (ADR-0047) nomme l’article d’une page : `GET /links/resolve?url=…`, route absente de la capture et trouvée en le sondant. Une page qu’il ne connaît pas rend `destination: web`.
- Mesuré le 23/12/2026, `GET /links/resolve` sur les 35 liens internes de vingt articles : 35 nommés, en 421 ms en médiane et 559 ms au 95e centile. Attendue avant de bouger, cette réponse laisse le lecteur devant un lien qui semble mort.
- Mesuré le 05/12/2026 : l’en-tête `link` d’une page de humanite.fr porte le même numéro, en 685 ms en médiane sur 57 liens, un lien restant sans réponse.
- `SFSafariViewController` tient ses propres cookies, à part de Safari ([documentation d’Apple](https://developer.apple.com/documentation/safariservices/sfsafariviewcontroller)) ; un abonné connecté au site dans Safari y est un inconnu.

Comment un lien du corps ouvre-t-il dans l’app l’article qu’il nomme, quel que soit son âge, sans laisser le lecteur devant le lien ni le couper de sa connexion au site ?

## Critères de décision

- **C1** — un lien vers un article du journal ouvre cet article dans le lecteur de l’app, quelle que soit sa date
- **C2** — une page du journal que l’app ne lit pas s’ouvre là où l’abonné est connecté au site
- **C3** — un lien touché change l’écran dès le toucher, et n’est jamais sans effet
- **C4** — rien ne part pour un lien qu’on n’a pas touché, ni pour un lien hors du journal

## Options étudiées

- L’article de la page, demandé au service au toucher
- L’article de chaque lien, demandé à l’affichage
- Les listes lues et le fil, comme une alerte
- L’en-tête Link de la page, demandé au site

## Décision

Option retenue : « L’article de la page, demandé au service au toucher », parce qu’elle nomme l’article de toute page du journal (C1) sans rien demander pour un lien qu’on ne touche pas (C4), et que l’écran de l’article s’ouvre avant la réponse (C3).

- **R1** — Un lien du corps vers une page du journal DOIT ouvrir dans le lecteur l’article que la lecture ou le service nomme.
- **R2** — La demande de l’article d’un lien DOIT attendre que le lecteur le touche, et ne nommer qu’une page du journal.
- **R3** — Un lien vers une page du journal dont l’app ignore l’article DOIT ouvrir l’écran de l’article dès le toucher, qui tient sa place jusqu’à l’article.
- **R4** — Une page du journal qui ne porte aucun article que l’app lit DOIT s’ouvrir dans le navigateur du téléphone.
- **R5** — Un service qui ne répond pas DOIT être dit à la place de l’article, avec un nouvel essai quand il peut aboutir.
- **R6** — Une page d’un autre site PEUT s’ouvrir dans le navigateur de l’app.

### Conséquences

- Bien, parce qu’un article cité, d’hier ou d’il y a dix ans, s’ouvre dans le lecteur (C1).
- Bien, parce que l’écran glisse au toucher et que le lecteur n’attend qu’une fois, devant la silhouette de l’article (C3).
- Bien, parce que l’abonné retrouve sa connexion au site sur les pages que l’app ne lit pas (C2).
- Mauvais, parce qu’une page du journal qui ne porte aucun article ouvre l’écran, puis le referme sous le navigateur (C3).
- Mauvais, parce que l’app dépend d’une route que le journal n’a promise à personne (C1).
- Mauvais, parce qu’`expo-web-browser`, module natif, exige de reconstruire chaque build (C3).

## Avantages et inconvénients des options

### L’article de la page, demandé au service au toucher

- Bien, parce que le service donne le numéro de toute page d’article, ancienne comme récente (C1).
- Bien, parce que seul un lien touché coûte une requête, au même délai et aux mêmes causes que les autres (C4).
- Mauvais, parce que l’article n’est lu qu’après cette réponse : 421 ms de plus en médiane (C3).

### L’article de chaque lien, demandé à l’affichage

- Bien, parce que l’article d’un lien est souvent connu avant le toucher (C3).
- Mauvais, parce que chaque lien du journal d’un article lu part vers le service, touché ou non (C4).

### Les listes lues et le fil, comme une alerte

- Bien, parce qu’aucune requête ne part de plus (C4).
- Mauvais, parce que le fil ne tient que les vingt derniers articles, quand un corps cite surtout des articles plus anciens (C1).
- Mauvais, parce que chaque article ancien part vers le site, où l’abonné doit encore être connecté pour le lire (C2).

### L’en-tête Link de la page, demandé au site

- Bien, parce que l’article n’a pas besoin d’une route du service (C1).
- Mauvais, parce qu’il répond plus tard, et qu’un hôte de plus voit ce que le lecteur touche (C3, C4).

## Informations complémentaires

- Code : `packages/remote-api/src/routes.ts` (`link`), `apps/mobile/src/entities/article/api/queries.ts`, `apps/mobile/src/pages/article/ui/article-page.tsx`.
- La réponse est gardée sur le disque : un lien déjà touché s’ouvre comme une carte.
- Les alertes gardent ADR-0043 R5.
- Réévaluation : le service ferme `links/resolve`, ou un article porte lui-même le numéro de ceux qu’il cite.
