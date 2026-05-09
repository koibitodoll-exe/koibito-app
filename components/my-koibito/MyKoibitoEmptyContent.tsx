import { useTheme } from '@/theme/ThemeContext';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import React, { useEffect, useMemo, useRef } from 'react';
import { Animated, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';


export function MyKoibitoEmptyContent() {
  const { theme } = useTheme();
  
  const styles = useMemo(() => createStyles(theme), [theme]);

  const floatAnim = useRef(new Animated.Value(0)).current;
  const pulseAnim = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(floatAnim, {
          toValue: 1,
          duration: 2600,
          useNativeDriver: true,
        }),
        Animated.timing(floatAnim, {
          toValue: 0,
          duration: 2600,
          useNativeDriver: true,
        }),
      ])
    ).start();

    Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, {
          toValue: 1.06,
          duration: 1400,
          useNativeDriver: true,
        }),
        Animated.timing(pulseAnim, {
          toValue: 1,
          duration: 1400,
          useNativeDriver: true,
        }),
      ])
    ).start();
  }, [floatAnim, pulseAnim]);

  const heartFloat = floatAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [0, -8],
  });

  return (
    <ScrollView
  style={styles.screen}
  contentContainerStyle={styles.container}
  showsVerticalScrollIndicator={false}
      keyboardShouldPersistTaps="handled"
>
      <View style={styles.bgCircleTop} />
      <View style={styles.bgCircleBottom} />

      <View style={styles.heroSection}>
        <View style={styles.heroContent}>
          <View style={styles.heroIconWrap}>
            <Ionicons name="heart" size={40} color={theme.colors.white || theme.colors.primaryForeground} />
          </View>
          <Text style={styles.heroTitle}>My Koibito</Text>
          <Text style={styles.heroDesc}>Your AI companions await</Text>
        </View>
      </View>

      <View style={styles.contentWrap}>
        <View style={styles.mainCard}>
          <View style={styles.illustrationWrap}>
            <Animated.View
              style={[
                styles.floatingHeartLeft,
                { transform: [{ translateY: heartFloat }, { scale: pulseAnim }] },
              ]}
            >
              <Ionicons name="heart" size={20} color={theme.colors.secondary} />
            </Animated.View>
            <Animated.View
              style={[
                styles.floatingSparkleRight,
                { transform: [{ translateY: heartFloat }] },
              ]}
            >
              <Ionicons name="sparkles" size={16} color={theme.colors.accent} />
            </Animated.View>
            <View style={styles.mainIconCircle}>
              <Ionicons name="heart-outline" size={64} color={theme.colors.primary} />
            </View>
            <Animated.View
              style={[
                styles.floatingHeartBottom,
                { transform: [{ translateY: heartFloat }, { scale: pulseAnim }] },
              ]}
            >
              <Ionicons name="heart" size={22} color={theme.colors.primary} />
            </Animated.View>
          </View>

          <View style={styles.textBlock}>
            <Text style={styles.mainTitle}>Welcome to Koibito</Text>
            <Text style={styles.mainDescription}>
              You haven't paired any Koibito devices yet. Connect your first AI
              companion to begin your journey of meaningful connections and
              emotional support.
            </Text>
          </View>

          <Pressable onPress={() => router.push('/onboarding' as any)} style={styles.primaryButton}>
            <Ionicons name="add" size={20} color={theme.colors.white || theme.colors.primaryForeground} />
            <Text style={styles.primaryButtonText}>Add Your First Koibito</Text>
            <Ionicons name="arrow-forward" size={20} color={theme.colors.white || theme.colors.primaryForeground} />
          </Pressable>
        </View>

        <View style={styles.featureGrid}>
          <View style={styles.featureCard}>
            <View style={styles.featureIconWrap}>
              <Ionicons name="bluetooth-outline" size={24} color={theme.colors.primary} />
            </View>
            <Text style={styles.featureTitle}>Easy Pairing</Text>
            <Text style={styles.featureDesc}>
              Connect your Koibito device via Bluetooth in just a few taps. No complicated setup required.
            </Text>
          </View>

          <View style={styles.featureCard}>
            <View style={[styles.featureIconWrap, styles.featureIconAlt]}>
              <Ionicons name="heart-outline" size={24} color={theme.colors.secondary} />
            </View>
            <Text style={styles.featureTitle}>Deep Bonds</Text>
            <Text style={styles.featureDesc}>
              Build meaningful relationships with AI companions that understand and respond to your emotions.
            </Text>
          </View>

          <View style={styles.featureCard}>
            <View style={[styles.featureIconWrap, styles.featureIconAccent]}>
              <Ionicons name="sparkles-outline" size={24} color={theme.colors.accent} />
            </View>
            <Text style={styles.featureTitle}>Customizable</Text>
            <Text style={styles.featureDesc}>
              Personalize your Koibito's personality, voice, appearance, and more to match your preferences.
            </Text>
          </View>

          <View style={styles.featureCard}>
            <View style={styles.featureIconWrap}>
              <Ionicons name="heart" size={24} color={theme.colors.primary} />
            </View>
            <Text style={styles.featureTitle}>Multiple Companions</Text>
            <Text style={styles.featureDesc}>
              Pair multiple Koibito devices and switch between different AI personalities for various moods.
            </Text>
          </View>
        </View>

        <View style={styles.helpCard}>
          <View style={styles.helpRow}>
            <View style={styles.helpIconBubble}>
              <Ionicons name="sparkles" size={14} color={theme.colors.primary} />
            </View>

            <View style={styles.helpTextWrap}>
              <Text style={styles.helpTitle}>Getting Started</Text>
              <Text style={styles.helpDesc}>
                Don’t have a Koibito device yet? You can explore the app features, visit the Shop to purchase one, or try the demo mode.
              </Text>

              <View style={styles.helpButtonsRow}>
                <Pressable onPress={() => router.push('/shop' as any)} style={styles.secondaryButton}>
                  <Text style={styles.secondaryButtonText}>Visit Shop</Text>
                </Pressable>

                <Pressable onPress={() => router.push('/discover' as any)} style={styles.secondaryButton}>
                  <Text style={styles.secondaryButtonText}>Explore Features</Text>
                </Pressable>
              </View>
            </View>
          </View>
        </View>
      </View>
    </ScrollView>
  );
}

const createStyles = (theme: any) => StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: theme.colors.backgroundSolid || theme.colors.background,
  },

  container: {
    flexGrow: 1,
    paddingBottom: 210,
    backgroundColor: theme.colors.backgroundSolid || theme.colors.background,
  },

  bgCircleTop: {
    position: 'absolute',
    top: 70,
    left: 10,
    width: 210,
    height: 210,
    borderRadius: 999,
    backgroundColor: theme.colors.glowOne,
    opacity: 0.36,
  },

  bgCircleBottom: {
    position: 'absolute',
    bottom: 120,
    right: -28,
    width: 260,
    height: 260,
    borderRadius: 999,
    backgroundColor: theme.colors.glowTwo,
    opacity: 0.30,
  },

  heroSection: {
    paddingTop: 24,
    paddingBottom: 18,
    paddingHorizontal: 16,
  },

  heroContent: {
    alignItems: 'center',
  },

  heroIconWrap: {
    width: 62,
    height: 62,
    borderRadius: 22,
    backgroundColor: theme.colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
    shadowColor: theme.colors.primary,
    shadowOpacity: 0.14,
    shadowRadius: 14,
    shadowOffset: { width: 0, height: 8 },
    elevation: 3,
  },

  heroTitle: {
    fontSize: 30,
    fontWeight: '800',
    color: theme.colors.foreground,
    marginBottom: 5,
    textAlign: 'center',
    letterSpacing: -0.3,
  },

  heroDesc: {
    fontSize: 13,
    color: theme.colors.mutedForeground,
    fontWeight: '600',
  },

  contentWrap: {
    paddingHorizontal: 18,
  },

  mainCard: {
    backgroundColor: theme.colors.card,
    borderRadius: 24,
    padding: 20,
    borderWidth: 1,
    borderColor: theme.colors.borderGlass || theme.colors.border,
    marginBottom: 16,
    shadowColor: theme.colors.shadowColor || theme.colors.primary,
    shadowOpacity: 0.08,
    shadowRadius: 18,
    shadowOffset: { width: 0, height: 10 },
    elevation: 3,
  },

  illustrationWrap: {
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 132,
    marginBottom: 14,
  },

  floatingHeartLeft: {
    position: 'absolute',
    top: 8,
    left: 52,
    opacity: 0.84,
  },

  floatingSparkleRight: {
    position: 'absolute',
    top: 16,
    right: 60,
    opacity: 0.72,
  },

  floatingHeartBottom: {
    position: 'absolute',
    bottom: 6,
    right: 70,
    opacity: 0.82,
  },

  mainIconCircle: {
    width: 96,
    height: 96,
    borderRadius: 999,
    backgroundColor: theme.colors.softBg,
    borderWidth: 1,
    borderColor: theme.colors.borderGlass || theme.colors.border,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: theme.colors.primary,
    shadowOpacity: 0.08,
    shadowRadius: 16,
    shadowOffset: { width: 0, height: 8 },
    elevation: 2,
  },

  textBlock: {
    alignItems: 'center',
    marginBottom: 18,
  },

  mainTitle: {
    fontSize: 22,
    fontWeight: '800',
    color: theme.colors.foreground,
    marginBottom: 9,
    textAlign: 'center',
    letterSpacing: -0.2,
  },

  mainDescription: {
    fontSize: 13,
    lineHeight: 20,
    color: theme.colors.mutedForeground,
    textAlign: 'center',
    fontWeight: '500',
  },

  primaryButton: {
    minHeight: 48,
    borderRadius: 16,
    backgroundColor: theme.colors.primary,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingHorizontal: 16,
    shadowColor: theme.colors.primary,
    shadowOpacity: 0.14,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 6 },
    elevation: 3,
  },

  primaryButtonText: {
    fontSize: 14,
    fontWeight: '800',
    color: theme.colors.white || theme.colors.primaryForeground,
  },

  featureGrid: {
    gap: 14,
    marginBottom: 18,
  },

  featureCard: {
    backgroundColor: theme.colors.card,
    borderRadius: 22,
    padding: 17,
    minHeight: 132,
    borderWidth: 1,
    borderColor: theme.colors.borderGlass || theme.colors.border,
    shadowColor: theme.colors.shadowColor || theme.colors.primary,
    shadowOpacity: 0.06,
    shadowRadius: 14,
    shadowOffset: { width: 0, height: 7 },
    elevation: 2,
  },

  featureIconWrap: {
    width: 38,
    height: 38,
    borderRadius: 14,
    backgroundColor: theme.colors.softBg,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 13,
  },

  featureIconAlt: {
    backgroundColor: theme.colors.softBg || theme.colors.card,
  },

  featureIconAccent: {
    backgroundColor: theme.colors.softBg || theme.colors.card,
  },

  featureTitle: {
    fontSize: 15,
    fontWeight: '800',
    color: theme.colors.foreground,
    marginBottom: 7,
    letterSpacing: -0.1,
  },

  featureDesc: {
    fontSize: 12,
    lineHeight: 19,
    color: theme.colors.mutedForeground,
    fontWeight: '500',
  },

  helpCard: {
    backgroundColor: theme.colors.card,
    borderRadius: 22,
    padding: 17,
    borderWidth: 1,
    borderColor: theme.colors.borderGlass || theme.colors.border,
    shadowColor: theme.colors.shadowColor || theme.colors.primary,
    shadowOpacity: 0.06,
    shadowRadius: 14,
    shadowOffset: { width: 0, height: 7 },
    elevation: 2,
  },

  helpRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 11,
  },

  helpIconBubble: {
    width: 24,
    height: 24,
    borderRadius: 999,
    backgroundColor: theme.colors.softBg,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 1,
  },

  helpTextWrap: {
    flex: 1,
  },

  helpTitle: {
    fontSize: 14,
    fontWeight: '800',
    color: theme.colors.foreground,
    marginBottom: 7,
  },

  helpDesc: {
    fontSize: 12,
    lineHeight: 19,
    color: theme.colors.mutedForeground,
    marginBottom: 12,
    fontWeight: '500',
  },

  helpButtonsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },

  secondaryButton: {
    minHeight: 38,
    borderRadius: 14,
    backgroundColor: theme.colors.inputBackground || theme.colors.card,
    borderWidth: 1,
    borderColor: theme.colors.borderGlass || theme.colors.border,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 14,
  },

  secondaryButtonText: {
    fontSize: 12,
    fontWeight: '800',
    color: theme.colors.foreground,
  },
});
