import type { Theme } from '@/theme/ThemeContext';
import { getAppThemeTokens } from '@/theme/appThemeTokens';

export function getTermsContentTheme(theme: Theme) {
  const t = getAppThemeTokens(theme);

  return {
    bg: t.bg,
    card: t.card,

    white: t.primaryText,
    primary: t.primary,
    muted: t.muted,
    text: t.text,
    desc: t.muted,
    border: t.border,

    orbTop: t.primary,
    orbBottom: t.secondary,
    orbCenter: t.accent,

    infoBg: t.input,
    infoBorder: t.border,
  };
}