import type { Theme } from '@/theme/ThemeContext';
import { getAppThemeTokens } from '@/theme/appThemeTokens';

export function getChatsEmptyTheme(theme: Theme) {
  const t = getAppThemeTokens(theme);

  return {
    bg: t.bg,
    card: t.card,

    primary: t.primary,
    secondary: t.secondary,
    accent: t.accent,

    text: t.text,
    muted: t.muted,

    border: t.border,
    white: t.primaryText,

    softBg: t.input,
    softPurple: t.accent,

    glowOne: t.primary,
    glowTwo: t.secondary,
    glowThree: t.accent,
  };
}