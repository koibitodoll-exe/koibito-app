import type { Theme } from '@/theme/ThemeContext';

export function getAppThemeTokens(theme: Theme) {
  const c = theme.colors;

  return {
    // Core
    bg: c.backgroundSolid,
    text: c.foreground,
    muted: c.mutedForeground,

    // Cards
    card: c.card,
    cardText: c.cardForeground,
    border: c.border,
    glassBorder: c.borderGlass,

    // Inputs
    input: c.inputBackground,
    inputText: c.foreground,
    placeholder: c.mutedForeground,

    // Buttons
    primary: c.primary,
    primaryText: c.primaryForeground,
    secondary: c.secondary,
    secondaryText: c.secondaryForeground,

    // Accent
    accent: c.accent,
    accentText: c.accentForeground,

    // Danger
    danger: c.destructive,
    dangerText: c.destructiveForeground,

    // Effects
    shadow: c.primary,
    shimmer: c.glassBorderHighlight,

    // Gradients (RN safe)
    gradientMain: [c.primary, c.secondary, c.accent] as [string, string, string],
    gradientSoft: [c.secondary, c.accent, c.primary] as [string, string, string],
  };
}