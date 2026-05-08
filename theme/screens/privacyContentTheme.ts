import type { Theme } from '@/theme/ThemeContext';
import { getAppThemeTokens } from '@/theme/appThemeTokens';

export function getPrivacyContentTheme(theme: Theme) {
  const t = getAppThemeTokens(theme);

  return {
    bg: t.bg,
    card: t.card,
    border: t.border,

    primary: t.primary,
    muted: t.muted,
    text: t.text,
    desc: t.muted,
    white: t.primaryText,

    orb1: t.primary,
    orb2: t.secondary,
    orb3: t.accent,

    infoBg: t.input,
    infoBorder: t.border,
  };
}