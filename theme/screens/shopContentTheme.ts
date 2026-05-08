import type { Theme } from '@/theme/ThemeContext';
import { getAppThemeTokens } from '@/theme/appThemeTokens';

export function getShopContentTheme(theme: Theme) {
  const t = getAppThemeTokens(theme);

  return {
    // base
    bg: t.bg,

    // cards
    card: t.card,
    cardSoft: t.card,
    border: t.border,

    // text
    text: t.text,
    muted: t.muted,

    // brand
    primary: t.primary,
    accent: t.danger,

    // success
    successBg: t.input,
    successText: '#16A34A',

    // misc
    empty: t.muted,
  };
}