import type { Theme } from '@/theme/ThemeContext';
import { getAppThemeTokens } from '@/theme/appThemeTokens';

export function getSplashTheme(theme: Theme) {
  const t = getAppThemeTokens(theme);

  return {
    bg: t.bg,
    primary: t.primary,
    muted: t.muted,

    glowOne: t.primary,
    glowTwo: t.secondary,
  };
}