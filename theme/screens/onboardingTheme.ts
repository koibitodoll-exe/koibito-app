import type { Theme } from '@/theme/ThemeContext';
import { getAppThemeTokens } from '@/theme/appThemeTokens';

export function getOnboardingTheme(theme: Theme) {
  const t = getAppThemeTokens(theme);

  return {
    bg: t.bg,

    primary: t.primary,
    text: t.text,
    muted: t.muted,
    border: t.border,
    white: t.primaryText,

    stepInactive: t.muted,
    success: '#22C55E',
    inactiveBar: t.muted,

    soft1: t.input,
    soft2: t.input,

    card: t.card,
    cardSoft: t.input,
    cardAccent: t.input,
    cardAccentBorder: t.border,

    primarySoft: t.input,
  };
}