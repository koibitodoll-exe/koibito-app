import AsyncStorage from '@react-native-async-storage/async-storage';
import React, { createContext, ReactNode, useContext, useEffect, useMemo, useState } from 'react';

export type WebThemeName =
  | 'plush'
  | 'default'
  | 'liquid-gradient'
  | 'dark-mode'
  | 'ocean-breeze'
  | 'sunset-glow'
  | 'forest-dream'
  | 'rose-gold'
  | 'midnight-purple'
  | 'cotton-candy';

export interface ThemeTokens {
  // Background tokens
  bgBase: string;
  bgSurface: string;
  bgElevated: string;
  bgOverlay: string;
  bgInput: string;
  bgHover: string;
  bgActive: string;

  // Text tokens
  textPrimary: string;
  textSecondary: string;
  textTertiary: string;
  textInverse: string;
  textLink: string;

  // Brand tokens
  brandPrimary: string;
  brandSecondary: string;
  brandTertiary: string;
  brandAccent1: string;
  brandAccent2: string;
  brandAccent3: string;
  brandAccent4: string;
  brandAccent5: string;

  // Border tokens
  borderSubtle: string;
  borderDefault: string;
  borderStrong: string;
  borderFocus: string;

  // Shadow tokens
  shadowSm: string;
  shadowMd: string;
  shadowLg: string;
  shadowXl: string;
  shadowColored: string;

  // Effect tokens
  blurSm: string;
  blurMd: string;
  blurLg: string;
  blurXl: string;

  // Gradient tokens
  gradientBg: string;
  gradientPrimary: string;
  gradientSecondary: string;
  gradientAccent: string;
}


/**
 * React Native Theme Tokens
 * Complete design system for React Native screens
 * All colors, gradients, shadows, glows, and effects
 */
export interface ReactNativeThemeTokens {
  // === BACKGROUNDS ===
  backgrounds: {
    base: string;
    surface: string;
    elevated: string;
    overlay: string;
    input: string;
    hover: string;
    active: string;
  };

  // === TEXT COLORS ===
  text: {
    primary: string;
    secondary: string;
    tertiary: string;
    inverse: string;
    link: string;
    error: string;
    warning: string;
    success: string;
    info: string;
  };

  // === BRAND COLORS ===
  brand: {
    primary: string;
    secondary: string;
    tertiary: string;
    accent1: string;
    accent2: string;
    accent3: string;
    accent4: string;
    accent5: string;
  };

  // === SEMANTIC COLORS ===
  semantic: {
    // Status colors
    success: string;
    successLight: string;
    successDark: string;
    warning: string;
    warningLight: string;
    warningDark: string;
    error: string;
    errorLight: string;
    errorDark: string;
    info: string;
    infoLight: string;
    infoDark: string;
    // Special states
    online: string;
    offline: string;
    away: string;
    busy: string;
  };

  // === UI ELEMENT COLORS ===
  ui: {
    // Borders
    borderSubtle: string;
    borderDefault: string;
    borderStrong: string;
    borderFocus: string;
    borderError: string;
    borderWarning: string;
    borderSuccess: string;
    borderInfo: string;
    // Dividers
    divider: string;
    dividerStrong: string;
  };

  // === THEME-AWARE COLOR PALETTE ===
  // All colors derived from theme tokens (NOT hardcoded Tailwind)
  palette: {
    // Primary shades
    primary: string;
    primaryLight: string;
    primaryDark: string;
    // Secondary shades
    secondary: string;
    secondaryLight: string;
    secondaryDark: string;
    // Accent shades
    accent1: string;
    accent1Light: string;
    accent2: string;
    accent2Light: string;
    accent3: string;
    accent3Light: string;
    accent4: string;
    accent4Light: string;
    accent5: string;
    accent5Light: string;
    // Base colors
    base: string;
    surface: string;
    // Text colors
    text: string;
    textMuted: string;
    textSubtle: string;
    textInverse: string;
  };

  // === GRADIENTS (theme-aware) ===
  gradients: {
    // Theme gradients from ThemeTokens
    background: string[];
    primary: string[];
    secondary: string[];
    accent: string[];
    // Status gradients (theme-aware)
    success: string[];
    warning: string[];
    error: string[];
    info: string[];
    // Utility gradients from brand colors
    primaryToSecondary: string[];
    secondaryToTertiary: string[];
    accent1ToAccent2: string[];
    accent3ToAccent4: string[];
    // Light gradients for subtle backgrounds
    primaryLight: string[];
    secondaryLight: string[];
    // Transparent overlay gradients
    primaryOverlay: string[];
    secondaryOverlay: string[];
  };

  // === SHADOWS ===
  shadows: {
    sm: {
      shadowColor: string;
      shadowOffset: { width: number; height: number };
      shadowOpacity: number;
      shadowRadius: number;
      elevation: number;
    };
    md: {
      shadowColor: string;
      shadowOffset: { width: number; height: number };
      shadowOpacity: number;
      shadowRadius: number;
      elevation: number;
    };
    lg: {
      shadowColor: string;
      shadowOffset: { width: number; height: number };
      shadowOpacity: number;
      shadowRadius: number;
      elevation: number;
    };
    xl: {
      shadowColor: string;
      shadowOffset: { width: number; height: number };
      shadowOpacity: number;
      shadowRadius: number;
      elevation: number;
    };
    colored: {
      shadowColor: string;
      shadowOffset: { width: number; height: number };
      shadowOpacity: number;
      shadowRadius: number;
      elevation: number;
    };
  };

  // === COLORED GLOWS / DROP SHADOWS (theme-aware) ===
  glows: {
    // Flame/fire effects (using theme's warm accent)
    flameSubtle: {
      shadowColor: string;
      shadowOffset: { width: number; height: number };
      shadowOpacity: number;
      shadowRadius: number;
    };
    flameBase: {
      shadowColor: string;
      shadowOffset: { width: number; height: number };
      shadowOpacity: number;
      shadowRadius: number;
    };
    flameMedium: {
      shadowColor: string;
      shadowOffset: { width: number; height: number };
      shadowOpacity: number;
      shadowRadius: number;
    };
    flameEnhanced: {
      shadowColor: string;
      shadowOffset: { width: number; height: number };
      shadowOpacity: number;
      shadowRadius: number;
    };
    // Heart/love effects (using theme's primary)
    heartBase: {
      shadowColor: string;
      shadowOffset: { width: number; height: number };
      shadowOpacity: number;
      shadowRadius: number;
    };
    heartEnhanced: {
      shadowColor: string;
      shadowOffset: { width: number; height: number };
      shadowOpacity: number;
      shadowRadius: number;
    };
    // Colored shadows using brand colors (theme-aware)
    primary: {
      shadowColor: string;
      shadowOffset: { width: number; height: number };
      shadowOpacity: number;
      shadowRadius: number;
    };
    secondary: {
      shadowColor: string;
      shadowOffset: { width: number; height: number };
      shadowOpacity: number;
      shadowRadius: number;
    };
    accent1: {
      shadowColor: string;
      shadowOffset: { width: number; height: number };
      shadowOpacity: number;
      shadowRadius: number;
    };
    accent2: {
      shadowColor: string;
      shadowOffset: { width: number; height: number };
      shadowOpacity: number;
      shadowRadius: number;
    };
    accent3: {
      shadowColor: string;
      shadowOffset: { width: number; height: number };
      shadowOpacity: number;
      shadowRadius: number;
    };
    accent4: {
      shadowColor: string;
      shadowOffset: { width: number; height: number };
      shadowOpacity: number;
      shadowRadius: number;
    };
    accent5: {
      shadowColor: string;
      shadowOffset: { width: number; height: number };
      shadowOpacity: number;
      shadowRadius: number;
    };
  };

  // === BORDER RADIUS ===
  radius: {
    sm: number;
    md: number;
    lg: number;
    xl: number;
    '2xl': number;
    '3xl': number;
    full: number;
  };

  // === SPACING ===
  spacing: {
    xs: number;
    sm: number;
    md: number;
    lg: number;
    xl: number;
    '2xl': number;
    '3xl': number;
    '4xl': number;
  };

  // === OPACITY ===
  opacity: {
    disabled: number;
    hover: number;
    active: number;
    overlay: number;
  };

  // === BLUR (for React Native blur views) ===
  blur: {
    sm: number;
    md: number;
    lg: number;
    xl: number;
  };
}


export interface WebTheme {
  name: WebThemeName;
  displayName: string;
  isPremium: boolean;
  price?: number;
  tokens: ThemeTokens;
  preview: {
    gradient: string;
    icon: string;
  };
}


export type ThemeName = WebThemeName | 'liquid-glass';
export type GradientTuple = readonly [string, string, ...string[]];

export type GradientConfig = {
  colors: string[];
  start?: { x: number; y: number };
  end?: { x: number; y: number };
  locations?: number[];
};

export interface ThemeColors {
  // Legacy/current RN screen tokens
  background: string;
  backgroundSolid: string;
  foreground: string;
  card: string;
  cardForeground: string;
  popover: string;
  popoverForeground: string;
  primary: string;
  primaryForeground: string;
  secondary: string;
  secondaryForeground: string;
  muted: string;
  mutedForeground: string;
  accent: string;
  accentForeground: string;
  destructive: string;
  destructiveForeground: string;
  border: string;
  borderGlass: string;
  input: string;
  inputBackground: string;
  switchBackground: string;
  ring: string;

  // Screen aliases used by already-migrated files
  screenBg: string;
  screenBackground: string;
  softBg: string;
  softPurple: string;
  selectedBg: string;
  primaryRing: string;
  online: string;
  success: string;
  star: string;
  danger: string;
  dangerSoft: string;
  menuOverlay: string;
  overlay: string;
  secondaryButtonText: string;
  white: string;
  placeholder: string;
  iconMuted: string;
  accentText: string;

  // Home/special aliases from previous themed screens
  heroGlowBackground: string;
  heroGlowShadow: string;
  greetingBadgeBackground: string;
  greetingBadgeBorder: string;
  smallGreetingText: string;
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
  inputText: string;
  inputBorder: string;
  wordCountText: string;
  saveMoodButtonBackground: string;
  saveMoodButtonShadow: string;
  saveMoodButtonText: string;
  featureCardBorder: string;
  featureCardShadow: string;
  featureShimmer: string;
  featureTitleText: string;
  glowOne: string;
  glowTwo: string;
  glowThree: string;

  shadowColor: string;
  shadowOpacity: number;
  shadowRadius: number;
  shadowOffset: { width: number; height: number };
  elevation: number;
}

export interface Theme extends Omit<WebTheme, 'name'> {
  name: ThemeName;
  tokens: ThemeTokens;
  colors: ThemeColors;
  gradients: {
    bg: GradientConfig;
    primary: GradientConfig;
    secondary: GradientConfig;
    accent: GradientConfig;
  };
}

function extractColors(value: string): string[] {
  return value.match(/#[0-9A-Fa-f]{3,8}/g) || [];
}

function getFirstColor(value: string, fallback: string): string {
  return extractColors(value)[0] || fallback;
}

function parseGradient(value: string): GradientConfig {
  const colors = extractColors(value);
  return {
    colors: colors.length >= 2 ? colors : [getFirstColor(value, '#ffffff'), getFirstColor(value, '#ffffff')],
    start: { x: 0, y: 0 },
    end: { x: 1, y: 1 },
  };
}

function shadowFromCss(value: string, fallbackColor: string) {
  const rgba = value.match(/rgba?\([^)]+\)/)?.[0] || fallbackColor;
  const nums = value.match(/-?\d+(?:\.\d+)?px/g)?.map((v) => Number(v.replace('px', ''))) || [];
  const y = nums[1] ?? 8;
  const radius = nums[2] ?? 16;
  return {
    shadowColor: rgba,
    shadowOpacity: rgba.includes('rgba') ? 1 : 0.15,
    shadowRadius: Math.max(4, radius),
    shadowOffset: { width: 0, height: Math.max(2, y) },
    elevation: Math.max(3, Math.min(10, Math.round(radius / 2))),
  };
}

function tokensToColors(tokens: ThemeTokens): ThemeColors {
  const shadow = shadowFromCss(tokens.shadowMd, tokens.brandPrimary);
  const bgSolid = getFirstColor(tokens.gradientBg, tokens.bgBase);
  const primarySoft = tokens.bgHover || 'rgba(139,92,246,0.12)';
  const danger = '#ef4444';

  return {
    background: bgSolid,
    backgroundSolid: tokens.bgBase || bgSolid,
    foreground: tokens.textPrimary,
    card: tokens.bgElevated,
    cardForeground: tokens.textPrimary,
    popover: tokens.bgOverlay,
    popoverForeground: tokens.textPrimary,
    primary: tokens.brandPrimary,
    primaryForeground: tokens.textInverse,
    secondary: tokens.brandSecondary,
    secondaryForeground: tokens.textPrimary,
    muted: tokens.bgSurface,
    mutedForeground: tokens.textSecondary,
    accent: tokens.brandAccent1,
    accentForeground: tokens.textPrimary,
    destructive: danger,
    destructiveForeground: '#ffffff',
    border: tokens.borderDefault,
    borderGlass: tokens.borderSubtle,
    input: tokens.bgInput,
    inputBackground: tokens.bgInput,
    switchBackground: tokens.bgActive,
    ring: tokens.borderFocus,

    screenBg: tokens.bgBase,
    screenBackground: tokens.bgBase,
    softBg: primarySoft,
    softPurple: primarySoft,
    selectedBg: tokens.bgActive,
    primaryRing: tokens.borderFocus,
    online: '#22c55e',
    success: '#22c55e',
    star: '#F5B301',
    danger,
    dangerSoft: 'rgba(239,68,68,0.15)',
    menuOverlay: 'rgba(0,0,0,0.45)',
    overlay: 'rgba(0,0,0,0.45)',
    secondaryButtonText: tokens.textPrimary,
    white: '#ffffff',
    placeholder: tokens.textTertiary,
    iconMuted: tokens.textSecondary,
    accentText: tokens.brandPrimary,

    heroGlowBackground: tokens.bgActive,
    heroGlowShadow: tokens.brandPrimary,
    greetingBadgeBackground: tokens.bgElevated,
    greetingBadgeBorder: tokens.borderSubtle,
    smallGreetingText: tokens.textSecondary,
    namePillShadow: tokens.brandPrimary,
    nameText: tokens.textInverse,
    dateText: tokens.textSecondary,
    mainCardBackground: tokens.bgElevated,
    mainCardBorder: tokens.borderDefault,
    mainCardShadow: tokens.brandPrimary,
    cardTitleText: tokens.textPrimary,
    moodButtonBackground: tokens.bgElevated,
    moodButtonBorder: tokens.borderSubtle,
    moodButtonShadow: tokens.brandPrimary,
    moodButtonActiveBackground: tokens.bgActive,
    moodButtonActiveBorder: tokens.borderFocus,
    moodLabelText: tokens.textPrimary,
    inputText: tokens.textPrimary,
    inputBorder: tokens.borderDefault,
    wordCountText: tokens.textSecondary,
    saveMoodButtonBackground: tokens.brandPrimary,
    saveMoodButtonShadow: tokens.brandPrimary,
    saveMoodButtonText: tokens.textInverse,
    featureCardBorder: tokens.borderSubtle,
    featureCardShadow: tokens.brandPrimary,
    featureShimmer: 'rgba(255,255,255,0.35)',
    featureTitleText: tokens.textInverse,
    glowOne: tokens.bgActive,
    glowTwo: tokens.bgHover,
    glowThree: tokens.bgSurface,

    ...shadow,
  };
}

function buildTheme(theme: WebTheme): Theme {
  return {
    ...theme,
    name: theme.name,
    colors: tokensToColors(theme.tokens),
    gradients: {
      bg: parseGradient(theme.tokens.gradientBg),
      primary: parseGradient(theme.tokens.gradientPrimary),
      secondary: parseGradient(theme.tokens.gradientSecondary),
      accent: parseGradient(theme.tokens.gradientAccent),
    },
  };
}

const webThemes: Record<WebThemeName, WebTheme> = {
  'plush': {
    name: 'plush',
    displayName: 'Plush',
    isPremium: false,
    preview: {
      gradient: 'linear-gradient(135deg, #FFB8C6 0%, #FFF3DB 50%, #E3D5F7 100%)',
      icon: '🧸',
    },
    tokens: {
      // Backgrounds
      bgBase: '#FFFBF5',
      bgSurface: '#FFE8ED',
      bgElevated: '#FFFFFF',
      bgOverlay: 'rgba(255, 232, 237, 0.95)',
      bgInput: '#FFFFFF',
      bgHover: 'rgba(255, 184, 198, 0.1)',
      bgActive: 'rgba(255, 184, 198, 0.2)',

      // Text
      textPrimary: '#6B5B6E',
      textSecondary: '#A89AAD',
      textTertiary: '#C9BCC',
      textInverse: '#FFFFFF',
      textLink: '#FFB8C6',

      // Brand
      brandPrimary: '#FFB8C6',
      brandSecondary: '#FFF3DB',
      brandTertiary: '#FFD4E0',
      brandAccent1: '#D4F4DD',
      brandAccent2: '#C7E5FF',
      brandAccent3: '#B8F0D6',
      brandAccent4: '#B8E0FF',
      brandAccent5: '#A0D8FF',

      // Borders
      borderSubtle: 'rgba(255, 184, 198, 0.15)',
      borderDefault: '#FFB8C6',
      borderStrong: '#FF9BAE',
      borderFocus: '#FFB8C6',

      // Shadows
      shadowSm: '0 3px 0 rgba(0, 0, 0, 0.04), 0 4px 8px rgba(0, 0, 0, 0.06)',
      shadowMd: '0 4px 0 rgba(0, 0, 0, 0.05), 0 6px 12px rgba(0, 0, 0, 0.08)',
      shadowLg: '0 5px 0 rgba(0, 0, 0, 0.06), 0 8px 16px rgba(0, 0, 0, 0.1)',
      shadowXl: '0 6px 0 rgba(0, 0, 0, 0.08), 0 10px 20px rgba(0, 0, 0, 0.12)',
      shadowColored: '0 4px 16px rgba(255, 184, 198, 0.3)',

      // Effects
      blurSm: '8px',
      blurMd: '12px',
      blurLg: '20px',
      blurXl: '24px',

      // Gradients
      gradientBg: 'linear-gradient(135deg, #FFFBF5 0%, #FFF8F0 100%)',
      gradientPrimary: 'linear-gradient(135deg, #FFB8C6 0%, #FFD4E0 100%)',
      gradientSecondary: 'linear-gradient(135deg, #FFF3DB 0%, #FFE8C5 100%)',
      gradientAccent: 'linear-gradient(135deg, #D4F4DD 0%, #B8F0D6 100%)',
    },
  },
  'default': {
    name: 'default',
    displayName: 'Default',
    isPremium: false,
    preview: {
      gradient: 'linear-gradient(135deg, #d4a5e8 0%, #ffc9e3 50%, #c4f0e8 100%)',
      icon: '✨',
    },
    tokens: {
      // Backgrounds
      bgBase: '#faf5ff',
      bgSurface: 'rgba(255, 255, 255, 0.65)',
      bgElevated: 'rgba(255, 255, 255, 0.85)',
      bgOverlay: 'rgba(255, 255, 255, 0.75)',
      bgInput: 'rgba(252, 248, 254, 0.7)',
      bgHover: 'rgba(212, 165, 232, 0.1)',
      bgActive: 'rgba(212, 165, 232, 0.2)',

      // Text
      textPrimary: '#4a3f5c',
      textSecondary: '#9b8aad',
      textTertiary: '#c4b5d2',
      textInverse: '#ffffff',
      textLink: '#d4a5e8',

      // Brand
      brandPrimary: '#c891d8',
      brandSecondary: '#F5B7D3',
      brandTertiary: '#F299C1',
      brandAccent1: '#A7E9D7',
      brandAccent2: '#9FC5E8',
      brandAccent3: '#7FD9C0',
      brandAccent4: '#89CFF0',
      brandAccent5: '#6BC5E8',

      // Borders
      borderSubtle: 'rgba(200, 145, 216, 0.1)',
      borderDefault: 'rgba(200, 145, 216, 0.2)',
      borderStrong: 'rgba(200, 145, 216, 0.4)',
      borderFocus: '#d4a5e8',

      // Shadows
      shadowSm: '0 2px 8px rgba(200, 145, 216, 0.08)',
      shadowMd: '0 4px 16px rgba(200, 145, 216, 0.12)',
      shadowLg: '0 8px 32px rgba(200, 145, 216, 0.15)',
      shadowXl: '0 12px 48px rgba(200, 145, 216, 0.2)',
      shadowColored: '0 4px 24px rgba(200, 145, 216, 0.25)',

      // Effects
      blurSm: '8px',
      blurMd: '16px',
      blurLg: '20px',
      blurXl: '24px',

      // Gradients
      gradientBg: 'linear-gradient(135deg, #f8f0ff 0%, #fff5fa 50%, #f0f9ff 100%)',
      gradientPrimary: 'linear-gradient(135deg, #c891d8 0%, #d4a5e8 100%)',
      gradientSecondary: 'linear-gradient(135deg, #F5B7D3 0%, #ffc9e3 100%)',
      gradientAccent: 'linear-gradient(135deg, #A7E9D7 0%, #c4f0e8 100%)',
    },
  },
  'dark-mode': {
    name: 'dark-mode',
    displayName: 'Dark Mode',
    isPremium: false,
    preview: {
      gradient: 'linear-gradient(135deg, #2d2438 0%, #382d45 50%, #2a3342 100%)',
      icon: '🌙',
    },
    tokens: {
      // Backgrounds
      bgBase: '#2d2438',
      bgSurface: 'rgba(58, 47, 74, 0.75)',
      bgElevated: 'rgba(58, 47, 74, 0.9)',
      bgOverlay: 'rgba(58, 47, 74, 0.85)',
      bgInput: 'rgba(74, 63, 92, 0.5)',
      bgHover: 'rgba(212, 165, 232, 0.15)',
      bgActive: 'rgba(212, 165, 232, 0.25)',

      // Text
      textPrimary: '#f5f0f9',
      textSecondary: '#9b8aad',
      textTertiary: '#6b5d7a',
      textInverse: '#2d2438',
      textLink: '#d4a5e8',

      // Brand
      brandPrimary: '#b08fd1',
      brandSecondary: '#d4a5e8',
      brandTertiary: '#c891d8',
      brandAccent1: '#7eb9a8',
      brandAccent2: '#7a9fcf',
      brandAccent3: '#6ab3a8',
      brandAccent4: '#6aa8d8',
      brandAccent5: '#5c9fd8',

      // Borders
      borderSubtle: 'rgba(200, 145, 216, 0.1)',
      borderDefault: 'rgba(200, 145, 216, 0.25)',
      borderStrong: 'rgba(200, 145, 216, 0.4)',
      borderFocus: '#d4a5e8',

      // Shadows
      shadowSm: '0 2px 8px rgba(0, 0, 0, 0.2)',
      shadowMd: '0 4px 16px rgba(0, 0, 0, 0.25)',
      shadowLg: '0 8px 32px rgba(0, 0, 0, 0.3)',
      shadowXl: '0 12px 48px rgba(0, 0, 0, 0.4)',
      shadowColored: '0 4px 24px rgba(212, 165, 232, 0.2)',

      // Effects
      blurSm: '8px',
      blurMd: '12px',
      blurLg: '16px',
      blurXl: '20px',

      // Gradients
      gradientBg: 'linear-gradient(135deg, #2d2438 0%, #382d45 50%, #2a3342 100%)',
      gradientPrimary: 'linear-gradient(135deg, #b08fd1 0%, #d4a5e8 100%)',
      gradientSecondary: 'linear-gradient(135deg, #d4a5e8 0%, #c891d8 100%)',
      gradientAccent: 'linear-gradient(135deg, #7eb9a8 0%, #6ab3a8 100%)',
    },
  },
  'ocean-breeze': {
    name: 'ocean-breeze',
    displayName: 'Ocean Breeze',
    isPremium: true,
    price: 500,
    preview: {
      gradient: 'linear-gradient(135deg, #4facfe 0%, #00f2fe 50%, #43e97b 100%)',
      icon: '🌊',
    },
    tokens: {
      // Backgrounds
      bgBase: '#e8f9fd',
      bgSurface: 'rgba(255, 255, 255, 0.7)',
      bgElevated: 'rgba(255, 255, 255, 0.85)',
      bgOverlay: 'rgba(255, 255, 255, 0.8)',
      bgInput: 'rgba(240, 253, 255, 0.8)',
      bgHover: 'rgba(79, 172, 254, 0.1)',
      bgActive: 'rgba(79, 172, 254, 0.2)',

      // Text
      textPrimary: '#1e3a5f',
      textSecondary: '#5c8eb8',
      textTertiary: '#8fb3d4',
      textInverse: '#ffffff',
      textLink: '#4facfe',

      // Brand
      brandPrimary: '#4facfe',
      brandSecondary: '#00f2fe',
      brandTertiary: '#43e97b',
      brandAccent1: '#66d9ef',
      brandAccent2: '#38d9a9',
      brandAccent3: '#5dd9b8',
      brandAccent4: '#4fc3f7',
      brandAccent5: '#29b6f6',

      // Borders
      borderSubtle: 'rgba(79, 172, 254, 0.1)',
      borderDefault: 'rgba(79, 172, 254, 0.2)',
      borderStrong: 'rgba(79, 172, 254, 0.4)',
      borderFocus: '#4facfe',

      // Shadows
      shadowSm: '0 2px 8px rgba(79, 172, 254, 0.08)',
      shadowMd: '0 4px 16px rgba(79, 172, 254, 0.12)',
      shadowLg: '0 8px 32px rgba(79, 172, 254, 0.15)',
      shadowXl: '0 12px 48px rgba(79, 172, 254, 0.2)',
      shadowColored: '0 4px 24px rgba(79, 172, 254, 0.25)',

      // Effects
      blurSm: '8px',
      blurMd: '16px',
      blurLg: '20px',
      blurXl: '24px',

      // Gradients
      gradientBg: 'linear-gradient(135deg, #e0f7ff 0%, #f0fdff 50%, #e6fffb 100%)',
      gradientPrimary: 'linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)',
      gradientSecondary: 'linear-gradient(135deg, #00f2fe 0%, #43e97b 100%)',
      gradientAccent: 'linear-gradient(135deg, #66d9ef 0%, #38d9a9 100%)',
    },
  },
  'sunset-glow': {
    name: 'sunset-glow',
    displayName: 'Sunset Glow',
    isPremium: true,
    price: 500,
    preview: {
      gradient: 'linear-gradient(135deg, #ff6b6b 0%, #feca57 50%, #ff9ff3 100%)',
      icon: '🌅',
    },
    tokens: {
      // Backgrounds
      bgBase: '#fff8f0',
      bgSurface: 'rgba(255, 255, 255, 0.7)',
      bgElevated: 'rgba(255, 255, 255, 0.85)',
      bgOverlay: 'rgba(255, 255, 255, 0.8)',
      bgInput: 'rgba(255, 251, 234, 0.8)',
      bgHover: 'rgba(255, 107, 107, 0.1)',
      bgActive: 'rgba(255, 107, 107, 0.2)',

      // Text
      textPrimary: '#5c3317',
      textSecondary: '#b8856a',
      textTertiary: '#d4a88f',
      textInverse: '#ffffff',
      textLink: '#ff6b6b',

      // Brand
      brandPrimary: '#ff6b6b',
      brandSecondary: '#feca57',
      brandTertiary: '#ff9ff3',
      brandAccent1: '#ffd93d',
      brandAccent2: '#ff8787',
      brandAccent3: '#ffd166',
      brandAccent4: '#ffb4a2',
      brandAccent5: '#ff85a1',

      // Borders
      borderSubtle: 'rgba(255, 107, 107, 0.1)',
      borderDefault: 'rgba(255, 107, 107, 0.2)',
      borderStrong: 'rgba(255, 107, 107, 0.4)',
      borderFocus: '#ff6b6b',

      // Shadows
      shadowSm: '0 2px 8px rgba(255, 107, 107, 0.08)',
      shadowMd: '0 4px 16px rgba(255, 107, 107, 0.12)',
      shadowLg: '0 8px 32px rgba(255, 107, 107, 0.15)',
      shadowXl: '0 12px 48px rgba(255, 107, 107, 0.2)',
      shadowColored: '0 4px 24px rgba(255, 107, 107, 0.25)',

      // Effects
      blurSm: '8px',
      blurMd: '16px',
      blurLg: '20px',
      blurXl: '24px',

      // Gradients
      gradientBg: 'linear-gradient(135deg, #fff5f5 0%, #fffbea 50%, #fff0f9 100%)',
      gradientPrimary: 'linear-gradient(135deg, #ff6b6b 0%, #feca57 100%)',
      gradientSecondary: 'linear-gradient(135deg, #feca57 0%, #ff9ff3 100%)',
      gradientAccent: 'linear-gradient(135deg, #ffd93d 0%, #ff8787 100%)',
    },
  },
  'forest-dream': {
    name: 'forest-dream',
    displayName: 'Forest Dream',
    isPremium: true,
    price: 500,
    preview: {
      gradient: 'linear-gradient(135deg, #38ef7d 0%, #11998e 50%, #a8e6cf 100%)',
      icon: '🌲',
    },
    tokens: {
      // Backgrounds
      bgBase: '#f0fdf4',
      bgSurface: 'rgba(255, 255, 255, 0.7)',
      bgElevated: 'rgba(255, 255, 255, 0.85)',
      bgOverlay: 'rgba(255, 255, 255, 0.8)',
      bgInput: 'rgba(240, 253, 244, 0.8)',
      bgHover: 'rgba(56, 239, 125, 0.1)',
      bgActive: 'rgba(56, 239, 125, 0.2)',

      // Text
      textPrimary: '#1e4620',
      textSecondary: '#5a9367',
      textTertiary: '#8fb89a',
      textInverse: '#ffffff',
      textLink: '#38ef7d',

      // Brand
      brandPrimary: '#38ef7d',
      brandSecondary: '#11998e',
      brandTertiary: '#a8e6cf',
      brandAccent1: '#86efac',
      brandAccent2: '#6ee7b7',
      brandAccent3: '#5cdaae',
      brandAccent4: '#4ade80',
      brandAccent5: '#34d399',

      // Borders
      borderSubtle: 'rgba(56, 239, 125, 0.1)',
      borderDefault: 'rgba(56, 239, 125, 0.2)',
      borderStrong: 'rgba(56, 239, 125, 0.4)',
      borderFocus: '#38ef7d',

      // Shadows
      shadowSm: '0 2px 8px rgba(56, 239, 125, 0.08)',
      shadowMd: '0 4px 16px rgba(56, 239, 125, 0.12)',
      shadowLg: '0 8px 32px rgba(56, 239, 125, 0.15)',
      shadowXl: '0 12px 48px rgba(56, 239, 125, 0.2)',
      shadowColored: '0 4px 24px rgba(56, 239, 125, 0.25)',

      // Effects
      blurSm: '8px',
      blurMd: '16px',
      blurLg: '20px',
      blurXl: '24px',

      // Gradients
      gradientBg: 'linear-gradient(135deg, #f0fff4 0%, #f0fdf4 50%, #ecfdf5 100%)',
      gradientPrimary: 'linear-gradient(135deg, #38ef7d 0%, #11998e 100%)',
      gradientSecondary: 'linear-gradient(135deg, #11998e 0%, #a8e6cf 100%)',
      gradientAccent: 'linear-gradient(135deg, #86efac 0%, #6ee7b7 100%)',
    },
  },
  'rose-gold': {
    name: 'rose-gold',
    displayName: 'Rose Gold',
    isPremium: true,
    price: 500,
    preview: {
      gradient: 'linear-gradient(135deg, #f093fb 0%, #f5576c 50%, #ffd89b 100%)',
      icon: '🌹',
    },
    tokens: {
      // Backgrounds
      bgBase: '#fff5f5',
      bgSurface: 'rgba(255, 255, 255, 0.7)',
      bgElevated: 'rgba(255, 255, 255, 0.85)',
      bgOverlay: 'rgba(255, 255, 255, 0.8)',
      bgInput: 'rgba(255, 240, 243, 0.8)',
      bgHover: 'rgba(240, 147, 251, 0.1)',
      bgActive: 'rgba(240, 147, 251, 0.2)',

      // Text
      textPrimary: '#5c2e2e',
      textSecondary: '#b87c8c',
      textTertiary: '#d4a0ad',
      textInverse: '#ffffff',
      textLink: '#f093fb',

      // Brand
      brandPrimary: '#f093fb',
      brandSecondary: '#f5576c',
      brandTertiary: '#ffd89b',
      brandAccent1: '#fbb4ae',
      brandAccent2: '#fccde5',
      brandAccent3: '#ffa8c5',
      brandAccent4: '#ff9ac1',
      brandAccent5: '#ff7eb3',

      // Borders
      borderSubtle: 'rgba(240, 147, 251, 0.1)',
      borderDefault: 'rgba(240, 147, 251, 0.2)',
      borderStrong: 'rgba(240, 147, 251, 0.4)',
      borderFocus: '#f093fb',

      // Shadows
      shadowSm: '0 2px 8px rgba(240, 147, 251, 0.08)',
      shadowMd: '0 4px 16px rgba(240, 147, 251, 0.12)',
      shadowLg: '0 8px 32px rgba(240, 147, 251, 0.15)',
      shadowXl: '0 12px 48px rgba(240, 147, 251, 0.2)',
      shadowColored: '0 4px 24px rgba(240, 147, 251, 0.25)',

      // Effects
      blurSm: '8px',
      blurMd: '16px',
      blurLg: '20px',
      blurXl: '24px',

      // Gradients
      gradientBg: 'linear-gradient(135deg, #fff5f7 0%, #fff0f3 50%, #fffbf0 100%)',
      gradientPrimary: 'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)',
      gradientSecondary: 'linear-gradient(135deg, #f5576c 0%, #ffd89b 100%)',
      gradientAccent: 'linear-gradient(135deg, #fbb4ae 0%, #fccde5 100%)',
    },
  },
  'midnight-purple': {
    name: 'midnight-purple',
    displayName: 'Midnight Purple',
    isPremium: true,
    price: 800,
    preview: {
      gradient: 'linear-gradient(135deg, #667eea 0%, #764ba2 50%, #f093fb 100%)',
      icon: '🌌',
    },
    tokens: {
      // Backgrounds
      bgBase: '#1e1b2e',
      bgSurface: 'rgba(45, 27, 61, 0.8)',
      bgElevated: 'rgba(45, 27, 61, 0.95)',
      bgOverlay: 'rgba(45, 27, 61, 0.9)',
      bgInput: 'rgba(45, 27, 61, 0.6)',
      bgHover: 'rgba(102, 126, 234, 0.15)',
      bgActive: 'rgba(102, 126, 234, 0.25)',

      // Text
      textPrimary: '#e9e4f0',
      textSecondary: '#a896c0',
      textTertiary: '#7a6891',
      textInverse: '#1e1b2e',
      textLink: '#667eea',

      // Brand
      brandPrimary: '#667eea',
      brandSecondary: '#764ba2',
      brandTertiary: '#f093fb',
      brandAccent1: '#8b7cc3',
      brandAccent2: '#a78bfa',
      brandAccent3: '#9575cd',
      brandAccent4: '#b794f6',
      brandAccent5: '#c4b5fd',

      // Borders
      borderSubtle: 'rgba(102, 126, 234, 0.1)',
      borderDefault: 'rgba(102, 126, 234, 0.25)',
      borderStrong: 'rgba(102, 126, 234, 0.4)',
      borderFocus: '#667eea',

      // Shadows
      shadowSm: '0 2px 8px rgba(0, 0, 0, 0.3)',
      shadowMd: '0 4px 16px rgba(0, 0, 0, 0.35)',
      shadowLg: '0 8px 32px rgba(0, 0, 0, 0.4)',
      shadowXl: '0 12px 48px rgba(0, 0, 0, 0.5)',
      shadowColored: '0 4px 24px rgba(102, 126, 234, 0.3)',

      // Effects
      blurSm: '8px',
      blurMd: '12px',
      blurLg: '18px',
      blurXl: '22px',

      // Gradients
      gradientBg: 'linear-gradient(135deg, #1a1625 0%, #2d1b3d 50%, #1f1a2e 100%)',
      gradientPrimary: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
      gradientSecondary: 'linear-gradient(135deg, #764ba2 0%, #f093fb 100%)',
      gradientAccent: 'linear-gradient(135deg, #8b7cc3 0%, #a78bfa 100%)',
    },
  },
  'cotton-candy': {
    name: 'cotton-candy',
    displayName: 'Cotton Candy',
    isPremium: true,
    price: 800,
    preview: {
      gradient: 'linear-gradient(135deg, #fbc2eb 0%, #a6c1ee 50%, #ffdde1 100%)',
      icon: '🍭',
    },
    tokens: {
      // Backgrounds
      bgBase: '#fef5fb',
      bgSurface: 'rgba(255, 255, 255, 0.75)',
      bgElevated: 'rgba(255, 255, 255, 0.9)',
      bgOverlay: 'rgba(255, 255, 255, 0.85)',
      bgInput: 'rgba(254, 243, 251, 0.8)',
      bgHover: 'rgba(251, 194, 235, 0.1)',
      bgActive: 'rgba(251, 194, 235, 0.2)',

      // Text
      textPrimary: '#4a3858',
      textSecondary: '#9d8aa8',
      textTertiary: '#c3b3ce',
      textInverse: '#ffffff',
      textLink: '#fbc2eb',

      // Brand
      brandPrimary: '#fbc2eb',
      brandSecondary: '#a6c1ee',
      brandTertiary: '#ffdde1',
      brandAccent1: '#ffb7b2',
      brandAccent2: '#e2c9f3',
      brandAccent3: '#ffc8dd',
      brandAccent4: '#cdb4db',
      brandAccent5: '#bde0fe',

      // Borders
      borderSubtle: 'rgba(251, 194, 235, 0.1)',
      borderDefault: 'rgba(251, 194, 235, 0.2)',
      borderStrong: 'rgba(251, 194, 235, 0.4)',
      borderFocus: '#fbc2eb',

      // Shadows
      shadowSm: '0 2px 8px rgba(251, 194, 235, 0.08)',
      shadowMd: '0 4px 16px rgba(251, 194, 235, 0.12)',
      shadowLg: '0 8px 32px rgba(251, 194, 235, 0.15)',
      shadowXl: '0 12px 48px rgba(251, 194, 235, 0.2)',
      shadowColored: '0 4px 24px rgba(251, 194, 235, 0.25)',

      // Effects
      blurSm: '8px',
      blurMd: '18px',
      blurLg: '22px',
      blurXl: '28px',

      // Gradients
      gradientBg: 'linear-gradient(135deg, #fef3fb 0%, #f0f5ff 50%, #fff8f9 100%)',
      gradientPrimary: 'linear-gradient(135deg, #fbc2eb 0%, #a6c1ee 100%)',
      gradientSecondary: 'linear-gradient(135deg, #a6c1ee 0%, #ffdde1 100%)',
      gradientAccent: 'linear-gradient(135deg, #ffb7b2 0%, #e2c9f3 100%)',
    },
  },
  'liquid-gradient': {
    name: 'liquid-gradient',
    displayName: 'Liquid Gradient',
    isPremium: false,
    preview: {
      gradient: 'linear-gradient(135deg, #c891d8 0%, #F5B7D3 50%, #A7E9D7 100%)',
      icon: '💧',
    },
    tokens: {
      // Backgrounds - Glass morphism with transparency
      bgBase: '#faf5ff',
      bgSurface: 'rgba(255, 255, 255, 0.65)',
      bgElevated: 'rgba(255, 255, 255, 0.85)',
      bgOverlay: 'rgba(255, 255, 255, 0.75)',
      bgInput: 'rgba(252, 248, 254, 0.7)',
      bgHover: 'rgba(200, 145, 216, 0.1)',
      bgActive: 'rgba(200, 145, 216, 0.2)',

      // Text - Deep purple tones
      textPrimary: '#4a3f5c',
      textSecondary: '#9b8aad',
      textTertiary: '#c4b5d2',
      textInverse: '#ffffff',
      textLink: '#c891d8',

      // Brand - Purple, pink, teal palette
      brandPrimary: '#c891d8',
      brandSecondary: '#F5B7D3',
      brandTertiary: '#F299C1',
      brandAccent1: '#A7E9D7',
      brandAccent2: '#9FC5E8',
      brandAccent3: '#7FD9C0',
      brandAccent4: '#89CFF0',
      brandAccent5: '#6BC5E8',

      // Borders - Soft and translucent
      borderSubtle: 'rgba(200, 145, 216, 0.1)',
      borderDefault: 'rgba(200, 145, 216, 0.2)',
      borderStrong: 'rgba(200, 145, 216, 0.4)',
      borderFocus: '#d4a5e8',

      // Shadows - Colored shadows with soft glow
      shadowSm: '0 2px 8px rgba(200, 145, 216, 0.08)',
      shadowMd: '0 4px 16px rgba(200, 145, 216, 0.12)',
      shadowLg: '0 8px 32px rgba(200, 145, 216, 0.15)',
      shadowXl: '0 12px 48px rgba(200, 145, 216, 0.2)',
      shadowColored: '0 4px 24px rgba(200, 145, 216, 0.25)',

      // Effects - Heavy blur for glass morphism
      blurSm: '8px',
      blurMd: '16px',
      blurLg: '20px',
      blurXl: '24px',

      // Gradients - Liquid flowing color transitions
      gradientBg: 'linear-gradient(135deg, #f8f0ff 0%, #fff5fa 50%, #f0f9ff 100%)',
      gradientPrimary: 'linear-gradient(135deg, #c891d8 0%, #d4a5e8 100%)',
      gradientSecondary: 'linear-gradient(135deg, #F5B7D3 0%, #ffc9e3 100%)',
      gradientAccent: 'linear-gradient(135deg, #A7E9D7 0%, #c4f0e8 100%)',
    },
  },
}


const builtThemes = Object.fromEntries(
  Object.entries(webThemes).map(([name, theme]) => [name, buildTheme(theme as WebTheme)])
) as Record<WebThemeName, Theme>;

export const themes: Record<ThemeName, Theme> = {
  ...builtThemes,
  'liquid-glass': {
    ...builtThemes['liquid-gradient'],
    name: 'liquid-glass',
    displayName: 'Liquid Glass',
  },
};

interface ThemeContextType {
  currentTheme: ThemeName;
  theme: Theme;
  rnTheme: ReactNativeThemeTokens;
  setTheme: (theme: ThemeName) => Promise<void>;
  themes: Record<ThemeName, Theme>;
  purchasedThemes: ThemeName[];
  purchaseTheme: (themeName: ThemeName) => Promise<boolean>;
  isThemeOwned: (themeName: ThemeName) => boolean;
  isThemeLoaded: boolean;
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

const STORAGE_KEYS = {
  appTheme: 'app-theme',
  purchasedThemes: 'purchased-themes',
  userCoins: 'user-coins',
};

const FREE_THEMES: ThemeName[] = ['liquid-glass', 'liquid-gradient', 'default', 'plush', 'dark-mode'];

function safeParseThemeList(value: string | null): ThemeName[] {
  if (!value) return FREE_THEMES;

  try {
    const parsed = JSON.parse(value);
    if (!Array.isArray(parsed)) return FREE_THEMES;

    const valid = parsed.filter((themeName): themeName is ThemeName => {
      return typeof themeName === 'string' && themeName in themes;
    });

    return Array.from(new Set([...FREE_THEMES, ...valid]));
  } catch {
    return FREE_THEMES;
  }
}

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [currentTheme, setCurrentTheme] = useState<ThemeName>('liquid-glass');
  const [purchasedThemes, setPurchasedThemes] = useState<ThemeName[]>(FREE_THEMES);
  const [isThemeLoaded, setIsThemeLoaded] = useState(false);

  useEffect(() => {
    let isMounted = true;

    const loadSavedTheme = async () => {
      try {
        const [savedTheme, savedPurchasedThemes] = await Promise.all([
          AsyncStorage.getItem(STORAGE_KEYS.appTheme),
          AsyncStorage.getItem(STORAGE_KEYS.purchasedThemes),
        ]);

        if (!isMounted) return;

        if (savedTheme && savedTheme in themes) {
          setCurrentTheme(savedTheme as ThemeName);
        }

        setPurchasedThemes(safeParseThemeList(savedPurchasedThemes));
      } catch {
        if (isMounted) {
          setCurrentTheme('liquid-glass');
          setPurchasedThemes(FREE_THEMES);
        }
      } finally {
        if (isMounted) {
          setIsThemeLoaded(true);
        }
      }
    };

    loadSavedTheme();

    return () => {
      isMounted = false;
    };
  }, []);

  const setTheme = async (themeName: ThemeName) => {
    if (!(themeName in themes)) return;

    setCurrentTheme(themeName);
    await AsyncStorage.setItem(STORAGE_KEYS.appTheme, themeName);
  };

  const purchaseTheme = async (themeName: ThemeName): Promise<boolean> => {
    const item = themes[themeName];

    if (!item) return false;
    if (!item.isPremium) return true;

    if (purchasedThemes.includes(themeName)) return true;

    try {
      const coinsRaw = await AsyncStorage.getItem(STORAGE_KEYS.userCoins);
      const coins = Number.parseInt(coinsRaw || '0', 10);
      const price = item.price || 0;

      if (Number.isNaN(coins) || coins < price) return false;

      const nextCoins = coins - price;
      const nextPurchasedThemes = Array.from(new Set([...purchasedThemes, themeName]));

      await Promise.all([
        AsyncStorage.setItem(STORAGE_KEYS.userCoins, String(nextCoins)),
        AsyncStorage.setItem(STORAGE_KEYS.purchasedThemes, JSON.stringify(nextPurchasedThemes)),
      ]);

      setPurchasedThemes(nextPurchasedThemes);
      return true;
    } catch {
      return false;
    }
  };

  const isThemeOwned = (themeName: ThemeName): boolean => {
    const item = themes[themeName];
    if (!item) return false;
    if (!item.isPremium) return true;
    return purchasedThemes.includes(themeName);
  };

  const theme = themes[currentTheme] || themes['liquid-glass'];
  const rnTheme = useMemo(() => generateReactNativeTheme(theme.tokens), [theme]);

  return (
    <ThemeContext.Provider
      value={{
        currentTheme,
        theme,
        rnTheme,
        setTheme,
        themes,
        purchasedThemes,
        purchaseTheme,
        isThemeOwned,
        isThemeLoaded,
      }}
    >
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  const context = useContext(ThemeContext);
  if (!context) throw new Error('useTheme must be used within ThemeProvider');
  return context;
}

export function getGradientColors(value: string | GradientConfig): GradientTuple {
  if (typeof value !== 'string') {
    const colors = value.colors || ['#ffffff', '#ffffff'];
    return (colors.length >= 2 ? colors : [colors[0], colors[0]]) as unknown as GradientTuple;
  }

  const matches = value.match(/#[0-9A-Fa-f]{3,8}/g);
  if (matches && matches.length >= 2) return matches as unknown as GradientTuple;
  if (matches && matches.length === 1) return [matches[0], matches[0]];
  return [value, value];
}

export function getThemeShadow(theme: Theme, size: 'sm' | 'md' | 'lg' | 'xl' | 'colored' = 'md') {
  const css =
    size === 'sm'
      ? theme.tokens.shadowSm
      : size === 'lg'
      ? theme.tokens.shadowLg
      : size === 'xl'
      ? theme.tokens.shadowXl
      : size === 'colored'
      ? theme.tokens.shadowColored
      : theme.tokens.shadowMd;

  return shadowFromCss(css, theme.colors.shadowColor);
}

// === COMPLETE REACT NATIVE THEME TOKEN GENERATOR ===
/**
 * Lighten a color by a percentage
 * @param color - hex color string (#RRGGBB or #RGB)
 * @param amount - 0-1, where 1 is fully white
 */
function lightenColor(color: string, amount: number): string {
  // Handle rgba colors
  if (color.startsWith('rgba')) {
    return color; // Return as-is for rgba
  }

  // Parse hex color
  const hex = color.replace('#', '');
  const r = parseInt(hex.substring(0, 2), 16);
  const g = parseInt(hex.substring(2, 4), 16);
  const b = parseInt(hex.substring(4, 6), 16);

  // Lighten by moving towards white (255)
  const newR = Math.round(r + (255 - r) * amount);
  const newG = Math.round(g + (255 - g) * amount);
  const newB = Math.round(b + (255 - b) * amount);

  return `#${newR.toString(16).padStart(2, '0')}${newG.toString(16).padStart(2, '0')}${newB.toString(16).padStart(2, '0')}`;
}

/**
 * Darken a color by a percentage
 * @param color - hex color string (#RRGGBB or #RGB)
 * @param amount - 0-1, where 1 is fully black
 */
function darkenColor(color: string, amount: number): string {
  // Handle rgba colors
  if (color.startsWith('rgba')) {
    return color; // Return as-is for rgba
  }

  // Parse hex color
  const hex = color.replace('#', '');
  const r = parseInt(hex.substring(0, 2), 16);
  const g = parseInt(hex.substring(2, 4), 16);
  const b = parseInt(hex.substring(4, 6), 16);

  // Darken by moving towards black (0)
  const newR = Math.round(r * (1 - amount));
  const newG = Math.round(g * (1 - amount));
  const newB = Math.round(b * (1 - amount));

  return `#${newR.toString(16).padStart(2, '0')}${newG.toString(16).padStart(2, '0')}${newB.toString(16).padStart(2, '0')}`;
}

/**
 * Convert hex color to RGB string for rgba()
 * @param color - hex color string (#RRGGBB or #RGB)
 * @returns RGB string like "255, 255, 255"
 */
function hexToRgb(color: string): string {
  const hex = color.replace('#', '');
  const r = parseInt(hex.substring(0, 2), 16);
  const g = parseInt(hex.substring(2, 4), 16);
  const b = parseInt(hex.substring(4, 6), 16);
  return `${r}, ${g}, ${b}`;
}


/**
 * Generate complete React Native theme tokens from current theme
 * This provides semantic, structured tokens for React Native screens
 * ONLY includes tokens from the actual theme - no hardcoded values
 */
export function generateReactNativeTheme(tokens: ThemeTokens): ReactNativeThemeTokens {
  return {
    // === BACKGROUNDS ===
    backgrounds: {
      base: tokens.bgBase,
      surface: tokens.bgSurface,
      elevated: tokens.bgElevated,
      overlay: tokens.bgOverlay,
      input: tokens.bgInput,
      hover: tokens.bgHover,
      active: tokens.bgActive,
    },

    // === TEXT COLORS ===
    text: {
      primary: tokens.textPrimary,
      secondary: tokens.textSecondary,
      tertiary: tokens.textTertiary,
      inverse: tokens.textInverse,
      link: tokens.textLink,
      // Use brand colors for semantic text (theme-aware)
      error: tokens.brandAccent5, // Can be customized per theme
      warning: tokens.brandAccent1,
      success: tokens.brandAccent3,
      info: tokens.brandAccent2,
    },

    // === BRAND COLORS ===
    brand: {
      primary: tokens.brandPrimary,
      secondary: tokens.brandSecondary,
      tertiary: tokens.brandTertiary,
      accent1: tokens.brandAccent1,
      accent2: tokens.brandAccent2,
      accent3: tokens.brandAccent3,
      accent4: tokens.brandAccent4,
      accent5: tokens.brandAccent5,
    },

    // === SEMANTIC COLORS (theme-aware) ===
    semantic: {
      success: tokens.brandAccent3, // Maps to theme's green/success accent
      successLight: tokens.brandAccent1,
      successDark: tokens.brandPrimary,
      warning: tokens.brandAccent1, // Maps to theme's yellow/warning accent
      warningLight: lightenColor(tokens.brandAccent1, 0.5),
      warningDark: darkenColor(tokens.brandAccent1, 0.3),
      error: tokens.brandAccent5, // Maps to theme's red/error accent
      errorLight: lightenColor(tokens.brandAccent5, 0.5),
      errorDark: darkenColor(tokens.brandAccent5, 0.3),
      info: tokens.brandAccent2, // Maps to theme's blue/info accent
      infoLight: lightenColor(tokens.brandAccent2, 0.5),
      infoDark: darkenColor(tokens.brandAccent2, 0.3),
      online: tokens.brandAccent3,
      offline: tokens.borderDefault,
      away: tokens.brandAccent1,
      busy: tokens.brandAccent5,
    },

    // === UI ELEMENT COLORS ===
    ui: {
      borderSubtle: tokens.borderSubtle,
      borderDefault: tokens.borderDefault,
      borderStrong: tokens.borderStrong,
      borderFocus: tokens.borderFocus,
      borderError: tokens.brandAccent5,
      borderWarning: tokens.brandAccent1,
      borderSuccess: tokens.brandAccent3,
      borderInfo: tokens.brandAccent2,
      divider: tokens.borderSubtle,
      dividerStrong: tokens.borderDefault,
    },

    // === EXTENDED COLOR PALETTE (theme-specific) ===
    // Derived from brand colors - adapts to each theme
    palette: {
      // Primary shades (derived from brandPrimary)
      primary: tokens.brandPrimary,
      primaryLight: lightenColor(tokens.brandPrimary, 0.3),
      primaryDark: darkenColor(tokens.brandPrimary, 0.3),
      // Secondary shades (derived from brandSecondary)
      secondary: tokens.brandSecondary,
      secondaryLight: lightenColor(tokens.brandSecondary, 0.3),
      secondaryDark: darkenColor(tokens.brandSecondary, 0.3),
      // Accent shades (from brandAccent1-5)
      accent1: tokens.brandAccent1,
      accent1Light: lightenColor(tokens.brandAccent1, 0.3),
      accent2: tokens.brandAccent2,
      accent2Light: lightenColor(tokens.brandAccent2, 0.3),
      accent3: tokens.brandAccent3,
      accent3Light: lightenColor(tokens.brandAccent3, 0.3),
      accent4: tokens.brandAccent4,
      accent4Light: lightenColor(tokens.brandAccent4, 0.3),
      accent5: tokens.brandAccent5,
      accent5Light: lightenColor(tokens.brandAccent5, 0.3),
      // Base colors (from theme)
      base: tokens.bgBase,
      surface: tokens.bgSurface,
      // Text colors
      text: tokens.textPrimary,
      textMuted: tokens.textSecondary,
      textSubtle: tokens.textTertiary,
      textInverse: tokens.textInverse,
    },

    // === GRADIENTS (as color arrays for LinearGradient) ===
    // All gradients derived from theme colors
    gradients: {
      // Theme gradients (from ThemeTokens)
      background: extractGradientColors(tokens.gradientBg),
      primary: extractGradientColors(tokens.gradientPrimary),
      secondary: extractGradientColors(tokens.gradientSecondary),
      accent: extractGradientColors(tokens.gradientAccent),
      // Status gradients (theme-aware)
      success: [tokens.brandAccent3, darkenColor(tokens.brandAccent3, 0.2)],
      warning: [tokens.brandAccent1, darkenColor(tokens.brandAccent1, 0.2)],
      error: [tokens.brandAccent5, darkenColor(tokens.brandAccent5, 0.2)],
      info: [tokens.brandAccent2, darkenColor(tokens.brandAccent2, 0.2)],
      // Utility gradients (from brand accents)
      primaryToSecondary: [tokens.brandPrimary, tokens.brandSecondary],
      secondaryToTertiary: [tokens.brandSecondary, tokens.brandTertiary],
      accent1ToAccent2: [tokens.brandAccent1, tokens.brandAccent2],
      accent3ToAccent4: [tokens.brandAccent3, tokens.brandAccent4],
      // Light gradients for subtle backgrounds
      primaryLight: [lightenColor(tokens.brandPrimary, 0.8), lightenColor(tokens.brandSecondary, 0.8)],
      secondaryLight: [lightenColor(tokens.brandSecondary, 0.8), lightenColor(tokens.brandTertiary, 0.8)],
      // Transparent overlay gradients (theme-aware)
      primaryOverlay: [
        `rgba(${hexToRgb(tokens.brandPrimary)}, 0.2)`,
        `rgba(${hexToRgb(tokens.brandSecondary)}, 0.2)`
      ],
      secondaryOverlay: [
        `rgba(${hexToRgb(tokens.brandSecondary)}, 0.2)`,
        `rgba(${hexToRgb(tokens.brandAccent1)}, 0.2)`
      ],
    },

    // === SHADOWS (React Native compatible) ===
    shadows: {
      sm: parseShadowToRN(tokens.shadowSm, 2),
      md: parseShadowToRN(tokens.shadowMd, 4),
      lg: parseShadowToRN(tokens.shadowLg, 8),
      xl: parseShadowToRN(tokens.shadowXl, 12),
      colored: parseShadowToRN(tokens.shadowColored, 6),
    },

    // === COLORED GLOWS / DROP SHADOWS (theme-aware) ===
    glows: {
      // Flame/fire effects (using brandAccent1 - adapts to theme's warm accent)
      flameSubtle: {
        shadowColor: tokens.brandAccent1,
        shadowOffset: { width: 0, height: 0 },
        shadowOpacity: 0.5,
        shadowRadius: 6,
      },
      flameBase: {
        shadowColor: tokens.brandAccent1,
        shadowOffset: { width: 0, height: 0 },
        shadowOpacity: 0.6,
        shadowRadius: 8,
      },
      flameMedium: {
        shadowColor: tokens.brandAccent1,
        shadowOffset: { width: 0, height: 0 },
        shadowOpacity: 0.7,
        shadowRadius: 10,
      },
      flameEnhanced: {
        shadowColor: tokens.brandAccent1,
        shadowOffset: { width: 0, height: 0 },
        shadowOpacity: 0.8,
        shadowRadius: 12,
      },
      // Heart/love effects (using brandPrimary - adapts to theme)
      heartBase: {
        shadowColor: tokens.brandPrimary,
        shadowOffset: { width: 0, height: 0 },
        shadowOpacity: 0.5,
        shadowRadius: 12,
      },
      heartEnhanced: {
        shadowColor: tokens.brandPrimary,
        shadowOffset: { width: 0, height: 0 },
        shadowOpacity: 0.8,
        shadowRadius: 16,
      },
      // Colored shadows using brand accents (theme-aware)
      primary: {
        shadowColor: tokens.brandPrimary,
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 8,
      },
      secondary: {
        shadowColor: tokens.brandSecondary,
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 8,
      },
      accent1: {
        shadowColor: tokens.brandAccent1,
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 8,
      },
      accent2: {
        shadowColor: tokens.brandAccent2,
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 8,
      },
      accent3: {
        shadowColor: tokens.brandAccent3,
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 8,
      },
      accent4: {
        shadowColor: tokens.brandAccent4,
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 8,
      },
      accent5: {
        shadowColor: tokens.brandAccent5,
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 8,
      },
    },

    // === BORDER RADIUS ===
    radius: {
      sm: 12, // 0.75rem * 16
      md: 16, // 1rem * 16
      lg: 24, // 1.5rem * 16
      xl: 32, // 2rem * 16
      '2xl': 40, // 2.5rem * 16
      '3xl': 48, // 3rem * 16
      full: 9999,
    },

    // === SPACING (based on 14.4px base) ===
    spacing: {
      xs: 4, // 0.25rem equivalent
      sm: 8, // 0.5rem
      md: 16, // 1rem
      lg: 24, // 1.5rem
      xl: 32, // 2rem
      '2xl': 48, // 3rem
      '3xl': 64, // 4rem
      '4xl': 96, // 6rem
    },

    // === OPACITY ===
    opacity: {
      disabled: 0.5,
      hover: 0.8,
      active: 0.6,
      overlay: 0.75,
    },

    // === BLUR (for React Native blur components) ===
    blur: {
      sm: parseBlurValue(tokens.blurSm),
      md: parseBlurValue(tokens.blurMd),
      lg: parseBlurValue(tokens.blurLg),
      xl: parseBlurValue(tokens.blurXl),
    },
  };
}

// === HELPER FUNCTIONS ===

/**
 * Extract colors from CSS gradient string
 * Parses "linear-gradient(135deg, #color1 0%, #color2 100%)" to ["#color1", "#color2"]
 */
function extractGradientColors(gradient: string): string[] {
  const matches = gradient.match(/#[0-9a-fA-F]{6}|#[0-9a-fA-F]{3}|rgba?\([^)]+\)/g);
  return matches || [];
}

/**
 * Parse CSS shadow to React Native shadow props
 * Converts "0 4px 16px rgba(200, 145, 216, 0.12)" to RN shadow object
 */
function parseShadowToRN(shadow: string, defaultElevation: number) {
  // Extract shadow components using regex
  const match = shadow.match(/(\d+)px\s+(\d+)px\s+(\d+)px\s+rgba?\(([^)]+)\)/);

  if (!match) {
    // Fallback to default shadow
    return {
      shadowColor: '#000000',
      shadowOffset: { width: 0, height: defaultElevation },
      shadowOpacity: 0.1,
      shadowRadius: defaultElevation * 2,
      elevation: defaultElevation,
    };
  }

  const [, , offsetY, radius, colorValues] = match;
  const [r, g, b, a] = colorValues.split(',').map(v => parseFloat(v.trim()));

  return {
    shadowColor: `rgb(${r}, ${g}, ${b})`,
    shadowOffset: { width: 0, height: parseInt(offsetY) },
    shadowOpacity: a || 0.1,
    shadowRadius: parseInt(radius),
    elevation: defaultElevation,
  };
}

/**
 * Parse blur value from string (e.g., "8px" -> 8)
 */
function parseBlurValue(blur: string): number {
  const match = blur.match(/(\d+)/);
  return match ? parseInt(match[1]) : 8;
}


/**
 * Hook to get complete React Native theme tokens.
 * Use this for new/themed screens: const ui = useReactNativeTheme();
 */
export function useReactNativeTheme(): ReactNativeThemeTokens {
  const { rnTheme } = useTheme();
  return rnTheme;
}
