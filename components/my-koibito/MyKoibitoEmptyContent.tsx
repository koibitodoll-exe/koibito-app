import { useTheme } from '@/theme/ThemeContext';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import React, { useMemo } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';


export function MyKoibitoEmptyContent() {
  const { theme } = useTheme();
  
  const styles = useMemo(() => createStyles(theme), [theme]);
  return (
    <ScrollView
  style={styles.screen}
  contentContainerStyle={styles.container}
  showsVerticalScrollIndicator={false}
>
      <View style={styles.bgCircleTop} />
      <View style={styles.bgCircleBottom} />

      <View style={styles.heroSection}>
        <View style={styles.heroContent}>
          <View style={styles.heroIconWrap}>
            <Ionicons name="heart" size={40} color={theme.colors.white} />
          </View>
          <Text style={styles.heroTitle}>My Koibito</Text>
          <Text style={styles.heroDesc}>Your AI companions await</Text>
        </View>
      </View>

      <View style={styles.contentWrap}>
        <View style={styles.mainCard}>
          <View style={styles.illustrationWrap}>
            <View style={styles.floatingHeartLeft}>
              <Ionicons name="heart" size={24} color={theme.colors.secondary} />
            </View>
            <View style={styles.floatingSparkleRight}>
              <Ionicons name="sparkles" size={18} color={theme.colors.accent} />
            </View>
            <View style={styles.mainIconCircle}>
              <Ionicons name="heart-outline" size={64} color={theme.colors.primary} />
            </View>
            <View style={styles.floatingHeartBottom}>
              <Ionicons name="heart" size={30} color={theme.colors.primary} />
            </View>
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
            <Ionicons name="add" size={20} color={theme.colors.white} />
            <Text style={styles.primaryButtonText}>Add Your First Koibito</Text>
            <Ionicons name="arrow-forward" size={20} color={theme.colors.white} />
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
  backgroundColor: theme.colors.background || '#F3EDF8',
},
  
  container: { flexGrow: 1, paddingBottom: 120, backgroundColor: theme.colors.background },
  bgCircleTop: {
    position: 'absolute', top: 80, left: 24, width: 220, height: 220,
    borderRadius: 999, backgroundColor: theme.colors.backgroundCircle1,
  },
  bgCircleBottom: {
    position: 'absolute', bottom: 180, right: 20, width: 260, height: 260,
    borderRadius: 999, backgroundColor: theme.colors.backgroundCircle2,
  },
  heroSection: { paddingTop: 32, paddingBottom: 28, paddingHorizontal: 16 },
  heroContent: { alignItems: 'center' },
  heroIconWrap: {
    width: 80, height: 80, borderRadius: 999, backgroundColor: theme.colors.primary,
    justifyContent: 'center', alignItems: 'center', marginBottom: 18,
  },
  heroTitle: { fontSize: 36, fontWeight: '800', color: theme.colors.primary, marginBottom: 8 },
  heroDesc: { fontSize: 16, color: theme.colors.mutedForeground },
  contentWrap: { paddingHorizontal: 16 },
  mainCard: {
    backgroundColor: theme.colors.card, borderRadius: 28, padding: 24,
    borderWidth: 1, borderColor: theme.colors.border, marginBottom: 20,
  },
  illustrationWrap: {
    alignItems: 'center', justifyContent: 'center', minHeight: 170, marginBottom: 20,
  },
  floatingHeartLeft: { position: 'absolute', top: 10, left: 28 },
  floatingSparkleRight: { position: 'absolute', top: 20, right: 30 },
  floatingHeartBottom: { position: 'absolute', bottom: 8, right: 44 },
  mainIconCircle: {
    width: 128, height: 128, borderRadius: 999, backgroundColor: theme.colors.softBg,
    borderWidth: 4, borderColor: theme.colors.white, justifyContent: 'center', alignItems: 'center',
  },
  textBlock: { alignItems: 'center', marginBottom: 24 },
  mainTitle: {
    fontSize: 28, fontWeight: '800', color: theme.colors.primary, marginBottom: 12, textAlign: 'center',
  },
  mainDescription: { fontSize: 14, lineHeight: 22, color: theme.colors.mutedForeground, textAlign: 'center' },
  primaryButton: {
    minHeight: 54, borderRadius: 18, backgroundColor: theme.colors.primary,
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10, paddingHorizontal: 18,
  },
  primaryButtonText: { fontSize: 15, fontWeight: '700', color: theme.colors.white },
  featureGrid: { gap: 14, marginBottom: 20 },
  featureCard: {
    backgroundColor: theme.colors.card, borderRadius: 22, padding: 18,
    borderWidth: 1, borderColor: theme.colors.border,
  },
  featureIconWrap: {
    width: 48, height: 48, borderRadius: 14, backgroundColor: theme.colors.softBg,
    justifyContent: 'center', alignItems: 'center', marginBottom: 14,
  },
  featureIconAlt: { backgroundColor: theme.colors.softPurple },
  featureIconAccent: { backgroundColor: theme.colors.selectedBg },
  featureTitle: { fontSize: 17, fontWeight: '700', color: theme.colors.foreground, marginBottom: 8 },
  featureDesc: { fontSize: 13, lineHeight: 20, color: theme.colors.mutedForeground },
  helpCard: {
    backgroundColor: theme.colors.muted, borderRadius: 22, padding: 18,
    borderWidth: 1, borderColor: theme.colors.softBg,
  },
  helpRow: { flexDirection: 'row', alignItems: 'flex-start', gap: 12 },
  helpIconBubble: {
    width: 24, height: 24, borderRadius: 999, backgroundColor: theme.colors.softBg,
    justifyContent: 'center', alignItems: 'center', marginTop: 2,
  },
  helpTextWrap: { flex: 1 },
  helpTitle: { fontSize: 15, fontWeight: '700', color: theme.colors.primary, marginBottom: 8 },
  helpDesc: { fontSize: 13, lineHeight: 20, color: theme.colors.mutedForeground, marginBottom: 12 },
  helpButtonsRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  secondaryButton: {
    minHeight: 40, borderRadius: 14, backgroundColor: theme.colors.white,
    borderWidth: 1, borderColor: theme.colors.border, justifyContent: 'center', alignItems: 'center', paddingHorizontal: 14,
  },
  secondaryButtonText: { fontSize: 13, fontWeight: '600', color: theme.colors.foreground },
});