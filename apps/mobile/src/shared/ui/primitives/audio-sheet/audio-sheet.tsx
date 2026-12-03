import { RADII, SPACING } from '@huma/design-tokens';
import { GlassView, isGlassEffectAPIAvailable, isLiquidGlassAvailable } from 'expo-glass-effect';
import type { ReactNode } from 'react';
import { useEffect } from 'react';
import { Modal, StyleSheet, View } from 'react-native';
import { SafeAreaProvider, SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { useReducedMotion } from 'react-native-reanimated';
import { createStyles, useThemeName } from '../../../lib/styles';

const useStyles = createStyles((theme) => ({
  screen: { flex: 1, backgroundColor: theme.background },
  // One ground from the rule down to the glass's edge: the strip's own grey, and not the page's white under it.
  dock: { backgroundColor: theme.card, borderColor: theme.rule },
  // Laid over the foot of the screen from edge to edge, with no ground of its own: the page runs under it and shows
  // round the capsule, which is what makes it float.
  ledge: {
    position: 'absolute',
    left: SPACING.none,
    right: SPACING.none,
    bottom: SPACING.none,
    paddingHorizontal: SPACING.lg,
    paddingTop: SPACING.sm,
  },
  glass: { borderRadius: RADII.pill },
  // The page's own ground, laid in the glass at a little over half: enough body that the player's ink reads over a
  // bright photograph in the dark theme and over a dark one in the light, and still glass, which shows what passes
  // under it. The system's own glass leans its labels to what lies under them, which text drawn by the app cannot do.
  // On the iPhone simulator under iOS 27, on 03/12/2026, over a blue sky, the dark glass alone held the title at 2.64
  // to 1 and the status, in the muted ink, at 1.25; veiled, and the status in the middle ink, 8.24 and 5.47 — the light
  // glass, 15.86 and 8.38.
  veil: {
    position: 'absolute',
    top: SPACING.none,
    bottom: SPACING.none,
    left: SPACING.none,
    right: SPACING.none,
    borderRadius: RADII.pill,
    backgroundColor: theme.background,
    opacity: 0.6,
  },
  painted: { borderRadius: RADII.pill, backgroundColor: theme.card, borderColor: theme.rule, overflow: 'hidden' },
}));

/** Fill the display: an inset iOS page sheet adds a second, mismatched curve above the device's bottom corners. */
export function AudioSheet({ children, onClose }: Readonly<{ children: ReactNode; onClose: () => void }>): ReactNode {
  const styles = useStyles();
  const still = useReducedMotion();
  return (
    <Modal visible animationType={still ? 'none' : 'slide'} presentationStyle="fullScreen" onRequestClose={onClose}>
      <GestureHandlerRootView style={styles.screen}>
        <SafeAreaProvider>
          <SafeAreaView style={styles.screen} edges={['top', 'bottom']} accessibilityViewIsModal>
            {children}
          </SafeAreaView>
        </SafeAreaProvider>
      </GestureHandlerRootView>
    </Modal>
  );
}

/** What a docked player says to assistive technology while the player opened whole covers it. */
type DockProps = Readonly<{ children: ReactNode; hidden?: boolean }>;

/**
 * A strip across the foot of the screen, below the navigator, so the mini-player cannot cover any article or tab
 * control. It is one ground from its top rule to the bottom of the glass: the inset over the home indicator used to be
 * painted in the page's colour under a strip of the card's, and read as a white band cut under the player.
 *
 * The rule is one pixel of the device, a measurement rather than a token, as the inset under it is.
 */
export function AudioDock({ children, hidden = false }: DockProps): ReactNode {
  const styles = useStyles();
  const edge = { borderTopWidth: StyleSheet.hairlineWidth };
  return (
    <SafeAreaView
      style={[styles.dock, edge]}
      edges={['bottom']}
      accessibilityElementsHidden={hidden}
      importantForAccessibility={hidden ? 'no-hide-descendants' : 'auto'}
    >
      <View>{children}</View>
    </SafeAreaView>
  );
}

/** A docked player that floats, and says how tall it stands from the bottom of the screen up. */
type CapsuleProps = DockProps &
  Readonly<{
    /**
     * Told the height the capsule stands at whenever it is laid out, and nothing once it is gone, so the screen under
     * it can let its last line scroll clear of it. A setter the screen keeps, as React's own are, so that it stays one.
     */
    onFoot?: ((height: number) => void) | undefined;
  }>;

/**
 * Whether the system's own glass can be drawn: iOS 26 and later, in an app built to take it. The app is built so, and
 * the question is asked of the phone; an older iOS and Android answer no.
 */
const glassy = (): boolean => isLiquidGlassAvailable() && isGlassEffectAPIAvailable();

/**
 * A capsule floating over the foot of a screen that covers the tab bar, in the place the bar's own capsule takes: as
 * wide as the column the page sets its text in, and sitting as low over the home indicator as the bar does — the inset
 * less a step, and never flush with a screen that has no indicator. Going from a tab to an article, the player stays
 * where it was and keeps its shape, where it used to turn into a grey strip with a white band under it.
 *
 * It is laid over what scrolls, as the bar's capsule is over a tab: the page runs on under it, and the screen is told
 * how tall it stands so that the last line of an article can still be scrolled clear of it. Only the capsule answers a
 * touch; the margins round it are the page's, and a drag that starts there scrolls the page.
 *
 * Where the system's glass can be drawn, the capsule is that glass, the same as the bar's accessory: it blurs and
 * lenses what passes under it, and stays readable over a photograph as over the text. It takes the appearance of the
 * theme the page is painted in, and not of the phone, since a video's page is dark on a light phone. Where it cannot
 * be, the capsule is drawn in the card's grey and edged with a rule one pixel of the device thick, as it always was.
 */
export function AudioCapsule({ children, hidden = false, onFoot }: CapsuleProps): ReactNode {
  const styles = useStyles();
  const insets = useSafeAreaInsets();
  const scheme = useThemeName();
  useEffect(
    () => () => {
      onFoot?.(0);
    },
    [onFoot],
  );
  const foot = { paddingBottom: Math.max(insets.bottom - SPACING.md, SPACING.sm) };
  const edge = { borderWidth: StyleSheet.hairlineWidth };
  return (
    <View
      style={[styles.ledge, foot]}
      pointerEvents="box-none"
      onLayout={(event) => {
        onFoot?.(event.nativeEvent.layout.height);
      }}
      accessibilityElementsHidden={hidden}
      importantForAccessibility={hidden ? 'no-hide-descendants' : 'auto'}
    >
      {glassy() ? (
        <GlassView glassEffectStyle="regular" colorScheme={scheme} isInteractive style={styles.glass}>
          <View style={styles.veil} />
          {children}
        </GlassView>
      ) : (
        <View style={[styles.painted, edge]}>{children}</View>
      )}
    </View>
  );
}
