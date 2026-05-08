import type { Theme } from '@/theme/ThemeContext';
import { getAppThemeTokens } from '@/theme/appThemeTokens';

export function getRequestsEmptyTheme(theme: Theme) {
  const t = getAppThemeTokens(theme);

  return {
    bg: t.bg,
    white: t.primaryText,
    text: t.text,
    muted: t.muted,
    desc: t.muted,
    iconMuted: t.muted,
    border: t.border,

    primary: t.primary,
    buttonPrimary: t.primary,
    secondary: t.secondary,
    accent: t.accent,

    glow1: t.primary,
    glow2: t.secondary,
    glowMain: t.primary,
    glowBorder: t.primary,

    soft1: t.input,
    soft1Border: t.border,
    soft2: t.input,
    soft2Border: t.border,

    iconBg1: t.accent,
    iconBg2: t.secondary,
  };
}