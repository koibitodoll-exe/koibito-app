import type { Theme } from '@/theme/ThemeContext';
import { getAppThemeTokens } from '@/theme/appThemeTokens';

export type GradientTuple = readonly [string, string, ...string[]];

export function getContactSupportTheme(theme: Theme) {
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

    helpBg: t.input,
    helpBorder: t.glassBorder,

    // gradients
    gradientMain: [t.primary, t.secondary] as GradientTuple,
    successGradient: ['#22c55e', '#16a34a'] as GradientTuple,

    soft: t.input,
  };
}