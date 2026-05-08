import type { Theme } from '@/theme/ThemeContext';
import { getAppThemeTokens } from '@/theme/appThemeTokens';

export function getKoibitoProfileTheme(theme: Theme) {
  const t = getAppThemeTokens(theme);

  return {
    bg: t.bg,

    primary: t.primary,
    secondary: t.secondary,
    accent: t.accent,
    white: t.primaryText,

    text: t.text,
    muted: t.muted,

    card: t.card,
    border: t.border,

    headerBg: t.card,
    iconButtonBg: t.input,

    avatarBorder: t.primary,
    avatarBg: t.input,

    statPrimaryBg: t.input,
    statSecondaryBg: t.input,

    batteryBorder: t.border,

    star: '#F59E0B',

    badgeOrb: t.primary,
    badgeBorder: t.secondary,

    success: '#22C55E',
    warning: '#F59E0B',
    danger: t.danger,

    successText: '#16A34A',
    warningText: '#B45309',
    dangerText: '#DC2626',

    shadow: t.shadow,

    statusColors: {
      online: '#22C55E',
      sleeping: t.accent,
      charging: '#F59E0B',
      offline: t.muted,
    },
  };
}