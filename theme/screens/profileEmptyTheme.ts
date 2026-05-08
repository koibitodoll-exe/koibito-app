import type { Theme } from '@/theme/ThemeContext';
import { getAppThemeTokens } from '@/theme/appThemeTokens';

export function getProfileEmptyTheme(theme: Theme) {
  const t = getAppThemeTokens(theme);

  return {
    pageBg: t.bg,
    white: t.primaryText,
    primary: t.primary,
    primaryStrong: t.primary,
    textMuted: t.muted,
    textDark: t.text,
    border: t.border,

    orb1: t.primary,
    orb2: t.secondary,
    cardBg: t.card,
    cardSoft: t.card,
    circleBg: t.input,
  };
}