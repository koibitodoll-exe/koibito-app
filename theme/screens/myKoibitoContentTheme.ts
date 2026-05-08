import type { Theme } from '@/theme/ThemeContext';
import { getAppThemeTokens } from '@/theme/appThemeTokens';

export function getMyKoibitoContentTheme(theme: Theme) {
  const t = getAppThemeTokens(theme);

  return {
    bg: t.bg,
    headerBg: t.card,

    white: t.primaryText,
    text: t.text,
    desc: t.muted,
    muted: t.muted,
    border: t.border,

    primary: t.primary,
    primarySoft: t.input,
    buttonPrimary: t.primary,

    cardSoft: t.card,
    avatarBorder: t.primary,

    batteryBorder: t.border,

    success: '#22C55E',
    successText: '#16A34A',
    info: '#3B82F6',
    infoText: '#2563EB',
    warning: '#EAB308',
    warningText: '#CA8A04',
    disabled: t.muted,
    offlineText: t.muted,
    danger: t.danger,
    dangerText: '#DC2626',

    overlay: 'rgba(0,0,0,0.45)',
  };
}