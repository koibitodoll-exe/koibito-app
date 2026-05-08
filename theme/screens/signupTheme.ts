import type { Theme } from '@/theme/ThemeContext';
import { getAppThemeTokens } from '@/theme/appThemeTokens';

export function getSignupTheme(theme: Theme) {
  const t = getAppThemeTokens(theme);

  return {
    bg: t.bg,
    primary: t.primary,
    white: t.primaryText,

    text: t.text,
    muted: t.muted,

    card: t.card,
    border: t.border,
    inputBg: t.input,

    switchOff: t.muted,

    glowOne: t.primary,
    glowTwo: t.secondary,
    glowThree: t.accent,
  };
}