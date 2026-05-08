import type { Theme } from '@/theme/ThemeContext';
import { getAppThemeTokens } from '@/theme/appThemeTokens';

export function getMessagesEmptyTheme(theme: Theme) {
  const t = getAppThemeTokens(theme);

  return {
    bg: t.bg,

    card: t.card,
    white: t.primaryText,
    text: t.text,
    muted: t.muted,
    desc: t.muted,
    iconMuted: t.muted,
    border: t.border,

    primary: t.primary,
    buttonPrimary: t.primary,
    accent: t.accent,
    secondary: t.secondary,

    glowLarge: t.primary,
    glowSmall: t.secondary,
    mainIconBg: t.input,
    mainIconBorder: t.primary,

    benefitPrimaryBg: t.input,
    benefitPrimaryBorder: t.border,
    benefitSecondaryBg: t.input,
    benefitSecondaryBorder: t.border,
    benefitPrimaryIconBg: t.accent,
    benefitSecondaryIconBg: t.secondary,
  };
}