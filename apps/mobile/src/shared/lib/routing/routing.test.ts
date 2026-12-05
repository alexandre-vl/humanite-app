import { beforeEach, describe, expect, it, jest } from '@jest/globals';
import { openSettings, openURL } from 'expo-linking';
import { openBrowserAsync } from 'expo-web-browser';
import { openAppSettings, openExternal } from './routing';

// The doubles are built inside the factories: jest hoists the calls above everything else in the file, so anything they
// read from outside would still be undefined when the module under test first asks for it.
jest.mock('expo-linking', () => ({ __esModule: true, openURL: jest.fn(), openSettings: jest.fn() }));
jest.mock('expo-web-browser', () => ({ __esModule: true, openBrowserAsync: jest.fn() }));

beforeEach(() => {
  jest.clearAllMocks();
});

describe('openExternal', () => {
  it('ouvre une page du web dans le navigateur de l’app', () => {
    openExternal('https://example.org/soutien');
    expect(jest.mocked(openBrowserAsync)).toHaveBeenCalledWith('https://example.org/soutien');
    expect(jest.mocked(openURL)).not.toHaveBeenCalled();
  });

  it('confie au téléphone une adresse que le navigateur ne lit pas', () => {
    openExternal('mailto:relationlecteur@humanite.fr');
    expect(jest.mocked(openURL)).toHaveBeenCalledWith('mailto:relationlecteur@humanite.fr');
    expect(jest.mocked(openBrowserAsync)).not.toHaveBeenCalled();
  });
});

describe('openAppSettings', () => {
  it('ouvre les réglages que le téléphone tient pour l’app', () => {
    openAppSettings();
    expect(jest.mocked(openSettings)).toHaveBeenCalledTimes(1);
  });
});
