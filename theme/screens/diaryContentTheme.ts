import type { Theme } from '@/theme/ThemeContext';
import { getAppThemeTokens } from '@/theme/appThemeTokens';

export function getDiaryContentTheme(theme: Theme) {
  const t = getAppThemeTokens(theme);

  return {
    bg: t.bg,

    card: t.card,
    white: t.primaryText,
    text: t.text,
    muted: t.muted,
    border: t.border,

    primary: t.primary,
    secondary: t.secondary,

    danger: t.danger,
    dangerSoft: t.card,
    dangerBorder: t.danger,

    headerBg: t.card,
    dateCardBg: t.card,
    dateNavBg: t.input,
    historyItemBg: t.input,

    koibitoCardBg: t.input,
    koibitoCardBorder: t.border,
    koibitoInnerBg: t.card,
    koibitoInnerBorder: t.border,
    commentToggleBg: t.input,
    commentCardBg: t.input,
    commentCardBorder: t.border,
    viewAllBorder: t.border,
    viewAllBg: t.card,

    retentionActiveBg: t.input,

    overlay: 'rgba(0,0,0,0.45)',
  };
}