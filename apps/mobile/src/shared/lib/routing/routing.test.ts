import { beforeEach, describe, expect, it, jest } from '@jest/globals';
import { openSettings, openURL } from 'expo-linking';
import { openBrowserAsync, WebBrowserResultType } from 'expo-web-browser';
import { openAppSettings, openExternal, openPage } from './routing';

// The doubles are built inside the factories: jest hoists the calls above everything else in the file, so anything they
// read from outside would still be undefined when the module under test first asks for it.
jest.mock('expo-linking', () => ({ __esModule: true, openURL: jest.fn(), openSettings: jest.fn() }));
jest.mock('expo-web-browser', () => ({
  __esModule: true,
  openBrowserAsync: jest.fn(),
  WebBrowserResultType: { DISMISS: 'dismiss' },
}));

beforeEach(() => {
  jest.clearAllMocks();
});

describe('openExternal', () => {
  it('confie l’adresse au téléphone, quelle qu’elle soit', () => {
    openExternal('https://www.humanite.fr/?p=3861029');
    expect(jest.mocked(openURL)).toHaveBeenCalledWith('https://www.humanite.fr/?p=3861029');
    expect(jest.mocked(openBrowserAsync)).not.toHaveBeenCalled();
  });
});

describe('openPage', () => {
  it('ouvre une page d’un autre site dans le navigateur de l’app', () => {
    jest.mocked(openBrowserAsync).mockResolvedValue({ type: WebBrowserResultType.DISMISS });
    openPage('https://example.org/soutien');
    expect(jest.mocked(openBrowserAsync)).toHaveBeenCalledWith('https://example.org/soutien');
    expect(jest.mocked(openURL)).not.toHaveBeenCalled();
  });

  /** On iOS the app's browser keeps no cookie of Safari's, where the reader is signed in to the journal. */
  it.each([
    'https://www.humanite.fr/politique/sujet/une-page',
    'http://humanite.fr/une-page',
    'https://boutique.humanite.fr/abonnement',
  ])('confie au téléphone une page du journal : %s', (address) => {
    openPage(address);
    expect(jest.mocked(openURL)).toHaveBeenCalledWith(address);
    expect(jest.mocked(openBrowserAsync)).not.toHaveBeenCalled();
  });

  it('ne prend pas pour le journal un site qui en emprunte le nom', () => {
    jest.mocked(openBrowserAsync).mockResolvedValue({ type: WebBrowserResultType.DISMISS });
    openPage('https://humanite.fr.example.org/une-page');
    expect(jest.mocked(openBrowserAsync)).toHaveBeenCalledWith('https://humanite.fr.example.org/une-page');
  });

  it('confie au téléphone une adresse qu’aucun navigateur ne lit', () => {
    openPage('mailto:relationlecteur@humanite.fr');
    expect(jest.mocked(openURL)).toHaveBeenCalledWith('mailto:relationlecteur@humanite.fr');
    expect(jest.mocked(openBrowserAsync)).not.toHaveBeenCalled();
  });

  it('confie la page au téléphone quand le navigateur de l’app ne s’ouvre pas', async () => {
    jest.mocked(openBrowserAsync).mockRejectedValue(new Error('Another WebBrowser is already being presented.'));
    openPage('https://example.org/soutien');
    await Promise.resolve();
    await Promise.resolve();
    expect(jest.mocked(openURL)).toHaveBeenCalledWith('https://example.org/soutien');
  });
});

describe('openAppSettings', () => {
  it('ouvre les réglages que le téléphone tient pour l’app', () => {
    openAppSettings();
    expect(jest.mocked(openSettings)).toHaveBeenCalledTimes(1);
  });
});
