import type { Theme } from '@/theme/ThemeContext';
import { getAppThemeTokens } from '@/theme/appThemeTokens';

type GradientTuple = readonly [string, string, ...string[]];

export function getForgotPasswordTheme(theme: Theme) {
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
    inputBg: t.input,

    glowOne: t.primary,
    glowTwo: t.secondary,
    glowThree: t.accent,

    softButton: t.input,

    gradientMain: [t.primary, t.secondary] as GradientTuple,
    gradientIcon: [t.primary, t.secondary, t.accent] as GradientTuple,
    gradientBg: [t.bg, t.card, t.input] as GradientTuple,
    successGradient: ['#4ADE80', '#16A34A'] as GradientTuple,
  };
}