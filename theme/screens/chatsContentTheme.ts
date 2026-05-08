import type { Theme } from '@/theme/ThemeContext';
import { getAppThemeTokens } from '@/theme/appThemeTokens';

export function getChatsContentTheme(theme: Theme) {
  const t = getAppThemeTokens(theme);

  return {
    screenBg: t.bg,
    card: t.card,
    white: t.primaryText,

    border: t.border,
    text: t.text,
    muted: t.muted,
    iconMuted: t.muted,
    placeholder: t.placeholder,

    primary: t.primary,
    secondary: t.secondary,
    accentText: t.accentText,

    softPurple: t.accent,
    softBg: t.card,
    selectedBg: t.input,

    primaryRing: t.primary,
    star: '#F5B301',
    success: '#22C55E',
    danger: t.danger,
    dangerSoft: t.card,

    secondaryButtonText: t.muted,

    overlay: 'rgba(0,0,0,0.45)',
    menuOverlay: 'rgba(0,0,0,0.2)',
  };
}