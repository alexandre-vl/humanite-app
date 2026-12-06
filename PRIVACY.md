# Confidentialité

_Mise à jour le 6 décembre 2026 · [English below](#privacy)_

_Humanité – lecteur_ est un client non officiel de _L'Humanité_, fait par un particulier,
[@alexandre-vl](https://github.com/alexandre-vl), sans lien avec le journal. Cette page dit ce que l'app envoie, à qui,
et ce qu'elle garde sur le téléphone. Elle vaut pour les releases Android et pour la bêta TestFlight sur iPhone.

## En bref

- Aucun compte chez nous, aucune publicité, aucune mesure d'audience, aucun pisteur, aucun rapport de plantage envoyé
  par l'app.
- L'app ne lit ni la position, ni l'appareil photo, ni le micro, ni les contacts, ni l'identifiant publicitaire.
- Ce qui quitte le téléphone va au journal, pour lire ses contenus, et au serveur audio du mainteneur, seulement si
  vous écoutez un article.

## Ce qui quitte le téléphone

| Destinataire                                             | Quand                                                                | Ce qui est envoyé                                                                                                       |
| -------------------------------------------------------- | -------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------- |
| Service de contenu du journal (`phenix2.immanens.com`)   | À chaque lecture : listes, articles, recherche                       | La demande, dont le texte d'une recherche ; connecté, votre jeton d'abonné                                              |
| Service de contenu du journal (`phenix2.immanens.com`)   | À la connexion, puis quand le jeton expire                           | Votre identifiant et votre mot de passe d'abonné ; un identifiant aléatoire, créé à l'installation, chiffré             |
| Site du journal (`www.humanite.fr`)                      | Images ; lien touché vers un article que l'app ne connaît pas encore | L'adresse demandée, sans jeton ni cookie                                                                                |
| Serveur audio du mainteneur (`audio-humanite.alexvl.fr`) | Seulement quand vous lancez l'écoute, après un écran qui l'explique  | Le texte de l'article ; connecté, votre jeton, pour vérifier vos droits auprès du journal                               |
| OneSignal, pour le journal (Android seulement)           | Seulement si vous activez les alertes                                | L'abonnement aux alertes du journal : modèle du téléphone, langue, fuseau horaire, opérateur, étiquette qui nomme l'app |

- Votre mot de passe ne va qu'au service du journal. Le serveur audio ne reçoit ni votre identifiant ni votre mot de
  passe ; il garde l'audio qu'il produit, rangé par article.
- Comme tout serveur web, chaque destinataire voit l'adresse IP de la connexion.
- Ce que le journal et OneSignal font de ces données relève de leur propre politique ; le mainteneur n'y a pas accès.
- Un lien vers un autre site s'ouvre dans le navigateur intégré, une page du journal dans le navigateur du téléphone :
  l'app ne leur envoie rien elle-même.
- Partager un article transmet son titre et son adresse à l'app que vous choisissez, rien d'autre.

## Ce que l'app garde sur le téléphone

- **Dans le trousseau** (iOS) ou le Keystore (Android), sur ce seul appareil : votre jeton d'abonné, votre identifiant
  et votre mot de passe. La déconnexion les efface.
- **Dans le stockage de l'app** :
  - les listes et les articles lus, 24 heures au plus, effacés à la connexion et à la déconnexion ;
  - les articles mis de côté, les réglages de lecture, la position d'écoute, l'heure du dernier passage dans le fil, le
    choix des alertes ;
  - l'identifiant aléatoire d'installation.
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

_Updated December 6, 2026_

_Humanité – lecteur_ is an unofficial client for the French daily _L'Humanité_, made by an individual,
[@alexandre-vl](https://github.com/alexandre-vl), with no tie to the newspaper. This page says what the app sends, to
whom, and what it keeps on the phone. It covers the Android releases and the iPhone TestFlight beta.

## In short

- No account with us, no ads, no analytics, no trackers, no crash reports sent by the app.
- The app reads neither location, camera, microphone, contacts nor the advertising identifier.
- What leaves the phone goes to the newspaper, to read its content, and to the maintainer's audio server, only if you
  listen to an article.

## What leaves the phone

| Recipient                                                  | When                                                         | What is sent                                                                                                |
| ---------------------------------------------------------- | ------------------------------------------------------------ | ----------------------------------------------------------------------------------------------------------- |
| The newspaper's content service (`phenix2.immanens.com`)   | On every read: lists, articles, search                       | The request, including search text; when signed in, your subscriber token                                   |
| The newspaper's content service (`phenix2.immanens.com`)   | At sign-in, then when the token expires                      | Your subscriber login and password; a random identifier created at install, encrypted                       |
| The newspaper's website (`www.humanite.fr`)                | Images; a tapped link to an article the app doesn't know yet | The requested address, with no token or cookie                                                              |
| The maintainer's audio server (`audio-humanite.alexvl.fr`) | Only when you start listening, after a screen explaining it  | The article text; when signed in, your token, to check your rights with the newspaper                       |
| OneSignal, for the newspaper (Android only)                | Only if you turn alerts on                                   | The subscription to the newspaper's alerts: phone model, language, time zone, carrier, a tag naming the app |

- Your password goes only to the newspaper's service. The audio server receives neither your login nor your password;
  it keeps the audio it produces, filed by article.
- Like any web server, each recipient sees the connection's IP address.
- What the newspaper and OneSignal do with this data falls under their own policies; the maintainer has no access to it.
- A link to another site opens in the in-app browser, a newspaper page in the phone's browser: the app sends them
  nothing itself.
- Sharing an article passes its title and address to the app you pick, nothing else.

## What the app keeps on the phone

- **In the Keychain** (iOS) or Keystore (Android), on this device only: your subscriber token, login and password.
  Signing out erases them.
- **In the app's storage**:
  - lists and articles read, for 24 hours at most, erased at sign-in and sign-out;
  - saved articles, reading settings, listening position, the time of your last visit to the feed, the alerts choice;
  - the random install identifier.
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
