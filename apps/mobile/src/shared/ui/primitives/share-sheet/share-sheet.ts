import type { DisplayText } from '@huma/contracts';
import { Platform, Share } from 'react-native';
import type { ShareContent } from 'react-native';

/** One page of the open web, handed on: what it is called, and where it is. */
type SharedLink = Readonly<{ title: DisplayText; url: string }>;

/**
 * What each platform's sheet is handed for one link.
 *
 * iOS takes the address as an item of its own beside the words, which its sheet passes on as a link. Android takes no
 * such item: React Native hands its sheet the title and the message and nothing else, so an address given apart would
 * be dropped without a word. There the address is written into the message, on a line of its own under the title, and
 * the title also goes as the subject an email or a note opens with.
 */
export const contentFor = (os: typeof Platform.OS, { title, url }: SharedLink): ShareContent =>
  os === 'ios' ? { message: title, url } : { title, message: `${title}\n${url}` };

/**
 * Opens the phone's own share sheet on one link — the platform's, with the apps and the people the reader already
 * shares with, rather than a list the app would draw and keep up to date itself.
 *
 * It lives among the primitives because the sheet is the native layer's, and a screen may not reach that layer
 * itself. `sheetTitle` is what Android writes over its chooser; iOS writes nothing there, and mails the link under the
 * page's own title instead. Whether the reader sent it anywhere is not reported back: the sheet is theirs once it is
 * open, and nothing the app does next depends on where the link went. A sheet that cannot open — iOS refuses a second
 * one over the first — leaves the page as it was, so its refusal is dropped rather than left unhandled.
 */
export function shareLink(link: SharedLink, sheetTitle: DisplayText): void {
  Share.share(contentFor(Platform.OS, link), { subject: link.title, dialogTitle: sheetTitle }).catch(() => undefined);
}
