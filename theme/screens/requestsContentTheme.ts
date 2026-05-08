import type { Theme } from '@/theme/ThemeContext';
import { getAppThemeTokens } from '@/theme/appThemeTokens';

export function getRequestsContentTheme(theme: Theme) {
  const t = getAppThemeTokens(theme);

  return {
    bg: t.bg,
    headerBg: t.card,

    white: t.primaryText,
    text: t.text,
    muted: t.muted,

    border: t.border,

    primary: t.primary,
    buttonPrimary: t.primary,
    danger: t.danger,

    pendingBg: t.input,
    pendingText: t.text,

    emptyCardBg: t.card,
    softPurple: t.accent,
  };
}