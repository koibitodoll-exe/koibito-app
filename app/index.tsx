// Figma-aligned Splash (logic untouched)

import AsyncStorage from '@react-native-async-storage/async-storage';
import { router } from 'expo-router';
import React, { useEffect, useMemo } from 'react';
import {
  ActivityIndicator,
  StyleSheet,
  Text,
  View,
} from 'react-native';

import { useTheme } from '@/theme/ThemeContext';
import { LinearGradient } from 'expo-linear-gradient';

export default function SplashScreen() {
  const { theme } = useTheme();
  const styles = useMemo(() => createStyles(theme), [theme]);

  useEffect(() => {
    let isMounted = true;

    const checkAppState = async () => {
      try {
        const setupComplete = await AsyncStorage.getItem('koibito_setup_complete');
        const setupSkipped = await AsyncStorage.getItem('koibito_setup_skipped');
        const setupSkippedLegacy = await AsyncStorage.getItem('setupSkipped');
        const token = await AsyncStorage.getItem('auth_token');

        if (!isMounted) return;

        if (!token) {
          router.replace('/login' as any);
          return;
        }

        if (
          setupComplete !== 'true' &&
          setupComplete !== 'skipped' &&
          setupSkipped !== 'true' &&
          setupSkippedLegacy !== 'true'
        ) {
          router.replace('/onboarding' as any);
          return;
        }

        router.replace('/(tabs)' as any);
      } catch (error) {
        console.log('Splash gate error:', error);
        if (isMounted) {
          router.replace('/login' as any);
        }
      }
    };

    checkAppState();

    return () => {
      isMounted = false;
    };
  }, []);

  return (
    <View style={styles.container}>
      <View style={styles.glowOne} />
      <View style={styles.glowTwo} />

      <LinearGradient
        colors={[theme.colors.primary, theme.colors.secondary]}
        style={styles.logoWrap}
      >
        <Text style={styles.logoEmoji}>💜</Text>
      </LinearGradient>

      <Text style={styles.title}>Koibito</Text>
      <Text style={styles.subtitle}>Waking up your companion...</Text>

      <ActivityIndicator
        size="small"
        color={theme.colors.primary}
        style={styles.loader}
      />
    </View>
  );
}

const createStyles = (theme: any) => StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.backgroundSolid || theme.colors.background,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 24,
  },
  glowOne: {
    position: 'absolute',
    top: 120,
    width: 220,
    height: 220,
    borderRadius: 999,
    backgroundColor: theme.colors.glowOne || theme.colors.primary,
    opacity: 0.2,
  },
  glowTwo: {
    position: 'absolute',
    bottom: 120,
    width: 260,
    height: 260,
    borderRadius: 999,
    backgroundColor: theme.colors.glowTwo || theme.colors.secondary,
    opacity: 0.2,
  },
  logoWrap: {
    width: 96,
    height: 96,
    borderRadius: 28,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 20,
    shadowColor: theme.colors.primary,
    shadowOpacity: 0.3,
    shadowRadius: 20,
    shadowOffset: { width: 0, height: 10 },
    elevation: 8,
  },
  logoEmoji: {
    fontSize: 40,
  },
  title: {
    fontSize: 36,
    fontWeight: '900',
    color: theme.colors.foreground,
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 14,
    color: theme.colors.mutedForeground || theme.colors.muted,
    textAlign: 'center',
  },
  loader: {
    marginTop: 24,
  },
});
