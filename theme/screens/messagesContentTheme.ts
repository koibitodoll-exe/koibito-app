import type { Theme } from '@/theme/ThemeContext';
import { getAppThemeTokens } from '@/theme/appThemeTokens';

export function getMessagesContentTheme(theme: Theme) {
  const t = getAppThemeTokens(theme);

  return {
    primary: t.primary,
    accent: t.accent,
    white: t.primaryText,

    text: t.text,
    desc: t.muted,
    muted: t.muted,
    sub: t.muted,

    border: t.border,
    card: t.card,

    soft: t.input,
    soft2: t.input,

    systemBg: t.input,
    unreadBorder: t.primary,
    userBorder: t.primary,

    danger: t.danger,
    dangerBorder: t.danger,
  };
}