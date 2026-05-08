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

// ✅ FIX: createStyles defined BEFORE usage
const createStyles = (theme: any) =>
  StyleSheet.create({
    root: {
      flex: 1,
      backgroundColor:
        theme.colors.backgroundSolid || theme.colors.background,
    },
    scrollContent: {
      flexGrow: 1,
      justifyContent: 'center',
      padding: 20,
    },

    // glow blobs
    blob: {
      position: 'absolute',
      borderRadius: 999,
      opacity: 0.2,
    },
    blobOne: {
      top: 120,
      width: 200,
      height: 200,
      backgroundColor: theme.colors.glowOne || theme.colors.primary,
    },
    blobTwo: {
      bottom: 100,
      width: 240,
      height: 240,
      backgroundColor: theme.colors.glowTwo || theme.colors.secondary,
    },
    blobThree: {
      top: 300,
      right: -40,
      width: 180,
      height: 180,
      backgroundColor: theme.colors.glowThree || theme.colors.primary,
    },

    backTop: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 6,
      marginBottom: 12,
    },
    backTopText: {
      color:
        theme.colors.mutedForeground || theme.colors.muted,
      fontSize: 13,
    },

    cardWrap: {
      borderRadius: 28,
      padding: 20,
      backgroundColor: theme.colors.card,
      borderWidth: 1,
      borderColor: theme.colors.border,
    },

    header: {
      alignItems: 'center',
      marginBottom: 16,
    },
    iconBox: {
      width: 70,
      height: 70,
      borderRadius: 24,
      alignItems: 'center',
      justifyContent: 'center',
      marginBottom: 10,
    },

    title: {
      fontSize: 26,
      fontWeight: '900',
      color: theme.colors.primary,
    },
    subtitle: {
      marginTop: 6,
      fontSize: 13,
      textAlign: 'center',
      color:
        theme.colors.mutedForeground || theme.colors.muted,
    },

    label: {
      marginTop: 10,
      marginBottom: 6,
      fontSize: 13,
      fontWeight: '700',
      color: theme.colors.foreground,
    },

    inputWrap: {
      flexDirection: 'row',
      alignItems: 'center',
      borderRadius: 14,
      paddingHorizontal: 12,
      backgroundColor:
        theme.colors.inputBackground || theme.colors.card,
      borderWidth: 1,
      borderColor: theme.colors.border,
    },

    inputIcon: {
      marginRight: 8,
    },

    input: {
      flex: 1,
      paddingVertical: 12,
      color: theme.colors.foreground,
    },

    primaryButton: {
      marginTop: 16,
      borderRadius: 16,
      overflow: 'hidden',
    },

    buttonGradient: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      paddingVertical: 14,
      gap: 6,
    },

    primaryButtonText: {
      color: '#fff',
      fontWeight: '800',
    },

    pressed: {
      transform: [{ scale: 0.97 }],
    },

    disabled: {
      opacity: 0.5,
    },
  });

export default function SignupContent() {
  const { theme } = useTheme();
  const styles = useMemo(() => createStyles(theme), [theme]);

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const handleSignup = async () => {
    try {
      const res = await fetch(`${API_BASE_URL}/auth/signup`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: email.trim().toLowerCase(),
          password,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data?.message || 'Signup failed');
      }

      router.replace('/login' as any);
    } catch (err: any) {
      console.log('Signup error:', err.message);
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
          colors={[theme.colors.primary, theme.colors.secondary]}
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
            color={
              theme.colors.mutedForeground || theme.colors.muted
            }
          />
          <Text style={styles.backTopText}>Back to login</Text>
        </Pressable>

        <View style={styles.cardWrap}>
          <View style={styles.header}>
            <LinearGradient
              colors={[theme.colors.primary, theme.colors.secondary]}
              style={styles.iconBox}
            >
              <Ionicons name="person-add-outline" size={34} color="#fff" />
            </LinearGradient>

            <Text style={styles.title}>Create Account</Text>
            <Text style={styles.subtitle}>
              Start your Koibito journey ✨
            </Text>
          </View>

          <Text style={styles.label}>Email</Text>
          <View style={styles.inputWrap}>
            <Ionicons
              name="mail-outline"
              size={20}
              color={theme.colors.muted}
              style={styles.inputIcon}
            />
            <TextInput
              value={email}
              onChangeText={setEmail}
              placeholder="you@example.com"
              placeholderTextColor={theme.colors.muted}
              autoCapitalize="none"
              style={styles.input}
            />
          </View>

          <Text style={styles.label}>Password</Text>
          <View style={styles.inputWrap}>
            <Ionicons
              name="lock-closed-outline"
              size={20}
              color={theme.colors.muted}
              style={styles.inputIcon}
            />
            <TextInput
              value={password}
              onChangeText={setPassword}
              placeholder="••••••••"
              placeholderTextColor={theme.colors.muted}
              secureTextEntry
              style={styles.input}
            />
          </View>

          <Pressable
            style={({ pressed }) => [
              styles.primaryButton,
              pressed && styles.pressed,
              (!email || !password) && styles.disabled,
            ]}
            onPress={handleSignup}
            disabled={!email || !password}
          >
            <LinearGradient
              colors={[theme.colors.primary, theme.colors.secondary]}
              style={styles.buttonGradient}
            >
              <Text style={styles.primaryButtonText}>
                Create Account
              </Text>
            </LinearGradient>
          </Pressable>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}