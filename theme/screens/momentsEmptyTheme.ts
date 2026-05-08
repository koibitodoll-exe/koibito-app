import type { Theme } from '@/theme/ThemeContext';
import { getAppThemeTokens } from '@/theme/appThemeTokens';

export function getMomentsEmptyTheme(theme: Theme) {
  const t = getAppThemeTokens(theme);

  return {
    screenBg: t.bg,

    white: t.primaryText,
    text: t.text,
    desc: t.muted,
    muted: t.muted,

    primary: t.primary,
    pink: t.secondary,
    purple: t.accent,
    blue: t.accent,

    primarySoft: t.input,
    primarySoftStrong: t.input,
    primaryBorder: t.primary,

    purpleSoft: t.input,
    purpleSoftStrong: t.input,
    purpleBorder: t.border,

    blueSoft: t.input,
    blueSoftStrong: t.input,

    pinkSoft: t.input,
    greenSoft: t.input,

    borderSoft: t.border,
    divider: t.border,
    innerCard: t.card,
  };
}