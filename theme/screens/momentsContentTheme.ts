import type { Theme } from '@/theme/ThemeContext';
import { getAppThemeTokens } from '@/theme/appThemeTokens';

export function getMomentsContentTheme(theme: Theme) {
  const t = getAppThemeTokens(theme);

  return {
    primary: t.primary,
    accent: t.accent,
    white: t.primaryText,

    text: t.text,
    muted: t.muted,
    subtle: t.muted,
    placeholder: t.placeholder,

    border: t.border,
    danger: t.danger,

    softAccent: t.input,
    linkBg: t.input,
    postCard: t.card,
    inputBg: t.input,
    inputSoft: t.input,
    modalCard: t.card,
    overlay: 'rgba(0,0,0,0.45)',
    dashedBorder: t.border,
    photoPickerBg: t.input,
  };
}