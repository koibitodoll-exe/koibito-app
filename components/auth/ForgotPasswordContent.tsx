import { API_BASE_URL } from '@/config/api';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import React, { useMemo, useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';

import { useTheme } from '@/theme/ThemeContext';

export default function ForgotPasswordContent() {
  const { theme } = useTheme();
  const styles = useMemo(() => createStyles(theme), [theme]);

  const [email, setEmail] = useState('');
  const [isSubmitted, setIsSubmitted] = useState(false);

  const handleSubmit = async () => {
    try {
      const cleanEmail = email.trim().toLowerCase();

      const res = await fetch(`${API_BASE_URL}/auth/forgot-password`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: cleanEmail }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data?.message || 'Failed to send reset link');
      }

      setIsSubmitted(true);
    } catch (err: any) {
      console.log('Reset error:', err.message);
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.root}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
      >
        <LinearGradient
          colors={[
            theme.colors.backgroundSolid || theme.colors.background,
            theme.colors.backgroundSolid || theme.colors.background,
          ]}
          style={StyleSheet.absoluteFill}
        />

        <View style={[styles.blob, styles.blobOne]} />
        <View style={[styles.blob, styles.blobTwo]} />
        <View style={[styles.blob, styles.blobThree]} />

        <Pressable
          style={styles.backTop}
          onPress={() => router.replace('/login' as any)}
        >
          <Ionicons
            name="arrow-back"
            size={17}
            color={theme.colors.foreground}
          />
          <Text style={styles.backTopText}>Back to login</Text>
        </Pressable>

        <View style={styles.cardWrap}>
          {!isSubmitted ? (
            <>
              <View style={styles.header}>
                <LinearGradient
                  colors={[theme.colors.primary, theme.colors.secondary]}
                  style={styles.iconBox}
                >
                  <Ionicons
                    name="mail-outline"
                    size={34}
                    color={theme.colors.white || '#fff'}
                  />
                </LinearGradient>

                <Text style={styles.title}>Forgot Password?</Text>
                <Text style={styles.subtitle}>
                  No worries! Enter your email and we'll send you reset instructions
                </Text>
              </View>

              <View style={styles.card}>
                <Text style={styles.label}>Email Address</Text>

                <View style={styles.inputWrap}>
                  <Ionicons
                    name="mail-outline"
                    size={21}
                    color={theme.colors.mutedForeground || theme.colors.muted}
                    style={styles.inputIcon}
                  />

                  <TextInput
                    value={email}
                    onChangeText={setEmail}
                    placeholder="you@example.com"
                    placeholderTextColor={theme.colors.muted}
                    keyboardType="email-address"
                    autoCapitalize="none"
                    autoCorrect={false}
                    style={styles.input}
                  />
                </View>

                <Pressable
                  style={({ pressed }) => [
                    styles.primaryButton,
                    pressed && styles.pressed,
                    !email.trim() && styles.disabled,
                  ]}
                  disabled={!email.trim()}
                  onPress={handleSubmit}
                >
                  <LinearGradient
                    colors={[theme.colors.primary, theme.colors.secondary]}
                    style={styles.buttonGradient}
                  >
                    <Text style={styles.primaryButtonText}>Send Reset Link</Text>
                    <Ionicons
                      name="send-outline"
                      size={17}
                      color={theme.colors.white || '#fff'}
                    />
                  </LinearGradient>
                </Pressable>
              </View>
            </>
          ) : (
            <>
              <View style={styles.header}>
                <LinearGradient
                  colors={[theme.colors.primary, theme.colors.secondary]}
                  style={styles.iconBox}
                >
                  <Ionicons
                    name="checkmark-circle-outline"
                    size={36}
                    color={theme.colors.white || '#fff'}
                  />
                </LinearGradient>

                <Text style={styles.title}>Check Your Email</Text>
                <Text style={styles.subtitle}>We've sent password reset instructions to</Text>
              </View>

              <View style={styles.card}>
                <View style={styles.emailDisplay}>
                  <Text style={styles.emailText}>{email}</Text>
                </View>

                <View style={styles.instructions}>
                  <Text style={styles.instructionText}>
                    Please check your inbox and click on the reset link to create a new password.
                  </Text>
                  <Text style={styles.instructionText}>The link will expire in 24 hours.</Text>
                </View>

                <Pressable
                  style={({ pressed }) => [styles.secondaryButton, pressed && styles.pressed]}
                  onPress={() => setIsSubmitted(false)}
                >
                  <Text style={styles.secondaryButtonText}>Didn't receive the email? Resend</Text>
                </Pressable>

                <Pressable
                  style={({ pressed }) => [styles.primaryButton, pressed && styles.pressed]}
                  onPress={() => router.replace('/login' as any)}
                >
                  <LinearGradient
                    colors={[theme.colors.primary, theme.colors.secondary]}
                    style={styles.buttonGradient}
                  >
                    <Ionicons
                      name="arrow-back"
                      size={17}
                      color={theme.colors.white || '#fff'}
                    />
                    <Text style={styles.primaryButtonText}>Back to Login</Text>
                  </LinearGradient>
                </Pressable>
              </View>
            </>
          )}

          <View style={styles.helpWrap}>
            <Text style={styles.helpText}>
              Need help?{' '}
              <Text style={styles.helpLink} onPress={() => router.push('/support' as any)}>
                Contact Support
              </Text>
            </Text>
          </View>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const createStyles = (theme: any) =>
  StyleSheet.create({
    root: {
      flex: 1,
      backgroundColor: theme.colors.backgroundSolid || theme.colors.background,
    },
    scrollContent: {
      flexGrow: 1,
      alignItems: 'center',
      paddingHorizontal: 16,
      paddingTop: 80,
      paddingBottom: 140,
    },
    blob: {
      position: 'absolute',
      borderRadius: 999,
      opacity: 0.22,
    },
    blobOne: {
      top: 80,
      left: -80,
      width: 288,
      height: 288,
      backgroundColor: theme.colors.glowOne || theme.colors.primary,
    },
    blobTwo: {
      bottom: 80,
      right: -120,
      width: 384,
      height: 384,
      backgroundColor: theme.colors.glowTwo || theme.colors.secondary,
    },
    blobThree: {
      top: '42%',
      left: '22%',
      width: 256,
      height: 256,
      backgroundColor: theme.colors.glowThree || theme.colors.primary,
    },
    backTop: {
      position: 'absolute',
      top: 24,
      left: 16,
      zIndex: 10,
      flexDirection: 'row',
      alignItems: 'center',
      gap: 8,
    },
    backTopText: {
      color: theme.colors.foreground,
      fontSize: 14,
      fontWeight: '700',
    },
    cardWrap: {
      width: '100%',
      maxWidth: 430,
      zIndex: 5,
    },
    header: {
      alignItems: 'center',
      marginBottom: 28,
    },
    iconBox: {
      width: 64,
      height: 64,
      borderRadius: 24,
      alignItems: 'center',
      justifyContent: 'center',
      marginBottom: 16,
      shadowColor: theme.colors.primary,
      shadowOpacity: 0.28,
      shadowRadius: 12,
      shadowOffset: { width: 0, height: 6 },
      elevation: 6,
    },
    title: {
      fontSize: 34,
      fontWeight: '800',
      color: theme.colors.foreground,
      textAlign: 'center',
      marginBottom: 8,
    },
    subtitle: {
      color: theme.colors.mutedForeground || theme.colors.muted,
      textAlign: 'center',
      fontSize: 15,
      lineHeight: 22,
    },
    card: {
      backgroundColor: theme.colors.card,
      borderRadius: 28,
      padding: 28,
      borderWidth: 1,
      borderColor: theme.colors.border,
      shadowColor: theme.colors.primary,
      shadowOpacity: 0.16,
      shadowRadius: 18,
      shadowOffset: { width: 0, height: 10 },
      elevation: 8,
    },
    label: {
      color: theme.colors.foreground,
      fontSize: 14,
      marginBottom: 8,
      fontWeight: '700',
    },
    inputWrap: {
      position: 'relative',
      marginBottom: 24,
    },
    inputIcon: {
      position: 'absolute',
      left: 16,
      top: 14,
      zIndex: 2,
    },
    input: {
      height: 50,
      borderRadius: 14,
      backgroundColor: theme.colors.inputBackground || theme.colors.card,
      borderWidth: 1,
      borderColor: theme.colors.border,
      paddingLeft: 48,
      paddingRight: 16,
      color: theme.colors.foreground,
      fontSize: 15,
    },
    primaryButton: {
      width: '100%',
      borderRadius: 14,
      overflow: 'hidden',
    },
    buttonGradient: {
      minHeight: 50,
      borderRadius: 14,
      alignItems: 'center',
      justifyContent: 'center',
      flexDirection: 'row',
      gap: 8,
    },
    primaryButtonText: {
      color: theme.colors.white || '#fff',
      fontSize: 15,
      fontWeight: '700',
    },
    secondaryButton: {
      minHeight: 50,
      borderRadius: 14,
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: theme.colors.softButton,
      marginBottom: 14,
    },
    secondaryButtonText: {
      color: theme.colors.primary,
      fontSize: 14,
      fontWeight: '700',
      textAlign: 'center',
    },
    pressed: {
      transform: [{ scale: 0.98 }],
      opacity: 0.9,
    },
    disabled: {
      opacity: 0.55,
    },
    emailDisplay: {
      backgroundColor: theme.colors.softButton,
      borderRadius: 14,
      padding: 16,
      marginBottom: 24,
    },
    emailText: {
      color: theme.colors.foreground,
      fontWeight: '700',
      textAlign: 'center',
      fontSize: 15,
    },
    instructions: {
      gap: 10,
      marginBottom: 24,
    },
    instructionText: {
      color: theme.colors.mutedForeground || theme.colors.muted,
      textAlign: 'center',
      fontSize: 14,
      lineHeight: 21,
    },
    helpWrap: {
      marginTop: 24,
      alignItems: 'center',
    },
    helpText: {
      color: theme.colors.mutedForeground || theme.colors.muted,
      fontSize: 14,
      textAlign: 'center',
    },
    helpLink: {
      color: theme.colors.primary,
      fontWeight: '700',
    },
  });
