import type { Theme } from '@/theme/ThemeContext';
import { getAppThemeTokens } from '@/theme/appThemeTokens';

export function getMessagesTheme(theme: Theme) {
  const t = getAppThemeTokens(theme);

  return {
    containerBg: t.bg,
    headerColor: t.primary,
  };
}