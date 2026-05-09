import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { GoogleSignin, statusCodes } from '@react-native-google-signin/google-signin';
import { router } from 'expo-router';
import React, { useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';

import { useTheme } from '@/theme/ThemeContext';

import { apiFetch } from '../lib/api';

export function LoginContent() {
  const { theme } = useTheme();
  
  const styles = useMemo(() => createStyles(theme), [theme]);

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);

  useEffect(() => {
    GoogleSignin.configure({
      webClientId: '751947767179-ovqe3h2upbqbai3bat1f1c46ntmfurs9.apps.googleusercontent.com',
      offlineAccess: false,
      forceCodeForRefreshToken: false,
    });
  }, []);

  const finishLogin = async (data: any) => {
    await AsyncStorage.setItem('auth_token', data.token);
    await AsyncStorage.setItem('auth_user', JSON.stringify(data.user));
    await AsyncStorage.setItem('koibito_logged_in', 'true');

    if (rememberMe) {
      await AsyncStorage.setItem('koibito_remember_me', 'true');
    } else {
      await AsyncStorage.removeItem('koibito_remember_me');
    }

    const setupComplete = await AsyncStorage.getItem('koibito_setup_complete');

    if (setupComplete === 'true') {
      router.replace('/(tabs)' as any);
    } else {
      router.replace('/onboarding' as any);
    }
  };

  const handleSubmit = async () => {
    if (!email.trim() || !password.trim()) {
      Alert.alert('Missing info', 'Enter your email and password first.');
      return;
    }

    try {
      setLoading(true);

      const data = await apiFetch('/auth/login', {
        method: 'POST',
        body: JSON.stringify({
          email: email.trim().toLowerCase(),
          password,
        }),
      });

      await finishLogin(data);
    } catch (error: any) {
      Alert.alert('Login failed', error.message || 'Could not sign in');
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleLogin = async () => {
    try {
      setGoogleLoading(true);

      await GoogleSignin.hasPlayServices();
      await GoogleSignin.signOut();

      const userInfo = await GoogleSignin.signIn();
      const idToken = userInfo.data?.idToken;

      if (!idToken) {
        Alert.alert('Google login failed', 'No Google ID token was returned.');
        return;
      }

      const data = await apiFetch('/auth/google', {
        method: 'POST',
        body: JSON.stringify({ idToken }),
      });

      await finishLogin(data);
    } catch (error: any) {
      if (error.code === statusCodes.SIGN_IN_CANCELLED) return;

      if (error.code === statusCodes.IN_PROGRESS) {
        Alert.alert('Google login busy', 'Google sign-in is already in progress.');
        return;
      }

      if (error.code === statusCodes.PLAY_SERVICES_NOT_AVAILABLE) {
        Alert.alert('Google Play Services missing', 'Google Play Services is not available on this device.');
        return;
      }

      Alert.alert('Google login failed', error.message || 'Could not continue with Google');
    } finally {
      setGoogleLoading(false);
    }
  };

  return (
    <ScrollView
      contentContainerStyle={styles.container}
      showsVerticalScrollIndicator={false}
      bounces={false}
    >
      <View style={styles.bgGradient} />
      <View style={styles.orbTopLeft} />
      <View style={styles.orbBottomRight} />
      <View style={styles.orbCenter} />

      <View style={styles.content}>
        <View style={styles.header}>
          <View style={styles.logoWrap}>
            <Ionicons name="sparkles" size={28} color={theme.colors.primary} />
          </View>

          <Text style={styles.title}>Welcome Back</Text>
          <Text style={styles.subtitle}>Sign in to continue your journey</Text>
        </View>

        <View style={styles.card}>
          <View style={styles.fieldWrap}>
            <Text style={styles.label}>Email Address</Text>
            <View style={styles.inputWrap}>
              <Ionicons name="mail-outline" size={18} color={theme.colors.iconMuted || theme.colors.mutedForeground} />
              <TextInput
                value={email}
                onChangeText={setEmail}
                placeholder="you@example.com"
                placeholderTextColor={theme.colors.placeholder || theme.colors.mutedForeground}
                keyboardType="email-address"
                autoCapitalize="none"
                style={styles.input}
              />
            </View>
          </View>

          <View style={styles.fieldWrap}>
            <Text style={styles.label}>Password</Text>
            <View style={styles.inputWrap}>
              <Ionicons name="lock-closed-outline" size={18} color={theme.colors.iconMuted || theme.colors.mutedForeground} />
              <TextInput
                value={password}
                onChangeText={setPassword}
                placeholder="••••••••"
                placeholderTextColor={theme.colors.placeholder || theme.colors.mutedForeground}
                secureTextEntry={!showPassword}
                style={styles.input}
              />
              <Pressable onPress={() => setShowPassword(!showPassword)}>
                <Ionicons
                  name={showPassword ? 'eye-off-outline' : 'eye-outline'}
                  size={18}
                  color={theme.colors.iconMuted || theme.colors.mutedForeground}
                />
              </Pressable>
            </View>
          </View>

          <View style={styles.rowBetween}>
            <Pressable
              onPress={() => setRememberMe((prev) => !prev)}
              style={styles.rememberRow}
            >
              <View style={[styles.softCheckbox, rememberMe && styles.softCheckboxActive]}>
                {rememberMe ? (
                  <Ionicons name="checkmark" size={13} color={theme.colors.white} />
                ) : null}
              </View>
              <Text style={styles.rememberText}>Remember me</Text>
            </Pressable>

            <Pressable onPress={() => router.push('/forgot-password' as any)}>
              <Text style={styles.linkText}>Forgot password?</Text>
            </Pressable>
          </View>

          <Pressable
            onPress={handleSubmit}
            disabled={loading || googleLoading}
            style={[styles.signInButton, (loading || googleLoading) && styles.signInButtonDisabled]}
          >
            {loading ? (
              <ActivityIndicator color={theme.colors.white} />
            ) : (
              <>
                <Text style={styles.signInText}>Sign In</Text>
                <Ionicons name="heart" size={14} color={theme.colors.white} />
              </>
            )}
          </Pressable>

          <View style={styles.dividerWrap}>
            <View style={styles.dividerLine} />
            <Text style={styles.dividerText}>or continue with</Text>
            <View style={styles.dividerLine} />
          </View>

          <View style={styles.socialRow}>
            <Pressable
              style={[styles.socialButton, googleLoading && styles.signInButtonDisabled]}
              onPress={handleGoogleLogin}
              disabled={googleLoading || loading}
            >
              {googleLoading ? (
                <ActivityIndicator color={theme.colors.foreground} />
              ) : (
                <>
                  <Text style={styles.socialIcon}>G</Text>
                  <Text style={styles.socialText}>Continue with Google</Text>
                </>
              )}
            </Pressable>
          </View>

          <View style={styles.signupWrap}>
            <Text style={styles.signupText}>Don't have an account? </Text>
            <Pressable onPress={() => router.push('/signup' as any)}>
              <Text style={styles.linkTextBold}>Sign up</Text>
            </Pressable>
          </View>
        </View>

        <Text style={styles.footerText}>
          By signing in, you agree to our{' '}
          <Text style={styles.inlineLink} onPress={() => router.push('/terms' as any)}>
            Terms
          </Text>{' '}
          and{' '}
          <Text style={styles.inlineLink} onPress={() => router.push('/privacy' as any)}>
            Privacy Policy
          </Text>
        </Text>
      </View>
    </ScrollView>
  );
}


  const createStyles = (theme: any) => StyleSheet.create({
    container: {
      flexGrow: 1,
      justifyContent: 'center',
      paddingHorizontal: 18,
      paddingVertical: 28,
      backgroundColor: theme.colors.background,
    },
    bgGradient: {
      ...StyleSheet.absoluteFillObject,
      backgroundColor: theme.colors.background,
    },
    orbTopLeft: {
      position: 'absolute',
      top: 64,
      left: -18,
      width: 210,
      height: 210,
      borderRadius: 999,
      backgroundColor: theme.colors.glowOne || theme.colors.softBg,
      opacity: 0.42,
    },
    orbBottomRight: {
      position: 'absolute',
      bottom: 58,
      right: -24,
      width: 250,
      height: 250,
      borderRadius: 999,
      backgroundColor: theme.colors.glowTwo || theme.colors.softPurple,
      opacity: 0.34,
    },
    orbCenter: {
      position: 'absolute',
      top: '38%',
      alignSelf: 'center',
      width: 170,
      height: 170,
      borderRadius: 999,
      backgroundColor: theme.colors.glowThree || theme.colors.muted,
      opacity: 0.22,
    },
    content: {
      zIndex: 1,
      width: '100%',
      maxWidth: 430,
      alignSelf: 'center',
    },
    header: {
      alignItems: 'center',
      marginBottom: 18,
    },
    logoWrap: {
      width: 66,
      height: 66,
      borderRadius: 24,
      backgroundColor: theme.colors.card,
      borderWidth: 1,
      borderColor: theme.colors.borderGlass || theme.colors.border,
      justifyContent: 'center',
      alignItems: 'center',
      marginBottom: 14,
      shadowColor: theme.colors.primary,
      shadowOpacity: 0.10,
      shadowRadius: 16,
      shadowOffset: { width: 0, height: 8 },
      elevation: 3,
    },
    title: {
      fontSize: 32,
      fontWeight: '800',
      color: theme.colors.foreground,
      marginBottom: 5,
      textAlign: 'center',
      letterSpacing: -0.4,
    },
    subtitle: {
      fontSize: 14,
      color: theme.colors.mutedForeground,
      textAlign: 'center',
      fontWeight: '500',
    },
    card: {
      backgroundColor: theme.colors.card,
      borderRadius: 24,
      padding: 20,
      borderWidth: 1,
      borderColor: theme.colors.borderGlass || theme.colors.border,
      shadowColor: theme.colors.shadowColor || theme.colors.primary,
      shadowOpacity: 0.08,
      shadowRadius: 18,
      shadowOffset: { width: 0, height: 10 },
      elevation: 3,
    },
    fieldWrap: {
      marginBottom: 14,
    },
    label: {
      fontSize: 12,
      color: theme.colors.foreground,
      marginBottom: 7,
      fontWeight: '700',
      letterSpacing: 0.1,
    },
    inputWrap: {
      minHeight: 50,
      borderRadius: 15,
      backgroundColor: theme.colors.inputBackground || theme.colors.softBg,
      borderWidth: 1,
      borderColor: theme.colors.borderGlass || theme.colors.border,
      paddingHorizontal: 14,
      flexDirection: 'row',
      alignItems: 'center',
      gap: 10,
    },
    input: {
      flex: 1,
      fontSize: 14,
      color: theme.colors.foreground,
      paddingVertical: 0,
    },
    rowBetween: {
      marginTop: 2,
      marginBottom: 18,
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      gap: 10,
    },
    rememberRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 8,
    },
    softCheckbox: {
      width: 22,
      height: 22,
      borderRadius: 8,
      borderWidth: 1,
      borderColor: theme.colors.border,
      backgroundColor: theme.colors.inputBackground || theme.colors.card,
      justifyContent: 'center',
      alignItems: 'center',
    },
    softCheckboxActive: {
      backgroundColor: theme.colors.primary,
      borderColor: theme.colors.primary,
    },
    rememberText: {
      fontSize: 13,
      color: theme.colors.mutedForeground,
      fontWeight: '600',
    },
    linkText: {
      fontSize: 13,
      color: theme.colors.primary,
      fontWeight: '700',
    },
    signInButton: {
      minHeight: 50,
      borderRadius: 16,
      backgroundColor: theme.colors.primary,
      justifyContent: 'center',
      alignItems: 'center',
      flexDirection: 'row',
      gap: 8,
      shadowColor: theme.colors.primary,
      shadowOpacity: 0.16,
      shadowRadius: 12,
      shadowOffset: { width: 0, height: 7 },
      elevation: 4,
    },
    signInButtonDisabled: {
      opacity: 0.68,
    },
    signInText: {
      fontSize: 14,
      fontWeight: '800',
      color: theme.colors.white,
    },
    dividerWrap: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 10,
      marginVertical: 16,
    },
    dividerLine: {
      flex: 1,
      height: 1,
      backgroundColor: theme.colors.borderGlass || theme.colors.border,
    },
    dividerText: {
      fontSize: 12,
      color: theme.colors.mutedForeground,
      fontWeight: '600',
    },
    socialRow: {
      alignItems: 'center',
      justifyContent: 'center',
    },
    socialButton: {
      width: '100%',
      minHeight: 50,
      borderRadius: 16,
      backgroundColor: theme.colors.inputBackground || theme.colors.card,
      borderWidth: 1,
      borderColor: theme.colors.borderGlass || theme.colors.border,
      justifyContent: 'center',
      alignItems: 'center',
      flexDirection: 'row',
      gap: 9,
    },
    socialIcon: {
      width: 22,
      height: 22,
      borderRadius: 11,
      textAlign: 'center',
      textAlignVertical: 'center',
      fontSize: 14,
      fontWeight: '900',
      color: theme.colors.primary,
      backgroundColor: theme.colors.softBg,
      overflow: 'hidden',
    },
    socialText: {
      fontSize: 13,
      color: theme.colors.foreground,
      fontWeight: '700',
    },
    signupWrap: {
      marginTop: 16,
      flexDirection: 'row',
      justifyContent: 'center',
      flexWrap: 'wrap',
    },
    signupText: {
      fontSize: 13,
      color: theme.colors.mutedForeground,
    },
    linkTextBold: {
      fontSize: 13,
      color: theme.colors.primary,
      fontWeight: '800',
    },
    footerText: {
      marginTop: 16,
      textAlign: 'center',
      alignSelf: 'center',
      fontSize: 12,
      lineHeight: 18,
      color: theme.colors.mutedForeground,
      paddingHorizontal: 24,
      maxWidth: 380,
    },
    inlineLink: {
      color: theme.colors.primary,
      fontWeight: '700',
      textDecorationLine: 'underline',
    },
  });
