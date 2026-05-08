import type { Theme } from '@/theme/ThemeContext';
import { getAppThemeTokens } from '@/theme/appThemeTokens';

export function getSettingsTheme(theme: Theme) {
  const t = getAppThemeTokens(theme);

  return {
    // base
    bg: t.bg,
    card: t.card,
    text: t.text,
    muted: t.muted,
    border: t.border,

    // accents
    primary: t.primary,
    secondary: t.secondary,
    accent: t.accent,

    // soft layers
    soft: t.input,
    soft2: t.input,

    // states
    success: '#22c55e',
    danger: t.danger,
    gray: t.muted,

    // extra UI
    softButtonBg: t.input,
    softButtonText: t.primary,

    dangerButtonBg: t.card,
    dangerButtonText: t.danger,

    ghostButtonBg: t.input,

    optionActiveBg: t.input,
    optionActiveBorder: t.primary,
    optionActiveText: t.primary,

    progressTrack: t.border,
    progressFill: t.primary,

    modalBackdrop: 'rgba(24,24,27,0.35)',
    eyeButtonBg: t.input,

    headerGlow: [t.bg, t.card, t.input],
    heroGradient: [t.primary, t.secondary],
  };
}