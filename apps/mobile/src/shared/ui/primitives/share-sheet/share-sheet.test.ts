import { afterEach, describe, expect, it, jest } from '@jest/globals';
import { Share } from 'react-native';
import { asDisplayText } from '../../../lib/display-text';
import { contentFor, shareLink } from './share-sheet';

const LINK = { title: asDisplayText('Un titre du journal'), url: 'https://www.humanite.fr/?p=3861029' };

const SHEET = asDisplayText('Partager');

afterEach(() => {
  jest.restoreAllMocks();
});

describe('shareLink', () => {
  /**
   * iOS passes an address given as its own item on as a link, under the words. The bench answers `ios`, so this is
   * the call a phone makes, read off the stand-in for the native module rather than off the arithmetic.
   */
  it('donne à iOS l’adresse à part des mots, et le titre comme objet d’un courriel', () => {
    const share = jest.spyOn(Share, 'share').mockResolvedValue({ action: Share.sharedAction });
    shareLink(LINK, SHEET);
    expect(share).toHaveBeenCalledWith(
      { message: LINK.title, url: LINK.url },
      { subject: LINK.title, dialogTitle: SHEET },
    );
  });

  /** A second sheet over the first is refused by iOS: the refusal must not surface as an unhandled rejection. */
  it('laisse la page telle quelle quand la feuille refuse de s’ouvrir', async () => {
    const refused = Promise.reject(new Error('Another sheet is already presented'));
    const caught = jest.spyOn(refused, 'catch');
    jest.spyOn(Share, 'share').mockReturnValue(refused);
    expect(() => {
      shareLink(LINK, SHEET);
    }).not.toThrow();
    expect(caught).toHaveBeenCalledTimes(1);
    await expect(refused.catch(() => 'handled')).resolves.toBe('handled');
  });

  /**
   * React Native hands Android's sheet the title and the message and nothing else, so an address passed apart would be
   * lost there without a word. The bench runs one platform, so the other is read from what each one is handed.
   */
  it('écrit l’adresse dans le message sur Android, qui ne passe rien d’autre', () => {
    expect(contentFor('android', LINK)).toEqual({ title: LINK.title, message: `${LINK.title}\n${LINK.url}` });
    expect(contentFor('ios', LINK)).toEqual({ message: LINK.title, url: LINK.url });
  });
});
