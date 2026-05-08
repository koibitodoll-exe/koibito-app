import type { Theme } from '@/theme/ThemeContext';
import { getAppThemeTokens } from '@/theme/appThemeTokens';

export function getGroupsTheme(theme: Theme) {
  const t = getAppThemeTokens(theme);

  return {
    containerBg: t.bg,
    headerColor: t.primary,

    overlay: 'rgba(0,0,0,0.45)',
    cardBg: t.card,
    softBg: t.input,

    textPrimary: t.text,
    textSecondary: t.muted,

    border: t.border,
    placeholder: t.placeholder,

    primary: t.primary,
    selectedBg: t.input,

    iconMuted: t.muted,
  };
}