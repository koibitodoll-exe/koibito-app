import type { Theme } from '@/theme/ThemeContext';
import { getAppThemeTokens } from '@/theme/appThemeTokens';

export function getUserChatThreadTheme(theme: Theme) {
  const t = getAppThemeTokens(theme);

  return {
    bg: t.bg,
    card: t.card,
    white: t.primaryText,

    headerBg: t.card,
    inputWrapBg: t.card,

    border: t.border,
    text: t.text,
    mutedAlt: t.muted,
    placeholder: t.placeholder,

    primary: t.primary,
    accentText: t.primary,

    avatarBg: t.input,
    sideButtonBg: t.input,

    messageTime: t.muted,
    messageTimeMe: t.primaryText,

    actionBg: t.input,
    actionBorder: t.border,
  };
}