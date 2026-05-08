import type { Theme } from '@/theme/ThemeContext';
import { getAppThemeTokens } from '@/theme/appThemeTokens';

export function getMyKoibitoEmptyTheme(theme: Theme) {
  const t = getAppThemeTokens(theme);

  return {
    bg: t.bg,

    primary: t.primary,
    buttonPrimary: t.primary,

    white: t.primaryText,
    text: t.text,
    desc: t.muted,
    border: t.border,

    cardSoft: t.card,
    cardAlt: t.card,

    primarySoft: t.input,
    secondarySoft: t.input,
    accentSoft: t.input,

    helpBg: t.input,
    helpBorder: t.border,

    bgCircle1: t.primary,
    bgCircle2: t.secondary,

    iconBubble: t.input,
    mainIconBg: t.input,

    floating1: t.primary,
    floating2: t.secondary,
    floating3: t.accent,
  };
}