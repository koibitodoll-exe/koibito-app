import { useTheme } from '@/theme/ThemeContext';

import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import React, { useMemo } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

export function RemindersEmptyContent() {
  const { theme } = useTheme();
  
  const styles = useMemo(() => createStyles(theme), [theme]);
  return (
    <ScrollView contentContainerStyle={styles.container} showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled">
      <View style={styles.bgCircleTop} />
      <View style={styles.bgCircleBottom} />

      <View style={styles.heroSection}>
        <View style={styles.heroContent}>
          <View style={styles.heroIconWrap}>
            <Ionicons name="heart" size={40} color={theme.colors.white || theme.colors.primaryForeground} />
          </View>
          <Text style={styles.heroTitle}>Reminders</Text>
          <Text style={styles.heroDesc}>Never miss what matters</Text>
        </View>
      </View>

      <View style={styles.contentWrap}>
        <View style={styles.mainCard}>
          <View style={styles.illustrationWrap}>
            <View style={styles.floatLeft}>
              <Ionicons name="notifications" size={22} color={theme.colors.accent} />
            </View>
            <View style={styles.floatRight}>
              <Ionicons name="sparkles" size={18} color={theme.colors.secondary} />
            </View>
            <View style={styles.mainIconCircle}>
              <Ionicons name="alarm-outline" size={64} color={theme.colors.primary} />
            </View>
            <View style={styles.floatBottom}>
              <Ionicons name="heart" size={28} color={theme.colors.primary} />
            </View>
          </View>

          <View style={styles.textBlock}>
            <Text style={styles.mainTitle}>No Reminders Yet</Text>
            <Text style={styles.mainDescription}>
              Keep track of important moments, daily tasks, and sweet little things.
              Create your first reminder and let Koibito help you stay on top of it.
            </Text>
          </View>

          <Pressable
            onPress={() => router.push('/reminders/create' as any)}
            style={styles.primaryButton}
          >
            <Ionicons name="add" size={20} color={theme.colors.white || theme.colors.primaryForeground} />
            <Text style={styles.primaryButtonText}>Create Reminder</Text>
            <Ionicons name="arrow-forward" size={20} color={theme.colors.white || theme.colors.primaryForeground} />
          </Pressable>
        </View>

        <View style={styles.featureGrid}>
          <View style={styles.featureCard}>
            <View style={styles.featureIconWrap}>
              <Ionicons name="time-outline" size={24} color={theme.colors.primary} />
            </View>
            <Text style={styles.featureTitle}>Daily Tasks</Text>
            <Text style={styles.featureDesc}>
              Set reminders for routines, errands, medications, or anything you need to remember.
            </Text>
          </View>

          <View style={styles.featureCard}>
            <View style={[styles.featureIconWrap, styles.featureIconAlt]}>
              <Ionicons name="heart-outline" size={24} color={theme.colors.secondary} />
            </View>
            <Text style={styles.featureTitle}>Sweet Check-ins</Text>
            <Text style={styles.featureDesc}>
              Let Koibito send cute nudges and thoughtful reminders when you need them most.
            </Text>
          </View>

          <View style={styles.featureCard}>
            <View style={[styles.featureIconWrap, styles.featureIconAccent]}>
              <Ionicons name="calendar-outline" size={24} color={theme.colors.accent || theme.colors.secondary} />
            </View>
            <Text style={styles.featureTitle}>Important Dates</Text>
            <Text style={styles.featureDesc}>
              Never forget birthdays, meetings, deadlines, or special events again.
            </Text>
          </View>

          <View style={styles.featureCard}>
            <View style={styles.featureIconWrap}>
              <Ionicons name="notifications-outline" size={24} color={theme.colors.primary} />
            </View>
            <Text style={styles.featureTitle}>Flexible Alerts</Text>
            <Text style={styles.featureDesc}>
              Choose reminder timing and keep your day organized without the chaos gremlin winning.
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
                You can create reminders for practical things or personal moments.
                Start with a daily task, an event, or let Koibito help keep your little life together.
              </Text>

              <View style={styles.helpButtonsRow}>
                <Pressable
                  onPress={() => router.push('/discover' as any)}
                  style={styles.secondaryButton}
                >
                  <Text style={styles.secondaryButtonText}>Explore Features</Text>
                </Pressable>

                <Pressable
                  onPress={() => router.push('/settings' as any)}
                  style={styles.secondaryButton}
                >
                  <Text style={styles.secondaryButtonText}>Reminder Settings</Text>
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
  container: {
    paddingBottom: 190,
    backgroundColor: theme.colors.backgroundSolid || theme.colors.background,
  },

  bgCircleTop: {
    position: 'absolute',
    top: 80,
    left: 24,
    width: 220,
    height: 220,
    borderRadius: 999,
    backgroundColor: theme.colors.glowOne,
  },

  bgCircleBottom: {
    position: 'absolute',
    bottom: 180,
    right: 20,
    width: 260,
    height: 260,
    borderRadius: 999,
    backgroundColor: theme.colors.glowTwo,
  },

  heroSection: {
    paddingTop: 32,
    paddingBottom: 28,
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

  floatLeft: {
    position: 'absolute',
    top: 10,
    left: 28,
  },

  floatRight: {
    position: 'absolute',
    top: 20,
    right: 30,
  },

  floatBottom: {
    position: 'absolute',
    bottom: 8,
    right: 44,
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
    backgroundColor: theme.colors.accent,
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

  helpCard: {
    backgroundColor: theme.colors.card,
    borderRadius: 22,
    padding: 18,
    borderWidth: 1,
    borderColor: theme.colors.softBg,
  },

  helpRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
  },

  helpIconBubble: {
    width: 24,
    height: 24,
    borderRadius: 999,
    backgroundColor: theme.colors.softBg,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 2,
  },

  helpTextWrap: {
    flex: 1,
  },

  helpTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: theme.colors.foreground,
    marginBottom: 8,
  },

  helpDesc: {
    fontSize: 13,
    lineHeight: 20,
    color: theme.colors.mutedForeground,
    marginBottom: 12,
  },

  helpButtonsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },

  secondaryButton: {
    minHeight: 40,
    borderRadius: 14,
    backgroundColor: theme.colors.card,
    borderWidth: 1,
    borderColor: theme.colors.border,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 14,
  },

  secondaryButtonText: {
    fontSize: 13,
    fontWeight: '600',
    color: theme.colors.foreground,
  },
});