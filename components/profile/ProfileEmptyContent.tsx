import { useTheme } from '@/theme/ThemeContext';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import React, { useMemo } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

export function ProfileEmptyContent() {
  const { theme } = useTheme();
  const styles = useMemo(() => createStyles(theme), [theme]);
  return (
    <ScrollView contentContainerStyle={styles.container} showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled">
      <View style={styles.bgOrbTop} />
      <View style={styles.bgOrbBottom} />

      <View style={styles.heroSection}>
        <View style={styles.heroContent}>
          <View style={styles.heroIconWrap}>
            <Ionicons name="person" size={40} color={theme.colors.white || theme.colors.primaryForeground} />
          </View>
          <Text style={styles.heroTitle}>My Profile</Text>
          <Text style={styles.heroDesc}>Create your unique identity</Text>
        </View>
      </View>

      <View style={styles.contentWrap}>
        <View style={styles.mainCard}>
          <View style={styles.illustrationWrap}>
            <View style={styles.floatSparkleLeft}>
              <Ionicons name="sparkles" size={24} color={theme.colors.primary} />
            </View>

            <View style={styles.floatHeartRight}>
              <Ionicons name="heart" size={20} color={theme.colors.secondary} />
            </View>

            <View style={styles.mainIconCircle}>
              <Ionicons name="person-outline" size={64} color={theme.colors.primary} />
            </View>

            <View style={styles.floatSparkleBottom}>
              <Ionicons name="sparkles" size={28} color={theme.colors.accent || theme.colors.secondary} />
            </View>
          </View>

          <View style={styles.textBlock}>
            <Text style={styles.mainTitle}>Build Your Profile</Text>
            <Text style={styles.mainDescription}>
              Your profile is waiting to be created! Add your personal details,
              customize your persona, earn badges, and express yourself in the
              Koibito community.
            </Text>
          </View>

          <Pressable
            onPress={() => router.push('/edit-persona' as any)}
            style={styles.primaryButton}
          >
            <Ionicons name="create-outline" size={20} color={theme.colors.white || theme.colors.primaryForeground} />
            <Text style={styles.primaryButtonText}>Create My Profile</Text>
            <Ionicons name="arrow-forward" size={20} color={theme.colors.white || theme.colors.primaryForeground} />
          </Pressable>
        </View>

        <View style={styles.featureGrid}>
          <View style={styles.featureCard}>
            <View style={styles.featureIconWrap}>
              <Ionicons name="create-outline" size={24} color={theme.colors.primary} />
            </View>
            <Text style={styles.featureTitle}>Personal Details</Text>
            <Text style={styles.featureDesc}>
              Add your name, birthday, gender, and bio to let others know who you are and what makes you unique.
            </Text>
          </View>

          <View style={styles.featureCard}>
            <View style={[styles.featureIconWrap, styles.featureIconAlt]}>
              <Ionicons name="color-palette-outline" size={24} color={theme.colors.secondary} />
            </View>
            <Text style={styles.featureTitle}>Custom Persona</Text>
            <Text style={styles.featureDesc}>
              Create your unique persona with likes, dislikes, hobbies, and personality traits that define you.
            </Text>
          </View>

          <View style={styles.featureCard}>
            <View style={[styles.featureIconWrap, styles.featureIconAccent]}>
              <Ionicons name="ribbon-outline" size={24} color={theme.colors.accent || theme.colors.secondary} />
            </View>
            <Text style={styles.featureTitle}>Collect Badges</Text>
            <Text style={styles.featureDesc}>
              Earn achievement badges as you interact with Koibito, unlock milestones, and participate in the community.
            </Text>
          </View>

          <View style={styles.featureCard}>
            <View style={styles.featureIconWrap}>
              <Ionicons name="shield-outline" size={24} color={theme.colors.primary} />
            </View>
            <Text style={styles.featureTitle}>Privacy Settings</Text>
            <Text style={styles.featureDesc}>
              Control your profile visibility, manage who can see your details, and keep your information secure.
            </Text>
          </View>
        </View>

        <View style={styles.benefitCard}>
          <View style={styles.benefitRow}>
            <View style={styles.benefitIconBubble}>
              <Ionicons name="sparkles" size={14} color={theme.colors.primary} />
            </View>

            <View style={styles.benefitTextWrap}>
              <Text style={styles.benefitTitle}>Why Create a Profile?</Text>
              <Text style={styles.benefitDesc}>
                A complete profile helps you connect better with your Koibito AI
                companions and other users in the community. Express yourself,
                share your interests, and make meaningful connections.
              </Text>

              <View style={styles.bulletList}>
                <View style={styles.bulletRow}>
                  <View style={[styles.bulletDot, { backgroundColor: theme.colors.primary }]} />
                  <Text style={styles.bulletText}>Let your Koibito AI learn about you better</Text>
                </View>

                <View style={styles.bulletRow}>
                  <View style={[styles.bulletDot, { backgroundColor: theme.colors.secondary }]} />
                  <Text style={styles.bulletText}>Connect with like-minded users</Text>
                </View>

                <View style={styles.bulletRow}>
                  <View style={[styles.bulletDot, { backgroundColor: theme.colors.accent || theme.colors.secondary }]} />
                  <Text style={styles.bulletText}>Unlock personalized features and recommendations</Text>
                </View>
              </View>
            </View>
          </View>
        </View>

        <View style={styles.quickActionsRow}>
          <Pressable onPress={() => router.push('/settings' as any)} style={styles.secondaryButtonWide}>
            <Ionicons name="shield-outline" size={16} color={theme.colors.foreground} />
            <Text style={styles.secondaryButtonWideText}>Privacy Settings</Text>
          </Pressable>

          <Pressable onPress={() => router.push('/discover' as any)} style={styles.secondaryButtonWide}>
            <Ionicons name="sparkles-outline" size={16} color={theme.colors.foreground} />
            <Text style={styles.secondaryButtonWideText}>Explore App</Text>
          </Pressable>
        </View>
      </View>
    </ScrollView>
  );
}

const createStyles = (theme: any) => StyleSheet.create({
  container: {
    paddingBottom: 190,
    backgroundColor: theme.colors.backgroundSolid || theme.colors.background,
  },

  bgOrbTop: {
    position: 'absolute',
    top: 80,
    right: 24,
    width: 220,
    height: 220,
    borderRadius: 999,
    backgroundColor: theme.colors.glowOne,
  },

  bgOrbBottom: {
    position: 'absolute',
    bottom: 180,
    left: 16,
    width: 280,
    height: 280,
    borderRadius: 999,
    backgroundColor: theme.colors.glowTwo,
  },

  heroSection: {
    paddingTop: 32,
    paddingBottom: 24,
    paddingHorizontal: 16,
  },

  heroContent: {
    alignItems: 'center',
  },

  heroIconWrap: {
    width: 80,
    height: 80,
    borderRadius: 999,
    backgroundColor: theme.colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 18,
  },

  heroTitle: {
    fontSize: 36,
    fontWeight: '800',
    color: theme.colors.foreground,
    marginBottom: 8,
  },

  heroDesc: {
    fontSize: 16,
    color: theme.colors.mutedForeground,
  },

  contentWrap: {
    paddingHorizontal: 16,
  },

  mainCard: {
    backgroundColor: theme.colors.card,
    borderRadius: 28,
    padding: 24,
    borderWidth: 1,
    borderColor: theme.colors.border,
    marginBottom: 20,
  },

  illustrationWrap: {
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 170,
    marginBottom: 20,
  },

  floatSparkleLeft: {
    position: 'absolute',
    top: 8,
    left: 26,
  },

  floatHeartRight: {
    position: 'absolute',
    top: 16,
    right: 28,
  },

  floatSparkleBottom: {
    position: 'absolute',
    bottom: 6,
    right: 42,
  },

  mainIconCircle: {
    width: 128,
    height: 128,
    borderRadius: 999,
    backgroundColor: theme.colors.softBg,
    borderWidth: 4,
    borderColor: theme.colors.card,
    justifyContent: 'center',
    alignItems: 'center',
  },

  textBlock: {
    alignItems: 'center',
    marginBottom: 24,
  },

  mainTitle: {
    fontSize: 28,
    fontWeight: '800',
    color: theme.colors.foreground,
    marginBottom: 12,
    textAlign: 'center',
  },

  mainDescription: {
    fontSize: 14,
    lineHeight: 22,
    color: theme.colors.mutedForeground,
    textAlign: 'center',
  },

  primaryButton: {
    minHeight: 54,
    borderRadius: 18,
    backgroundColor: theme.colors.primary,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    paddingHorizontal: 18,
  },

  primaryButtonText: {
    fontSize: 15,
    fontWeight: '700',
    color: theme.colors.white || theme.colors.primaryForeground,
  },

  featureGrid: {
    gap: 14,
    marginBottom: 20,
  },

  featureCard: {
    backgroundColor: theme.colors.card,
    borderRadius: 22,
    padding: 18,
    borderWidth: 1,
    borderColor: theme.colors.border,
  },

  featureIconWrap: {
    width: 48,
    height: 48,
    borderRadius: 14,
    backgroundColor: theme.colors.softBg,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 14,
  },

  featureIconAlt: {
    backgroundColor: theme.colors.softBg || theme.colors.card,
  },

  featureIconAccent: {
    backgroundColor: theme.colors.softBg || theme.colors.card,
  },

  featureTitle: {
    fontSize: 17,
    fontWeight: '700',
    color: theme.colors.foreground,
    marginBottom: 8,
  },

  featureDesc: {
    fontSize: 13,
    lineHeight: 20,
    color: theme.colors.mutedForeground,
  },

  benefitCard: {
    backgroundColor: theme.colors.softBg,
    borderRadius: 22,
    padding: 18,
    borderWidth: 1,
    borderColor: theme.colors.borderGlass,
    marginBottom: 16,
  },

  benefitRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
  },

  benefitIconBubble: {
    width: 24,
    height: 24,
    borderRadius: 999,
    backgroundColor: theme.colors.softBg || theme.colors.card,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 2,
  },

  benefitTextWrap: {
    flex: 1,
  },

  benefitTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: theme.colors.foreground,
    marginBottom: 8,
  },

  benefitDesc: {
    fontSize: 13,
    lineHeight: 20,
    color: theme.colors.mutedForeground,
    marginBottom: 12,
  },

  bulletList: {
    gap: 8,
  },

  bulletRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },

  bulletDot: {
    width: 6,
    height: 6,
    borderRadius: 999,
  },

  bulletText: {
    flex: 1,
    fontSize: 13,
    color: theme.colors.mutedForeground,
  },

  quickActionsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
    marginBottom: 8,
  },

  secondaryButtonWide: {
    flex: 1,
    minWidth: 150,
    minHeight: 44,
    borderRadius: 14,
    backgroundColor: theme.colors.card,
    borderWidth: 1,
    borderColor: theme.colors.border,
    justifyContent: 'center',
    alignItems: 'center',
    flexDirection: 'row',
    gap: 8,
    paddingHorizontal: 14,
  },

  secondaryButtonWideText: {
    fontSize: 13,
    fontWeight: '600',
    color: theme.colors.foreground,
  },
});