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
import { apiFetch } from '../lib/api';

import { useTheme } from '@/theme/ThemeContext';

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
      paddingHorizontal: 20,
      paddingTop: 40,
      paddingBottom: 140,
    },

    blob: {
      position: 'absolute',
      borderRadius: 999,
      opacity: 0.22,
    },
    blobOne: {
      top: 120,
      left: -70,
      width: 200,
      height: 200,
      backgroundColor: theme.colors.glowOne || theme.colors.primary,
    },
    blobTwo: {
      bottom: 90,
      right: -90,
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
      alignSelf: 'flex-start',
      gap: 6,
      marginBottom: 14,
      zIndex: 2,
    },
    backTopText: {
      color: theme.colors.foreground,
      fontSize: 13,
      fontWeight: '700',
    },

    cardWrap: {
      borderRadius: 28,
      padding: 22,
      backgroundColor: theme.colors.card,
      borderWidth: 1,
      borderColor: theme.colors.border,
      shadowColor: theme.colors.primary,
      shadowOpacity: 0.14,
      shadowRadius: 18,
      shadowOffset: { width: 0, height: 10 },
      elevation: 8,
      zIndex: 2,
    },

    header: {
      alignItems: 'center',
      marginBottom: 18,
    },

    iconBox: {
      width: 70,
      height: 70,
      borderRadius: 24,
      alignItems: 'center',
      justifyContent: 'center',
      marginBottom: 12,
      shadowColor: theme.colors.primary,
      shadowOpacity: 0.24,
      shadowRadius: 12,
      shadowOffset: { width: 0, height: 6 },
      elevation: 6,
    },

    title: {
      fontSize: 26,
      fontWeight: '900',
      color: theme.colors.foreground,
      textAlign: 'center',
    },

    subtitle: {
      marginTop: 6,
      fontSize: 13,
      lineHeight: 19,
      textAlign: 'center',
      color: theme.colors.mutedForeground || theme.colors.muted,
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
      minHeight: 48,
      paddingVertical: 12,
      color: theme.colors.foreground,
      fontSize: 15,
    },

    primaryButton: {
      marginTop: 18,
      borderRadius: 16,
      overflow: 'hidden',
    },

    buttonGradient: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      minHeight: 50,
      paddingVertical: 14,
      gap: 6,
    },

    primaryButtonText: {
      color: theme.colors.white || '#fff',
      fontWeight: '800',
      fontSize: 15,
    },

    pressed: {
      transform: [{ scale: 0.97 }],
      opacity: 0.92,
    },

    disabled: {
      opacity: 0.5,
    },
  });

export default function SignupContent() {
  const { theme } = useTheme();
  const styles = useMemo(() => createStyles(theme), [theme]);

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const handleSignup = async () => {
    try {
      const username = email
        .trim()
        .split('@')[0]
        .toLowerCase()
        .replace(/[^a-z0-9_]/g, '');

      const res = await apiFetch('/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: name.trim(),
          username,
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
          <View style={styles.header}>
            <LinearGradient
              colors={[theme.colors.primary, theme.colors.secondary]}
              style={styles.iconBox}
            >
              <Ionicons
                name="person-add-outline"
                size={34}
                color={theme.colors.white || '#fff'}
              />
            </LinearGradient>

            <Text style={styles.title}>Create Account</Text>

            <Text style={styles.subtitle}>
              Start your Koibito journey ✨
            </Text>
          </View>

          <Text style={styles.label}>Name</Text>

          <View style={styles.inputWrap}>
            <Ionicons
              name="person-outline"
              size={20}
              color={theme.colors.mutedForeground || theme.colors.muted}
              style={styles.inputIcon}
            />

            <TextInput
              value={name}
              onChangeText={setName}
              placeholder="Liv"
              placeholderTextColor={theme.colors.muted}
              autoCapitalize="words"
              autoCorrect={false}
              style={styles.input}
            />
          </View>

          <Text style={styles.label}>Email</Text>

          <View style={styles.inputWrap}>
            <Ionicons
              name="mail-outline"
              size={20}
              color={theme.colors.mutedForeground || theme.colors.muted}
              style={styles.inputIcon}
            />

            <TextInput
              value={email}
              onChangeText={setEmail}
              placeholder="you@example.com"
              placeholderTextColor={theme.colors.muted}
              autoCapitalize="none"
              keyboardType="email-address"
              autoCorrect={false}
              style={styles.input}
            />
          </View>

          <Text style={styles.label}>Password</Text>

          <View style={styles.inputWrap}>
            <Ionicons
              name="lock-closed-outline"
              size={20}
              color={theme.colors.mutedForeground || theme.colors.muted}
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
              (!name || !email || !password) && styles.disabled,
            ]}
            onPress={handleSignup}
            disabled={!name || !email || !password}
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