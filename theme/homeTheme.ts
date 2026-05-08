import type { Theme } from '@/theme/ThemeContext';
import { getAppThemeTokens } from '../theme/appThemeTokens';

export type HomeFeatureTheme = {
  title: string;
  emoji: string;
  colors: [string, string, string];
};

export type HomeScreenTheme = {
  screenBackground: string;
  heroGlowBackground: string;
  heroGlowShadow: string;
  greetingBadgeBackground: string;
  greetingBadgeBorder: string;
  smallGreetingText: string;
  namePillGradient: [string, string, string];
  namePillShadow: string;
  nameText: string;
  dateText: string;
  mainCardBackground: string;
  mainCardBorder: string;
  mainCardShadow: string;
  cardTitleText: string;
  moodButtonBackground: string;
  moodButtonBorder: string;
  moodButtonShadow: string;
  moodButtonActiveBackground: string;
  moodButtonActiveBorder: string;
  moodLabelText: string;
  inputBackground: string;
  inputBorder: string;
  inputText: string;
  inputPlaceholderText: string;
  wordCountText: string;
  saveMoodButtonBackground: string;
  saveMoodButtonShadow: string;
  saveMoodButtonText: string;
  activityIndicator: string;
  featureCardBorder: string;
  featureCardShadow: string;
  featureShimmer: string;
  featureTitleText: string;
  features: HomeFeatureTheme[];
};

export function getHomeTheme(theme: Theme): HomeScreenTheme {
  const t = getAppThemeTokens(theme);
  const c = theme.colors;

  return {
    screenBackground: t.bg,

    heroGlowBackground: c.muted,
    heroGlowShadow: t.primary,

    greetingBadgeBackground: t.card,
    greetingBadgeBorder: t.glassBorder,
    smallGreetingText: t.primary,

    namePillGradient: t.gradientMain,
    namePillShadow: t.primary,
    nameText: t.primaryText,

    dateText: t.muted,

    mainCardBackground: t.card,
    mainCardBorder: t.glassBorder,
    mainCardShadow: t.shadow,

    cardTitleText: t.text,

    moodButtonBackground: c.muted,
    moodButtonBorder: t.glassBorder,
    moodButtonShadow: t.shadow,
    moodButtonActiveBackground: t.secondary,
    moodButtonActiveBorder: t.primary,
    moodLabelText: t.text,

    inputBackground: t.input,
    inputBorder: t.border,
    inputText: t.inputText,
    inputPlaceholderText: t.placeholder,

    wordCountText: t.muted,

    saveMoodButtonBackground: t.primary,
    saveMoodButtonShadow: t.shadow,
    saveMoodButtonText: t.primaryText,
    activityIndicator: t.primaryText,

    featureCardBorder: t.glassBorder,
    featureCardShadow: t.shadow,
    featureShimmer: t.shimmer,
    featureTitleText: t.text,

    features: [
      { title: 'My Koibito', emoji: '✨', colors: t.gradientMain },
      { title: 'My Profile', emoji: '✨', colors: t.gradientSoft },
      { title: 'Reminder', emoji: '✨', colors: [t.accent, t.secondary, t.primary] },
      { title: 'Diary', emoji: '✨', colors: [c.chart1, c.chart3, c.chart2] },
      { title: 'Games', emoji: '✨', colors: [c.chart2, c.chart4, c.chart3] },
      { title: 'Shop', emoji: '✨', colors: [c.chart5, t.secondary, t.primary] },
    ],
  };
}

export type HomeTheme = HomeScreenTheme;