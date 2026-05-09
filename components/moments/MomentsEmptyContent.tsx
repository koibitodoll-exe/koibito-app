import { useTheme } from '@/theme/ThemeContext';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import React, { useMemo } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

export function MomentsEmptyContent() {
  const { theme } = useTheme();
  
  const styles = useMemo(() => createStyles(theme), [theme]);

  return (
    <ScrollView
      style={styles.screen}
      contentContainerStyle={styles.container}
      showsVerticalScrollIndicator={false}
      keyboardShouldPersistTaps="handled"
    >
      <View style={styles.contentWrap}>
        {/* Empty State */}
        <View style={styles.emptyCard}>
          <View style={styles.decorTop} />
          <View style={styles.decorBottom} />

          <View style={styles.emptyInner}>
            <View style={styles.iconCircle}>
              <Ionicons name="camera-outline" size={40} color={theme.colors.primary} />
            </View>

            <Text style={styles.emptyTitle}>No moments yet</Text>

            <Text style={styles.emptyDesc}>
              Start capturing and sharing your precious memories! Your Koibito and friends
              can&apos;t wait to see what you&apos;re up to. 💕
            </Text>

            <View style={styles.ctaWrap}>
              <Pressable
                onPress={() => {}}
                style={styles.primaryButton}
              >
                <Ionicons name="camera-outline" size={18} color={theme.colors.white || theme.colors.primaryForeground} />
                <Text style={styles.primaryButtonText}>Create Your First Moment</Text>
              </Pressable>

              <Pressable
                onPress={() => router.push('/my-koibito' as any)}
                style={styles.secondaryButton}
              >
                <Ionicons name="heart-outline" size={18} color={theme.colors.primary} />
                <Text style={styles.secondaryButtonText}>View My Koibito</Text>
              </Pressable>
            </View>

            {/* Tips */}
            <View style={styles.tipsSection}>
              <View style={styles.tipsGrid}>
                <View style={styles.tipItem}>
                  <View style={[styles.tipIconWrap, { backgroundColor: theme.colors.softBg }]}>
                    <Ionicons name="image-outline" size={16} color={theme.colors.primary} />
                  </View>
                  <View style={styles.tipTextWrap}>
                    <Text style={styles.tipTitle}>Share Photos</Text>
                    <Text style={styles.tipDesc}>Post beautiful memories with captions</Text>
                  </View>
                </View>

                <View style={styles.tipItem}>
                  <View style={[styles.tipIconWrap, { backgroundColor: theme.colors.selectedBg }]}>
                    <Ionicons name="chatbubble-ellipses-outline" size={16} color={theme.colors.secondary} />
                  </View>
                  <View style={styles.tipTextWrap}>
                    <Text style={styles.tipTitle}>Get Reactions</Text>
                    <Text style={styles.tipDesc}>Receive hearts and comments from friends</Text>
                  </View>
                </View>

                <View style={styles.tipItem}>
                  <View style={[styles.tipIconWrap, { backgroundColor: theme.colors.softBg }]}>
                    <Ionicons name="share-social-outline" size={16} color={theme.colors.primary} />
                  </View>
                  <View style={styles.tipTextWrap}>
                    <Text style={styles.tipTitle}>Connect & Share</Text>
                    <Text style={styles.tipDesc}>Build your story, one moment at a time</Text>
                  </View>
                </View>
              </View>
            </View>
          </View>
        </View>

        {/* Inspiration Card */}
        <View style={styles.ideaCard}>
          <View style={styles.ideaDecorTop} />
          <View style={styles.ideaDecorBottom} />

          <View style={styles.ideaHeader}>
            <View style={styles.ideaIconCircle}>
              <Ionicons name="sparkles-outline" size={22} color={theme.colors.white || theme.colors.primaryForeground} />
            </View>
            <View>
              <Text style={styles.ideaTitle}>Moment Ideas</Text>
              <Text style={styles.ideaSubtitle}>
                What to share? Here&apos;s some inspiration! 💡
              </Text>
            </View>
          </View>

          <View style={styles.ideaBox}>
            <View style={styles.ideaGrid}>
              {[
                ['☕', 'Daily Life', 'Coffee dates, cozy mornings', theme.colors.softBg],
                ['🌸', 'Nature & Beauty', 'Flowers, sunsets, scenery', theme.colors.softBg || theme.colors.card],
                ['🎨', 'Creative Projects', 'Art, crafts, creations', theme.colors.softBg],
                ['🎉', 'Special Events', 'Celebrations, milestones', theme.colors.selectedBg],
                ['🍰', 'Food & Treats', 'Meals, desserts, recipes', theme.colors.softBg],
                ['💜', 'With Your Koibito', 'Quality time together', theme.colors.softBg || theme.colors.card],
              ].map(([emoji, title, desc, bg]) => (
                <View key={title} style={[styles.ideaItem, { backgroundColor: bg as string }]}>
                  <Text style={styles.ideaEmoji}>{emoji}</Text>
                  <View style={styles.ideaItemText}>
                    <Text style={styles.ideaItemTitle}>{title}</Text>
                    <Text style={styles.ideaItemDesc}>{desc}</Text>
                  </View>
                </View>
              ))}
            </View>
          </View>
        </View>

        {/* Getting Started Card */}
        <View style={styles.startCard}>
          <View style={styles.startDecorTop} />
          <View style={styles.startDecorBottom} />

          <View style={styles.ideaHeader}>
            <View style={styles.startIconCircle}>
              <Ionicons name="star" size={22} color={theme.colors.white || theme.colors.primaryForeground} />
            </View>
            <View>
              <Text style={styles.startTitle}>How to Post</Text>
              <Text style={styles.ideaSubtitle}>
                Share your first moment in seconds 📸
              </Text>
            </View>
          </View>

          <View style={styles.ideaBox}>
            <View style={styles.stepsWrap}>
              {[
                ['1', 'Choose a Photo', 'Select your favorite photo from your gallery or take a new one', [theme.colors.primary, theme.colors.secondary]],
                ['2', 'Add a Caption', 'Write a few words about what makes this moment special', [theme.colors.secondary, theme.colors.primary]],
                ['3', 'Share & Connect', 'Post to share with your Koibito and friends, watch the reactions come in!', [theme.colors.primary, theme.colors.secondary]],
              ].map(([num, title, desc, colors]) => (
                <View key={`step-${num}`} style={styles.stepRow}>
                  <View style={[styles.stepCircle, { backgroundColor: colors[0] as string }]}>
                    <Text style={styles.stepCircleText}>{num}</Text>
                  </View>
                  <View style={styles.stepTextWrap}>
                    <Text style={styles.stepTitle}>{title}</Text>
                    <Text style={styles.stepDesc}>{desc}</Text>
                  </View>
                </View>
              ))}
            </View>

            <View style={styles.startActionWrap}>
              <Pressable onPress={() => {}}>
                <Text style={styles.startActionText}>Create Your First Moment →</Text>
              </Pressable>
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
  contentWrap: {
    paddingHorizontal: 12,
    paddingTop: 16,
    gap: 16,
  },

  emptyCard: {
    borderRadius: 28,
    padding: 24,
    backgroundColor: theme.colors.softBg,
    borderWidth: 1.5,
    borderColor: theme.colors.borderGlass,
    overflow: 'hidden',
  },
  decorTop: {
    position: 'absolute',
    top: -20,
    right: -20,
    width: 128,
    height: 128,
    borderRadius: 999,
    backgroundColor: theme.colors.softBg || theme.colors.card,
  },
  decorBottom: {
    position: 'absolute',
    bottom: -20,
    left: -20,
    width: 96,
    height: 96,
    borderRadius: 999,
    backgroundColor: theme.colors.selectedBg,
  },
  emptyInner: {
    alignItems: 'center',
  },
  iconCircle: {
    width: 80,
    height: 80,
    borderRadius: 999,
    backgroundColor: theme.colors.softBg || theme.colors.card,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 20,
  },
  emptyTitle: {
    fontSize: 26,
    fontWeight: '800',
    color: theme.colors.foreground,
    marginBottom: 10,
    textAlign: 'center',
  },
  emptyDesc: {
    fontSize: 14,
    lineHeight: 21,
    color: theme.colors.mutedForeground,
    textAlign: 'center',
    marginBottom: 22,
    maxWidth: 340,
  },
  ctaWrap: {
    width: '100%',
    gap: 12,
    marginBottom: 24,
  },
  primaryButton: {
    minHeight: 52,
    borderRadius: 16,
    backgroundColor: theme.colors.primary,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 8,
  },
  primaryButtonText: {
    color: theme.colors.white || theme.colors.primaryForeground,
    fontSize: 15,
    fontWeight: '700',
  },
  secondaryButton: {
    minHeight: 52,
    borderRadius: 16,
    backgroundColor: theme.colors.card,
    borderWidth: 2,
    borderColor: theme.colors.primary,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 8,
  },
  secondaryButtonText: {
    color: theme.colors.primary,
    fontSize: 15,
    fontWeight: '700',
  },

  tipsSection: {
    width: '100%',
    borderTopWidth: 1,
    borderTopColor: theme.colors.border,
    paddingTop: 20,
  },
  tipsGrid: {
    gap: 14,
  },
  tipItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
  },
  tipIconWrap: {
    width: 32,
    height: 32,
    borderRadius: 999,
    justifyContent: 'center',
    alignItems: 'center',
  },
  tipTextWrap: {
    flex: 1,
  },
  tipTitle: {
    fontSize: 13,
    fontWeight: '700',
    color: theme.colors.foreground,
    marginBottom: 2,
  },
  tipDesc: {
    fontSize: 12,
    lineHeight: 16,
    color: theme.colors.mutedForeground,
  },

  ideaCard: {
    borderRadius: 28,
    padding: 20,
    backgroundColor: theme.colors.softBg,
    borderWidth: 1.5,
    borderColor: theme.colors.border,
    overflow: 'hidden',
  },
  ideaDecorTop: {
    position: 'absolute',
    top: -10,
    right: -10,
    width: 128,
    height: 128,
    borderRadius: 999,
    backgroundColor: theme.colors.softBg || theme.colors.card,
  },
  ideaDecorBottom: {
    position: 'absolute',
    bottom: -10,
    left: -10,
    width: 96,
    height: 96,
    borderRadius: 999,
    backgroundColor: theme.colors.selectedBg,
  },
  ideaHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 16,
  },
  ideaIconCircle: {
    width: 48,
    height: 48,
    borderRadius: 999,
    backgroundColor: theme.colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
  },
  ideaTitle: {
    fontSize: 20,
    fontWeight: '800',
    color: theme.colors.foreground,
  },
  ideaSubtitle: {
    fontSize: 12,
    color: theme.colors.mutedForeground,
    marginTop: 2,
  },
  ideaBox: {
    backgroundColor: theme.colors.card,
    borderRadius: 20,
    padding: 16,
    borderWidth: 1,
    borderColor: theme.colors.softBg || theme.colors.card,
  },
  ideaGrid: {
    gap: 10,
  },
  ideaItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    borderRadius: 14,
    padding: 12,
  },
  ideaEmoji: {
    fontSize: 24,
  },
  ideaItemText: {
    flex: 1,
  },
  ideaItemTitle: {
    fontSize: 13,
    fontWeight: '700',
    color: theme.colors.foreground,
    marginBottom: 2,
  },
  ideaItemDesc: {
    fontSize: 11,
    color: theme.colors.mutedForeground,
  },

  startCard: {
    borderRadius: 28,
    padding: 20,
    backgroundColor: theme.colors.softBg,
    borderWidth: 1.5,
    borderColor: theme.colors.borderGlass,
    overflow: 'hidden',
  },
  startDecorTop: {
    position: 'absolute',
    top: -10,
    right: -10,
    width: 128,
    height: 128,
    borderRadius: 999,
    backgroundColor: theme.colors.selectedBg,
  },
  startDecorBottom: {
    position: 'absolute',
    bottom: -10,
    left: -10,
    width: 96,
    height: 96,
    borderRadius: 999,
    backgroundColor: theme.colors.softBg || theme.colors.card,
  },
  startIconCircle: {
    width: 48,
    height: 48,
    borderRadius: 999,
    backgroundColor: theme.colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
  },
  startTitle: {
    fontSize: 20,
    fontWeight: '800',
    color: theme.colors.foreground,
  },
  stepsWrap: {
    gap: 16,
  },
  stepRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
  },
  stepCircle: {
    width: 24,
    height: 24,
    borderRadius: 999,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 2,
  },
  stepCircleText: {
    color: theme.colors.white || theme.colors.primaryForeground,
    fontSize: 11,
    fontWeight: '800',
  },
  stepTextWrap: {
    flex: 1,
  },
  stepTitle: {
    fontSize: 13,
    fontWeight: '700',
    color: theme.colors.foreground,
    marginBottom: 2,
  },
  stepDesc: {
    fontSize: 12,
    lineHeight: 17,
    color: theme.colors.mutedForeground,
  },
  startActionWrap: {
    marginTop: 18,
    paddingTop: 18,
    borderTopWidth: 1,
    borderTopColor: theme.colors.border,
    alignItems: 'center',
  },
  startActionText: {
    fontSize: 13,
    fontWeight: '700',
    color: theme.colors.primary,
  },
});