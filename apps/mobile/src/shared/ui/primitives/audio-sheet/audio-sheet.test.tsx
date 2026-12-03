import { beforeEach, describe, expect, it, jest } from '@jest/globals';
import { fireEvent, render, screen } from '@testing-library/react-native';
import { isGlassEffectAPIAvailable, isLiquidGlassAvailable } from 'expo-glass-effect';
import type { ViewProps } from 'react-native';
import { Appearance, View } from 'react-native';
import { AudioCapsule } from './audio-sheet';

// The system's glass is drawn by iOS 26 and later, which a headless runner is not: a plain view stands in for it, and
// each test says whether the phone it plays could draw it.
jest.mock('expo-glass-effect', () => {
  const react = jest.requireActual<typeof import('react')>('react');
  const reactNative = jest.requireActual<typeof import('react-native')>('react-native');
  const glassView = (props: ViewProps): unknown => react.createElement(reactNative.View, { ...props, testID: 'verre' });
  return {
    __esModule: true,
    GlassView: glassView,
    isLiquidGlassAvailable: jest.fn(() => true),
    isGlassEffectAPIAvailable: jest.fn(() => true),
  };
});

/** The layout the ledge reports, which a headless renderer never measures and so never sends on its own. */
const LAYOUT = { nativeEvent: { layout: { x: 0, y: 788, width: 402, height: 86 } } };

/** The view laid over the foot of the screen, found from what it holds, hidden from assistive technology or not. */
const ledgeOf = (): NonNullable<ReturnType<typeof screen.getByTestId>['parent']> => {
  const ledge = screen.getByTestId('dedans', { includeHiddenElements: true }).parent?.parent;
  if (ledge === null || ledge === undefined) {
    throw new Error('la capsule n’est posée sur rien : le test ne vérifierait rien');
  }
  return ledge;
};

beforeEach(() => {
  jest.mocked(isLiquidGlassAvailable).mockReturnValue(true);
  jest.mocked(isGlassEffectAPIAvailable).mockReturnValue(true);
});

describe('AudioCapsule', () => {
  it('est le verre du système là où le téléphone sait le dessiner', async () => {
    await render(
      <AudioCapsule>
        <View testID="dedans" />
      </AudioCapsule>,
    );
    expect(screen.getByTestId('dedans').parent?.props['testID']).toBe('verre');
  });

  /**
   * A video's page is painted dark on a light phone, and a glass left to follow the phone would be drawn light over it.
   * The harness paints the light page; the phone here is set dark.
   */
  it('prend l’apparence de la page, et non celle du téléphone', async () => {
    const phone = jest.spyOn(Appearance, 'getColorScheme').mockReturnValue('dark');
    await render(
      <AudioCapsule>
        <View testID="dedans" />
      </AudioCapsule>,
    );
    expect(screen.getByTestId('verre').props['colorScheme']).toBe('light');
    phone.mockRestore();
  });

  /** Before iOS 26, on Android, and on an iOS 26 whose glass the app may not ask for, the capsule is painted. */
  it.each([
    { where: 'un téléphone qui ne dessine pas le verre', available: isLiquidGlassAvailable },
    { where: 'un système qui ne le prête pas à l’app', available: isGlassEffectAPIAvailable },
  ])('se peint dans le gris des cartes sur $where, et garde ce qu’il porte', async ({ available }) => {
    jest.mocked(available).mockReturnValue(false);
    await render(
      <AudioCapsule>
        <View testID="dedans" />
      </AudioCapsule>,
    );
    expect(screen.queryByTestId('verre')).toBeNull();
    expect(screen.getByTestId('dedans')).toBeTruthy();
  });

  /** The last line of an article scrolls clear of the capsule only if the screen knows how tall it stands. */
  it('dit à l’écran la hauteur où il se tient, et rien une fois parti', async () => {
    const onFoot = jest.fn<(height: number) => void>();
    await render(
      <AudioCapsule onFoot={onFoot}>
        <View testID="dedans" />
      </AudioCapsule>,
    );
    await fireEvent(ledgeOf(), 'layout', LAYOUT);
    expect(onFoot).toHaveBeenLastCalledWith(86);
    await screen.unmount();
    expect(onFoot).toHaveBeenLastCalledWith(0);
  });

  /** The ledge runs from edge to edge over the page; a drag that starts beside the capsule is the page's. */
  it('laisse à la page les touches qui tombent autour de lui', async () => {
    await render(
      <AudioCapsule>
        <View testID="dedans" />
      </AudioCapsule>,
    );
    expect(ledgeOf().props['pointerEvents']).toBe('box-none');
  });

  it('se tait pour les technologies d’assistance tant que le lecteur ouvert le couvre', async () => {
    await render(
      <AudioCapsule hidden>
        <View testID="dedans" />
      </AudioCapsule>,
    );
    expect(ledgeOf().props['accessibilityElementsHidden']).toBe(true);
    expect(ledgeOf().props['importantForAccessibility']).toBe('no-hide-descendants');
  });
});
