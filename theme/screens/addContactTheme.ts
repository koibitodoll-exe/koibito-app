import type { Theme } from '@/theme/ThemeContext';
import { getAppThemeTokens } from '@/theme/appThemeTokens';

export function getAddContactTheme(theme: Theme) {
  const t = getAppThemeTokens(theme);

  return {
    bg: t.bg,
    card: t.card,
    text: t.text,
    muted: t.muted,
    placeholder: t.placeholder,

    border: t.border,

    primary: t.primary,
    accentText: t.accentText,
    pink: t.secondary,
    purpleSoft: t.accent,

    white: t.primaryText,

    sectionBg: t.card,
    inputBg: t.input,

    helpBg: t.card,
    helpBorder: t.glassBorder,
  };
}