# Confidentialité

_Mise à jour le 23 décembre 2026 · [English below](#privacy)_

_Humanité – lecteur_ est un client non officiel de _L'Humanité_, fait par un particulier,
[@alexandre-vl](https://github.com/alexandre-vl), sans lien avec le journal. Cette page dit ce que l'app envoie, à qui,
et ce qu'elle garde sur le téléphone. Elle vaut pour les releases Android et pour la bêta TestFlight sur iPhone.

## En bref

- Aucun compte chez nous, aucune publicité, aucune mesure d'audience, aucun pisteur, aucun rapport de plantage envoyé
  par l'app.
- L'app ne lit ni la position, ni l'appareil photo, ni le micro, ni les contacts, ni l'identifiant publicitaire.
- Ce qui quitte le téléphone va au journal et aux prestataires qu'il emploie. Rien ne va au mainteneur.

## Ce qui quitte le téléphone

| Destinataire                                          | Quand                                                                                | Ce qui est envoyé                                                                                                       |
| ----------------------------------------------------- | ------------------------------------------------------------------------------------ | ----------------------------------------------------------------------------------------------------------------------- |
| Service de contenu du journal (`api.humanite.fr`)     | À chaque lecture : listes, articles, recherche, lien touché vers une page du journal | La demande, dont le texte d'une recherche ou l'adresse du lien ; connecté, votre jeton d'abonné                         |
| Comptes du journal, tenus par Qiota (`sso.qiota.com`) | À la connexion, puis quand le jeton expire, au bout de trois jours                   | Votre identifiant et votre mot de passe d'abonné                                                                        |
| Site du journal (`www.humanite.fr`)                   | Images, et enregistrement d'un article que vous écoutez                              | L'adresse du fichier, sans jeton                                                                                        |
| OneSignal, pour le journal (Android seulement)        | Seulement si vous activez les alertes                                                | L'abonnement aux alertes du journal : modèle du téléphone, langue, fuseau horaire, opérateur, étiquette qui nomme l'app |

- Votre mot de passe ne va qu'aux comptes du journal, chez Qiota, son prestataire.
- Écouter un article, c'est lire le fichier que le journal en publie. Jusqu'à la version 0.1.9, l'app envoyait pour cela
  le texte de l'article et, connecté, votre jeton à un serveur du mainteneur (`audio-humanite.alexvl.fr`), après un
  écran qui l'expliquait. Ce serveur reste allumé pour ces versions : mettez l'app à jour pour ne plus rien lui envoyer.
- Comme tout serveur web, chaque destinataire voit l'adresse IP de la connexion.
- Ce que le journal, Qiota et OneSignal font de ces données relève de leur propre politique ; le mainteneur n'y a pas accès.
- Un lien vers un autre site s'ouvre dans le navigateur intégré, une page du journal dans le navigateur du téléphone :
  l'app ne leur envoie rien elle-même.
- Partager un article transmet son titre et son adresse à l'app que vous choisissez, rien d'autre.

## Ce que l'app garde sur le téléphone

- **Dans le trousseau** (iOS) ou le Keystore (Android), sur ce seul appareil : votre jeton d'abonné, votre identifiant
  et votre mot de passe. La déconnexion les efface.
- **Dans le stockage de l'app** :
  - les listes et les articles lus, 24 heures au plus, effacés à la connexion et à la déconnexion ;
  - les articles mis de côté, les réglages de lecture, la position d'écoute, l'heure du dernier passage dans le fil, le
    choix des alertes.
- Une recherche n'est pas gardée.
- Se déconnecter, puis désinstaller l'app, efface tout cela.

## TestFlight

Pendant la bêta, Apple recueille les rapports de plantage et des données d'usage, et les partage avec le développeur ;
une capture ou un commentaire envoyé depuis TestFlight aussi. Entré par le lien public, vous restez anonyme : ni votre
nom ni votre adresse ne sont montrés au développeur. Voir
[la notice d'Apple](https://www.apple.com/legal/privacy/data/fr/test-flight/).

## Contact

Le mainteneur ne tient aucun compte ni fichier de lecteurs. Pour une question ou une demande, ouvrez une
[issue](https://github.com/alexandre-vl/humanite-app/issues) ou écrivez à l'adresse de contact du profil GitHub
[@alexandre-vl](https://github.com/alexandre-vl). Pour les données que tient le journal ou OneSignal, adressez-vous à
_L'Humanité_. Chaque modification de cette page se lit dans l'historique du dépôt.

---

# Privacy

_Updated December 23, 2026_

_Humanité – lecteur_ is an unofficial client for the French daily _L'Humanité_, made by an individual,
[@alexandre-vl](https://github.com/alexandre-vl), with no tie to the newspaper. This page says what the app sends, to
whom, and what it keeps on the phone. It covers the Android releases and the iPhone TestFlight beta.

## In short

- No account with us, no ads, no analytics, no trackers, no crash reports sent by the app.
- The app reads neither location, camera, microphone, contacts nor the advertising identifier.
- What leaves the phone goes to the newspaper and to the providers it uses. Nothing goes to the maintainer.

## What leaves the phone

| Recipient                                                 | When                                                                      | What is sent                                                                                                |
| --------------------------------------------------------- | ------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------- |
| The newspaper's content service (`api.humanite.fr`)       | On every read: lists, articles, search, a tapped link to a newspaper page | The request, including search text or the link's address; when signed in, your subscriber token             |
| The newspaper's accounts, held by Qiota (`sso.qiota.com`) | At sign-in, then when the token expires, after three days                 | Your subscriber login and password                                                                          |
| The newspaper's website (`www.humanite.fr`)               | Images, and the recording of an article you listen to                     | The file's address, with no token                                                                           |
| OneSignal, for the newspaper (Android only)               | Only if you turn alerts on                                                | The subscription to the newspaper's alerts: phone model, language, time zone, carrier, a tag naming the app |

- Your password goes only to the newspaper's accounts, at Qiota, its provider.
- Listening to an article means playing the file the newspaper publishes of it. Up to version 0.1.9, the app sent the
  article's text and, when signed in, your token to a server of the maintainer's (`audio-humanite.alexvl.fr`), after a
  screen explaining it. That server stays on for those versions: update the app to stop sending it anything.
- Like any web server, each recipient sees the connection's IP address.
- What the newspaper, Qiota and OneSignal do with this data falls under their own policies; the maintainer has no access to it.
- A link to another site opens in the in-app browser, a newspaper page in the phone's browser: the app sends them
  nothing itself.
- Sharing an article passes its title and address to the app you pick, nothing else.

## What the app keeps on the phone

- **In the Keychain** (iOS) or Keystore (Android), on this device only: your subscriber token, login and password.
  Signing out erases them.
- **In the app's storage**:
  - lists and articles read, for 24 hours at most, erased at sign-in and sign-out;
  - saved articles, reading settings, listening position, the time of your last visit to the feed, the alerts choice.
- Searches are not kept.
- Signing out, then uninstalling the app, erases all of it.

## TestFlight

During the beta, Apple collects crash reports and usage data and shares them with the developer, as well as any
screenshot or comment you send from TestFlight. If you joined through the public link, you stay anonymous: neither your
name nor your email is shown to the developer. See [Apple's notice](https://www.apple.com/legal/privacy/data/en/test-flight/).

## Contact

The maintainer keeps no reader accounts or files. For a question or a request, open an
[issue](https://github.com/alexandre-vl/humanite-app/issues) or write to the contact address on the
[@alexandre-vl](https://github.com/alexandre-vl) GitHub profile. For data held by the newspaper or OneSignal, contact
_L'Humanité_. Every change to this page shows in the repository's history.
