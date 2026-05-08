import type { Theme } from '@/theme/ThemeContext';
import { getAppThemeTokens } from '@/theme/appThemeTokens';

export function getGroupsContentTheme(theme: Theme) {
  const t = getAppThemeTokens(theme);

  return {
    bg: t.bg,
    headerBg: t.card,

    white: t.primaryText,
    text: t.text,
    muted: t.muted,
    iconMuted: t.muted,
    placeholder: t.placeholder,

    border: t.border,

    primary: t.primary,
    buttonPrimary: t.primary,
    secondary: t.secondary,
    accent: t.accent,
    lavender: t.accent,

    softPurple: t.accent,
    softBg: t.input,
    checkOff: t.muted,

    shadow: '#000',
    overlay: 'rgba(0,0,0,0.45)',
  };
}