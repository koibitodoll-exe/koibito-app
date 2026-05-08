import type { Theme } from '@/theme/ThemeContext';
import { getAppThemeTokens } from '@/theme/appThemeTokens';

export function getGamesContentTheme(theme: Theme) {
  const t = getAppThemeTokens(theme);

  return {
    bg: t.bg,
    headerBg: t.card,

    card: t.card,
    white: t.primaryText,
    border: t.border,

    text: t.text,
    muted: t.muted,
    description: t.muted,

    primary: t.primary,
    headerAccent: t.accent,
    badge: t.secondary,
    emptyIcon: t.muted,

    comingSoonBg: t.input,
    comingSoonBorder: t.border,
    softPurpleBg: t.input,
    statusBg: t.input,
  };
}