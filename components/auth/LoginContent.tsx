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
  Switch,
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
            <Ionicons name="sparkles" size={30} color={theme.colors.mutedForeground || theme.colors.muted} />
          </View>

          <Text style={styles.title}>Welcome Back</Text>
          <Text style={styles.subtitle}>Sign in to continue your journey</Text>
        </View>

        <View style={styles.card}>
          <View style={styles.fieldWrap}>
            <Text style={styles.label}>Email Address</Text>
            <View style={styles.inputWrap}>
              <Ionicons name="mail-outline" size={18} color={theme.colors.muted} />
              <TextInput
                value={email}
                onChangeText={setEmail}
                placeholder="you@example.com"
                placeholderTextColor={theme.colors.muted}
                keyboardType="email-address"
                autoCapitalize="none"
                style={styles.input}
              />
            </View>
          </View>

          <View style={styles.fieldWrap}>
            <Text style={styles.label}>Password</Text>
            <View style={styles.inputWrap}>
              <Ionicons name="lock-closed-outline" size={18} color={theme.colors.muted} />
              <TextInput
                value={password}
                onChangeText={setPassword}
                placeholder="••••••••"
                placeholderTextColor={theme.colors.muted}
                secureTextEntry={!showPassword}
                style={styles.input}
              />
              <Pressable onPress={() => setShowPassword(!showPassword)}>
                <Ionicons
                  name={showPassword ? 'eye-off-outline' : 'eye-outline'}
                  size={18}
                  color={theme.colors.muted}
                />
              </Pressable>
            </View>
          </View>

          <View style={styles.rowBetween}>
            <View style={styles.rememberRow}>
              <Switch
                value={rememberMe}
                onValueChange={setRememberMe}
                trackColor={{ false: theme.colors.mutedForeground || theme.colors.muted, true: theme.colors.primary }}
              />
              <Text style={styles.rememberText}>Remember me</Text>
            </View>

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
              <ActivityIndicator color={theme.colors.mutedForeground || theme.colors.muted} />
            ) : (
              <>
                <Text style={styles.signInText}>Sign In</Text>
                <Ionicons name="heart" size={14} color={theme.colors.mutedForeground || theme.colors.muted} />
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
                  <Text style={styles.socialText}>Google</Text>
                </>
              )}
            </Pressable>

            <Pressable style={styles.socialButton}>
              <Text style={styles.socialIcon}>f</Text>
              <Text style={styles.socialText}>Facebook</Text>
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
      padding: 16,
      backgroundColor: theme.colors.backgroundSolid || theme.colors.background,
    },
    bgGradient: {
      ...StyleSheet.absoluteFillObject,
      backgroundColor: theme.colors.backgroundSolid || theme.colors.background,
    },
    orbTopLeft: {
      position: 'absolute',
      top: 80,
      left: 20,
      width: 220,
      height: 220,
      borderRadius: 999,
      backgroundColor: theme.colors.glowOne || theme.colors.primary,
    },
    orbBottomRight: {
      position: 'absolute',
      bottom: 80,
      right: 20,
      width: 260,
      height: 260,
      borderRadius: 999,
      backgroundColor: theme.colors.glowTwo || theme.colors.secondary,
    },
    orbCenter: {
      position: 'absolute',
      top: '42%',
      alignSelf: 'center',
      width: 180,
      height: 180,
      borderRadius: 999,
      backgroundColor: theme.colors.glowThree || theme.colors.primary,
    },
    content: {
      zIndex: 1,
      width: '100%',
      maxWidth: 460,
      alignSelf: 'center',
    },
    header: {
      alignItems: 'center',
      marginBottom: 24,
    },
    logoWrap: {
      width: 68,
      height: 68,
      borderRadius: 24,
      backgroundColor: theme.colors.primary,
      justifyContent: 'center',
      alignItems: 'center',
      marginBottom: 14,
    },
    title: {
      fontSize: 34,
      fontWeight: '800',
      color: theme.colors.primary,
      marginBottom: 6,
      textAlign: 'center',
    },
    subtitle: {
      fontSize: 14,
      color: theme.colors.muted,
      textAlign: 'center',
    },
    card: {
      backgroundColor: theme.colors.card,
      borderRadius: 28,
      padding: 22,
      borderWidth: 1,
      borderColor: theme.colors.border,
    },
    fieldWrap: {
      marginBottom: 16,
    },
    label: {
      fontSize: 13,
      color: theme.colors.foreground || theme.colors.text,
      marginBottom: 8,
      fontWeight: '600',
    },
    inputWrap: {
      minHeight: 52,
      borderRadius: 16,
      backgroundColor: theme.colors.inputBackground || theme.colors.card,
      borderWidth: 1,
      borderColor: theme.colors.border,
      paddingHorizontal: 14,
      flexDirection: 'row',
      alignItems: 'center',
      gap: 10,
    },
    input: {
      flex: 1,
      fontSize: 14,
      color: theme.colors.foreground || theme.colors.text,
    },
    rowBetween: {
      marginTop: 4,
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
    rememberText: {
      fontSize: 13,
      color: theme.colors.muted,
    },
    linkText: {
      fontSize: 13,
      color: theme.colors.primary,
      fontWeight: '600',
    },
    signInButton: {
      minHeight: 50,
      borderRadius: 16,
      backgroundColor: theme.colors.primary,
      justifyContent: 'center',
      alignItems: 'center',
      flexDirection: 'row',
      gap: 8,
    },
    signInButtonDisabled: {
      opacity: 0.7,
    },
    signInText: {
      fontSize: 14,
      fontWeight: '700',
      color: theme.colors.white,
    },
    dividerWrap: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 10,
      marginVertical: 18,
    },
    dividerLine: {
      flex: 1,
      height: 1,
      backgroundColor: theme.colors.border,
    },
    dividerText: {
      fontSize: 12,
      color: theme.colors.muted,
    },
    socialRow: {
      flexDirection: 'row',
      gap: 12,
    },
    socialButton: {
      flex: 1,
      minHeight: 48,
      borderRadius: 16,
      backgroundColor: theme.colors.inputBackground || theme.colors.card,
      borderWidth: 1,
      borderColor: theme.colors.border,
      justifyContent: 'center',
      alignItems: 'center',
      flexDirection: 'row',
      gap: 8,
    },
    socialIcon: {
      fontSize: 18,
      fontWeight: '800',
      color: theme.colors.foreground || theme.colors.text,
    },
    socialText: {
      fontSize: 13,
      color: theme.colors.foreground || theme.colors.text,
      fontWeight: '600',
    },
    signupWrap: {
      marginTop: 18,
      flexDirection: 'row',
      justifyContent: 'center',
      flexWrap: 'wrap',
    },
    signupText: {
      fontSize: 13,
      color: theme.colors.muted,
    },
    linkTextBold: {
      fontSize: 13,
      color: theme.colors.primary,
      fontWeight: '700',
    },
    footerText: {
      marginTop: 20,
      textAlign: 'center',
      fontSize: 12,
      lineHeight: 18,
      color: theme.colors.muted,
      paddingHorizontal: 10,
    },
    inlineLink: {
      color: theme.colors.primary,
      textDecorationLine: 'underline',
    },
  });