import type { Theme } from '@/theme/ThemeContext';
import { getAppThemeTokens } from '@/theme/appThemeTokens';

export function getRemindersEmptyTheme(theme: Theme) {
  const t = getAppThemeTokens(theme);

  return {
    bg: t.bg,

    primary: t.primary,
    primaryStrong: t.primary,

    white: t.primaryText,
    textDark: t.text,
    textMuted: t.muted,
    border: t.border,

    circle1: t.primary,
    circle2: t.secondary,

    card: t.card,
    cardSoft: t.card,

    iconBg: t.input,

    featureBg: t.input,
    featureAlt: t.input,
    featureAccent: t.input,

    helpBg: t.input,
    helpBorder: t.border,
    helpIcon: t.primary,

    float1: t.primary,
    float2: t.secondary,
    float3: t.accent,
  };
}