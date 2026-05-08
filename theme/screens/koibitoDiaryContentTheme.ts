import type { Theme } from '@/theme/ThemeContext';
import { getAppThemeTokens } from '@/theme/appThemeTokens';

export function getKoibitoDiaryContentTheme(theme: Theme) {
  const t = getAppThemeTokens(theme);

  return {
    bg: t.bg,

    card: t.card,
    white: t.primaryText,
    text: t.text,
    muted: t.muted,
    desc: t.muted,
    border: t.border,

    primary: t.primary,
    pink: t.secondary,
    purple: t.primary,
    blue: t.accent,
    accent: t.secondary,

    disabledIcon: t.muted,
    disabledBg: t.input,

    navButtonBg: t.input,

    emptyCardBg: t.card,
    glowPurple: t.primary,
    glowBlue: t.accent,

    tipPurpleBg: t.input,
    tipPinkBg: t.input,
    tipBlueBg: t.input,

    koibitoCardBg: t.input,
    koibitoCardBorder: t.border,
    koibitoGlowPurple: t.primary,
    koibitoGlowPink: t.secondary,
    koibitoInnerBg: t.card,
    koibitoIconBg: t.input,

    cardSoft: t.card,
    headerBg: t.card,

    koibitoBg: t.input,
    koibitoBorder: t.border,
  };
}