import { useTheme } from '@/theme/ThemeContext';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import React, { useMemo } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

export function MessagesEmptyContent() {
  const { theme } = useTheme();
  
  const styles = useMemo(() => createStyles(theme), [theme]);

  return (
    <ScrollView
      style={styles.screen}
      contentContainerStyle={styles.container}
      showsVerticalScrollIndicator={false}
      keyboardShouldPersistTaps="handled"
    >
      <View style={styles.centerWrap}>
        <View style={styles.inner}>
          {/* Hero */}
          <View style={styles.heroWrap}>
            <View style={styles.blurCircleLarge} />
            <View style={styles.blurCircleSmall} />

            <View style={styles.mainIconCircle}>
              <Ionicons name="mail-outline" size={64} color={theme.colors.primary} />
            </View>
          </View>

          <Text style={styles.title}>No Messages Yet</Text>

          <Text style={styles.description}>
            Your system inbox is empty for now. Notifications like diary updates,
            koibito comments, badge unlocks, and request updates will appear here.
          </Text>

          {/* Action cards */}
          <View style={styles.actionCards}>
            <Pressable
              onPress={() => router.replace('/chats')}
              style={styles.actionCard}
            >
              <View style={styles.actionRow}>
                <View style={[styles.actionIconWrap, styles.primaryGradient]}>
                  <Ionicons name="chatbubble-ellipses-outline" size={26} color={theme.colors.white || theme.colors.primaryForeground} />
                </View>

                <View style={styles.actionTextWrap}>
                  <Text style={styles.actionTitle}>Start Chatting</Text>
                  <Text style={styles.actionDesc}>
                    Messages and updates will start appearing after you use the app
                  </Text>
                </View>

                <Ionicons name="chevron-forward" size={20} color={theme.colors.muted} />
              </View>
            </Pressable>

            <Pressable
              onPress={() => router.push('/my-koibito' as any)}
              style={styles.actionCard}
            >
              <View style={[styles.actionRow]}>
                <View style={[styles.actionIconWrap, styles.accentGradient]}>
                  <Ionicons name="sparkles-outline" size={26} color={theme.colors.white || theme.colors.primaryForeground} />
                </View>

                <View style={styles.actionTextWrap}>
                  <Text style={styles.actionTitle}>Set Up Your Koibito</Text>
                  <Text style={styles.actionDesc}>
                    Pair your Koibito to receive diary entries, comments, and more
                  </Text>
                </View>

                <Ionicons name="chevron-forward" size={20} color={theme.colors.muted} />
              </View>
            </Pressable>

            <Pressable
              onPress={() => router.replace('/moments')}
              style={styles.actionCard}
            >
              <View style={styles.actionRow}>
                <View style={[styles.actionIconWrap, styles.secondaryGradient]}>
                  <Ionicons name="images-outline" size={26} color={theme.colors.white || theme.colors.primaryForeground} />
                </View>

                <View style={styles.actionTextWrap}>
                  <Text style={styles.actionTitle}>Check Moments</Text>
                  <Text style={styles.actionDesc}>
                    Social activity and updates can also connect back to your inbox
                  </Text>
                </View>

                <Ionicons name="chevron-forward" size={20} color={theme.colors.muted} />
              </View>
            </Pressable>
          </View>

          {/* Benefits */}
          <View style={styles.benefitsWrap}>
            <View style={styles.benefitCardPrimary}>
              <View style={styles.benefitRow}>
                <View style={styles.benefitIconPrimary}>
                  <Ionicons name="notifications-outline" size={16} color={theme.colors.primary} />
                </View>

                <View style={styles.benefitTextWrap}>
                  <Text style={styles.benefitTitle}>Stay Updated</Text>
                  <Text style={styles.benefitDesc}>
                    Important app events and koibito activity will land here so you don&apos;t miss them.
                  </Text>
                </View>
              </View>
            </View>

            <View style={styles.benefitCardSecondary}>
              <View style={styles.benefitRow}>
                <View style={styles.benefitIconSecondary}>
                  <Ionicons name="ribbon-outline" size={16} color={theme.colors.secondary} />
                </View>

                <View style={styles.benefitTextWrap}>
                  <Text style={styles.benefitTitle}>Track Milestones</Text>
                  <Text style={styles.benefitDesc}>
                    Badge unlocks, diary comments, and request results will all show up here.
                  </Text>
                </View>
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
    paddingBottom: 190,
  },
  centerWrap: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 16,
    paddingTop: 12,
  },
  inner: {
    width: '100%',
    alignItems: 'center',
    paddingVertical: 24,
  },
  heroWrap: {
    width: '100%',
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 220,
    marginBottom: 12,
  },
  blurCircleLarge: {
    position: 'absolute',
    width: 192,
    height: 192,
    borderRadius: 999,
    backgroundColor: theme.colors.glowOne || theme.colors.primary,
  },
  blurCircleSmall: {
    position: 'absolute',
    width: 128,
    height: 128,
    borderRadius: 999,
    backgroundColor: theme.colors.glowTwo || theme.colors.secondary,
  },
  mainIconCircle: {
    width: 128,
    height: 128,
    borderRadius: 999,
    backgroundColor: theme.colors.softBg || theme.colors.card,
    borderWidth: 2,
    borderColor: theme.colors.border,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 24,
  },
  title: {
    fontSize: 30,
    fontWeight: '800',
    color: theme.colors.foreground,
    textAlign: 'center',
    marginBottom: 10,
  },
  description: {
    width: '100%',
    fontSize: 15,
    lineHeight: 22,
    color: theme.colors.mutedForeground || theme.colors.muted,
    textAlign: 'center',
    marginBottom: 24,
    paddingHorizontal: 12,
  },
  actionCards: {
    width: '100%',
    gap: 14,
    marginBottom: 24,
  },
  actionCard: {
    width: '100%',
    backgroundColor: theme.colors.card,
    borderRadius: 24,
    padding: 18,
    borderWidth: 1,
    borderColor: theme.colors.border,
    shadowColor: theme.colors.primary,
    shadowOpacity: 0.06,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 2 },
    elevation: 2,
  },
  actionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
  },
  actionIconWrap: {
    width: 56,
    height: 56,
    borderRadius: 18,
    justifyContent: 'center',
    alignItems: 'center',
    flexShrink: 0,
  },
  primaryGradient: {
    backgroundColor: theme.colors.primary,
  },
  accentGradient: {
    backgroundColor: theme.colors.accent,
  },
  secondaryGradient: {
    backgroundColor: theme.colors.secondary,
  },
  actionTextWrap: {
    flex: 1,
  },
  actionTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: theme.colors.foreground,
    marginBottom: 4,
  },
  actionDesc: {
    fontSize: 13,
    lineHeight: 18,
    color: theme.colors.muted,
  },
  benefitsWrap: {
    width: '100%',
    gap: 12,
  },
  benefitCardPrimary: {
    width: '100%',
    backgroundColor: theme.colors.softBg || theme.colors.card,
    borderRadius: 20,
    padding: 16,
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  benefitCardSecondary: {
    width: '100%',
    backgroundColor: theme.colors.softBg || theme.colors.card,
    borderRadius: 20,
    padding: 16,
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  benefitRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
  },
  benefitIconPrimary: {
    width: 32,
    height: 32,
    borderRadius: 10,
    backgroundColor: theme.colors.softBg || theme.colors.card,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 2,
  },
  benefitIconSecondary: {
    width: 32,
    height: 32,
    borderRadius: 10,
    backgroundColor: theme.colors.softBg || theme.colors.card,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 2,
  },
  benefitTextWrap: {
    flex: 1,
  },
  benefitTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: theme.colors.foreground,
    marginBottom: 4,
  },
  benefitDesc: {
    fontSize: 13,
    lineHeight: 18,
    color: theme.colors.mutedForeground || theme.colors.muted,
  },
});