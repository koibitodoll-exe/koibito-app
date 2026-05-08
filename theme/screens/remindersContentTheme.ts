import type { Theme } from '@/theme/ThemeContext';
import { getAppThemeTokens } from '@/theme/appThemeTokens';

export function getRemindersContentTheme(theme: Theme) {
  const t = getAppThemeTokens(theme);

  return {
    bg: t.bg,

    card: t.card,
    white: t.primaryText,
    border: t.border,

    title: t.primary,
    primary: t.primary,

    text: t.text,
    desc: t.muted,
    muted: t.muted,

    emptyIcon: t.muted,

    mutedBg: t.input,
    switchOff: t.muted,

    danger: t.danger,
    dangerBg: t.card,

    overlay: 'rgba(0,0,0,0.45)',
  };
}