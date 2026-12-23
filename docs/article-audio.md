# Lecture audio des articles

L’app fait entendre l’enregistrement que le journal publie d’un article. La décision et ses règles sont dans l’[ADR-0044](adr/0044-ecouter-l-enregistrement-que-le-journal-fait-d-un-article.md).

## Parcours

Un abonné connecté voit « Écouter l’article » et sa durée sur la page d’un article enregistré. Le bouton ouvre un lecteur sombre : titre, auteur, curseur, sauts de quinze secondes, vitesses de 0,8 à 1,5. Réduit, le lecteur reste à l’écran pendant la navigation. L’écran verrouillé porte la pause et les sauts.

Rien ne s’affiche pour un lecteur sans connexion, pour un article sans enregistrement, ni pour un article au corps retenu.

L’écoute reprend où elle s’est arrêtée, pour le dernier enregistrement écouté seulement. La position est gardée sous l’adresse du fichier : un article enregistré à nouveau repart du début.

## Ce que donne le journal

Mesuré le 23 décembre 2026.

| Demande                               | Réponse                                                              |
| ------------------------------------- | -------------------------------------------------------------------- |
| un article, ou un article trouvé      | `audio: { duration_seconds }`, ou `null`                             |
| `/wp/posts/<id>/audio`, sous un jeton | `{ id, duration_seconds, url }`                                      |
| la même, sans jeton                   | `403`, `not_entitled`, même pour un article gratuit                  |
| la même, sous un jeton illisible      | `401`, `invalid_token`                                               |
| le fichier, sans jeton                | MP3 à 64 kb/s, une voie, 22 050 Hz, dont toute partie est demandable |

| Articles sondés              | Avec un enregistrement           |
| ---------------------------- | -------------------------------- |
| les 100 plus récents         | 90                               |
| 58 articles de 2026          | 57                               |
| 20 articles de 2025          | 10, le plus ancien du 17 juillet |
| 42 articles de 2015 ou avant | 0                                |

## Du bouton au son

```text
« Écouter l’article »
  │  ContentApi.getRecording(id)    refusé  → « Réservé aux abonnés »
  │                                 échoué  → « Lecture indisponible », Réessayer
  │  openAudio(adresse)             15 s sans fichier lisible → « Lecture indisponible »
  │  saut à la position gardée
  ▼
lecture
```

- `features/listen/model/controller.ts` tient l’état et ses règles, sans rien de natif.
- `shared/lib/audio/audio.ts` tient le lecteur d’expo-audio et l’écran verrouillé.
- Un seul `AbortSignal` libère le tout, quel que soit le point atteint : fermeture, autre article, changement de compte.

## Interruptions

- Après une erreur du lecteur pendant l’écoute, l’app rouvre le fichier à la position conservée, après 1, 2, 4 puis 8 secondes. Elle s’arrête après une minute ou dix essais.
- Une pause ou une fermeture annule les essais. « Réessayer » redemande l’adresse au journal.
- iOS ne dit rien quand les données manquent : après une seconde sans nouvelles, l’app interroge le lecteur et affiche l’attente.
- iOS reprend après un manque de données à la vitesse d’avant : l’app redemande alors la vitesse choisie.
- Ces reprises dépendent de JavaScript. Elles n’ont pas été qualifiées en arrière-plan sur iOS.

## Jusqu’à la version 0.1.9

L’app faisait lire les articles par un serveur du mainteneur, `audio-humanite.alexvl.fr`, avec Pocket TTS et la voix Estelle ([code](https://github.com/k8s-alexvl/humanite-audio)). Il reste allumé pour ces versions. Son fonctionnement et ses mesures sont dans l’historique de ce fichier.
