import type { Theme } from '@/theme/ThemeContext';
import { getAppThemeTokens } from '@/theme/appThemeTokens';

export function getContactsContentTheme(theme: Theme) {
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
    pink: t.secondary,

    success: '#22C55E',
    danger: t.danger,

    softPurple: t.accent,

    overlay: 'rgba(0,0,0,0.45)',
    modalHeaderText: t.primaryText,
    closeButtonBg: t.glassBorder,
  };
}