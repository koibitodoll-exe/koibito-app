import type { Theme } from '@/theme/ThemeContext';
import { getAppThemeTokens } from '@/theme/appThemeTokens';

export function getGroupThreadTheme(theme: Theme) {
  const t = getAppThemeTokens(theme);

  return {
    bg: t.bg,
    white: t.primaryText,

    pageGradient: [t.bg, t.card, t.input] as [string, string, string],
    softGradient: [t.secondary, t.accent] as [string, string],
    activeGradient: [t.secondary, t.primary] as [string, string],
    disabledGradient: [t.border, t.border] as [string, string],
    whiteGradient: [t.card, t.card] as [string, string],

    avatarGradient: [t.secondary, t.accent] as [string, string],
    avatarGradientSmall: [t.secondary, t.accent] as [string, string],

    headerBg: t.card,
    bottomBg: t.card,
    headerBorder: t.border,
    border: t.border,

    headingText: t.text,
    text: t.text,
    subtitleText: t.muted,
    bodyMuted: t.muted,
    dropdownMuted: t.muted,
    iconMuted: t.muted,
    modalClose: t.muted,
    placeholder: t.placeholder,
    timeText: t.muted,
    panelText: t.text,

    pinkText: t.secondary,
    danger: t.danger,
    online: '#37C86B',

    actionPillBg: t.input,
    actionPillBorder: t.border,
    mentionBg: t.input,
    mentionBorder: t.border,
    checkboxBorder: t.border,
    dangerSoft: t.card,
    secondaryButtonBg: t.input,
    secondaryButtonText: t.text,

    overlayLight: 'rgba(10, 5, 20, 0.28)',
    overlayCenter: 'rgba(10, 5, 20, 0.38)',

    shadow: '#000',
    avatarShadow: t.shadow,
  };
}