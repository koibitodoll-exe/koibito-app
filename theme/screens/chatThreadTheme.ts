import type { Theme } from '@/theme/ThemeContext';
import { getAppThemeTokens } from '@/theme/appThemeTokens';

export function getChatThreadTheme(theme: Theme) {
  const t = getAppThemeTokens(theme);

  return {
    bg: t.bg,
    card: t.card,
    white: t.primaryText,
    border: t.border,
    text: t.text,
    muted: t.muted,
    mutedAlt: t.muted,
    messageTime: t.muted,

    primary: t.primary,
    secondary: t.secondary,
    accentText: t.accentText,
    danger: t.danger,
    success: '#22C55E',

    inputBorder: t.border,
    inputText: t.inputText,

    headerBg: t.card,
    streakBg: t.card,
    overlay: 'rgba(0,0,0,0.50)',

    actionBg: t.input,
    actionBorder: t.border,
    messageTimeMe: t.primaryText,

    flameActive: '#F97316',
    flameInactive: t.muted,
    flameGlow: 'rgba(249,115,22,0.45)',

    avatarDefault: t.input,
    avatarPrimary: t.card,
    avatarPrimaryBorder: t.primary,
    star: '#F5B301',

    attachmentBg: t.input,
    attachmentGameBg: t.input,
    attachmentGameBorder: t.border,

    softCard: t.card,
    cancelBg: t.input,
    cancelText: t.muted,

    dangerSoft: t.card,
    warningBg: t.card,
    warningBorder: t.danger,
    warningText: t.danger,

    shadow: '#000',
    avatarShadow: t.shadow,

    activeGradient: [t.secondary, t.primary] as [string, string],
    disabledGradient: [t.border, t.border] as [string, string],
    whiteGradient: [t.card, t.card] as [string, string],
    avatarGradient: [t.secondary, t.accent] as [string, string],
    avatarGradientSmall: [t.secondary, t.accent] as [string, string],
  };
}