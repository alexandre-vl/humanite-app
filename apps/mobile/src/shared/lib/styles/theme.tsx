import { LIGHT_THEME, THEME_NAMES, THEMES } from '@huma/design-tokens';
import type { Theme, ThemeName } from '@huma/design-tokens';
import { createContext, use } from 'react';
import type { ReactNode } from 'react';

/** The theme a subtree paints with; light by default, so a tree without a provider still renders. */
const ThemeContext = createContext<Theme>(LIGHT_THEME);

/** Reads the theme in force: every style the app builds resolves its colours through it. */
export function useTheme(): Theme {
  return use(ThemeContext);
}

/**
 * Names the theme in force, for a view the system draws itself and must be told which of its two appearances to take.
 * The phone's appearance is not the answer: a scope paints a video's page dark on a light phone, and a material that
 * followed the phone would be drawn light over it. A theme no name holds is read as the light page.
 */
export function useThemeName(): ThemeName {
  const theme = useTheme();
  return THEME_NAMES.find((name) => THEMES[name] === theme) ?? 'light';
}

/** Puts a resolved theme on the context for its subtree; the caller chooses which theme a screen paints with. */
export function ThemeProvider({ theme, children }: Readonly<{ theme: Theme; children: ReactNode }>): ReactNode {
  return <ThemeContext value={theme}>{children}</ThemeContext>;
}
