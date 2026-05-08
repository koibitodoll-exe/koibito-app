import type { Theme } from '@/theme/ThemeContext';
import { getAppThemeTokens } from '@/theme/appThemeTokens';

export function getProfileContentTheme(theme: Theme) {
  const t = getAppThemeTokens(theme);

  return {
    pageBg: t.bg,

    white: t.primaryText,
    black: '#000000',
    primary: t.primary,
    modalPrimary: t.primary,
    header: t.secondary,
    avatarEdit: t.accent,

    grayText: t.muted,
    darkText: t.text,
    disabled: t.muted,

    cardBorder: t.border,
    privateBg: t.input,
    privateBorder: t.border,
    miniButtonBg: t.input,
    closeBg: t.input,

    headerGlow: t.glassBorder,
    whiteBorder: t.glassBorder,
    whiteTextSoft: t.primaryText,
    whiteTextStrong: t.primaryText,
    previewGlow: t.glassBorder,
    shareAvatarBorder: t.glassBorder,
    shareIdBg: t.glassBorder,

    modalBackdrop: 'rgba(0,0,0,0.50)',

    blue: t.accent,
    pink: t.secondary,

    socialPinkBg: t.input,
    socialPinkBorder: t.border,
    socialBlueBg: t.input,
    socialBlueBorder: t.border,
    socialBlue2Border: t.border,
    socialGreenBg: t.input,
    socialGreenBorder: t.border,

    socialPinkIcon: t.secondary,
    socialBlueIcon: t.accent,
    socialBlue2Icon: t.accent,
    socialGreenIcon: '#16A34A',

    copyBorder: t.border,
    copyBg: t.card,
  };
}