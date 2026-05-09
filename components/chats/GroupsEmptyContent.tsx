import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import React, { useMemo } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { useTheme } from '@/theme/ThemeContext';

type GroupsEmptyContentProps = {
  onGoContacts?: () => void;
  onCreateGroup?: () => void;
  onDiscover?: () => void;
};

export function GroupsEmptyContent({
  onGoContacts,
  onCreateGroup,
  onDiscover,
}: GroupsEmptyContentProps) {
  const { theme } = useTheme();
  const styles = useMemo(() => createStyles(theme), [theme]);

  const primary = theme.colors.primary;
  const secondary = theme.colors.secondary;
  const accent = theme.colors.accent;
  const inverse = theme.colors.white || theme.colors.primaryForeground;

  return (
    <ScrollView
      style={styles.screen}
      contentContainerStyle={styles.container}
      showsVerticalScrollIndicator={false}
      keyboardShouldPersistTaps="handled"
    >
      <View style={styles.centerWrap}>
        <View style={styles.inner}>
          <View style={styles.heroWrap}>
            <View style={styles.blurCircleLarge} />
            <View style={styles.blurCircleSmall} />

            <LinearGradient
              colors={[accent, primary]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={styles.mainIconCircle}
            >
              <Ionicons name="people-outline" size={64} color={inverse} />
            </LinearGradient>
          </View>

          <Text style={styles.title}>No Groups Yet</Text>

          <Text style={styles.description}>
            Create your first group or discover communities to join.
          </Text>

          <View style={styles.actionCards}>
            <Pressable
              onPress={onGoContacts ?? (() => router.replace('/contacts'))}
              style={({ pressed }) => [styles.actionCard, pressed && styles.pressedCard]}
            >
              <View style={styles.actionRow}>
                <LinearGradient colors={[primary, secondary]} style={styles.actionIconWrap}>
                  <Ionicons name="person-add-outline" size={26} color={inverse} />
                </LinearGradient>

                <View style={styles.actionTextWrap}>
                  <Text style={styles.actionTitle}>Add Contacts</Text>
                  <Text style={styles.actionDesc}>You need contacts first</Text>
                </View>

                <Ionicons name="chevron-forward" size={20} color={theme.colors.mutedForeground} />
              </View>
            </Pressable>

            <Pressable
              onPress={onCreateGroup ?? (() => router.replace('/groups'))}
              style={({ pressed }) => [styles.actionCard, pressed && styles.pressedCard]}
            >
              <View style={styles.actionRow}>
                <LinearGradient colors={[accent, primary]} style={styles.actionIconWrap}>
                  <Ionicons name="add-outline" size={26} color={inverse} />
                </LinearGradient>

                <View style={styles.actionTextWrap}>
                  <Text style={styles.actionTitle}>Create Group</Text>
                  <Text style={styles.actionDesc}>Start a new group chat</Text>
                </View>

                <Ionicons name="chevron-forward" size={20} color={theme.colors.mutedForeground} />
              </View>
            </Pressable>

            <Pressable
              onPress={onDiscover ?? (() => router.push('/discover' as any))}
              style={({ pressed }) => [styles.actionCard, pressed && styles.pressedCard]}
            >
              <View style={styles.actionRow}>
                <LinearGradient colors={[secondary, accent]} style={styles.actionIconWrap}>
                  <Ionicons name="globe-outline" size={26} color={inverse} />
                </LinearGradient>

                <View style={styles.actionTextWrap}>
                  <Text style={styles.actionTitle}>Discover Groups</Text>
                  <Text style={styles.actionDesc}>Explore public communities</Text>
                </View>

                <Ionicons name="chevron-forward" size={20} color={theme.colors.mutedForeground} />
              </View>
            </Pressable>
          </View>

          <View style={styles.tipWrap}>
            <Text style={styles.tipTitle}>Group Conversations</Text>
            <Text style={styles.tipDesc}>
              Chat with multiple people, share experiences, and stay connected together.
            </Text>
          </View>
        </View>
      </View>
    </ScrollView>
  );
}

const createStyles = (theme: any) =>
  StyleSheet.create({
    screen: {
      flex: 1,
      backgroundColor: theme.colors.backgroundSolid || theme.colors.background,
    },
    container: {
      flexGrow: 1,
      paddingBottom: 190,
    },
    centerWrap: {
      flex: 1,
      alignItems: 'center',
      justifyContent: 'center',
      paddingHorizontal: 16,
      paddingTop: 16,
      paddingBottom: 24,
    },
    inner: {
      width: '100%',
      alignItems: 'center',
    },
    heroWrap: {
      alignItems: 'center',
      justifyContent: 'center',
      minHeight: 200,
      marginBottom: 16,
    },
    blurCircleLarge: {
      position: 'absolute',
      width: 180,
      height: 180,
      borderRadius: 999,
      backgroundColor: theme.colors.glowOne || theme.colors.primary,
      opacity: 0.2,
    },
    blurCircleSmall: {
      position: 'absolute',
      width: 120,
      height: 120,
      borderRadius: 999,
      backgroundColor: theme.colors.glowTwo || theme.colors.secondary,
      opacity: 0.2,
    },
    mainIconCircle: {
      width: 120,
      height: 120,
      borderRadius: 999,
      justifyContent: 'center',
      alignItems: 'center',
      marginBottom: 16,
    },
    title: {
      fontSize: 26,
      fontWeight: '800',
      color: theme.colors.foreground,
      marginBottom: 8,
    },
    description: {
      fontSize: 14,
      color: theme.colors.mutedForeground,
      textAlign: 'center',
      marginBottom: 20,
    },
    actionCards: {
      width: '100%',
      gap: 12,
    },
    actionCard: {
      backgroundColor: theme.colors.card,
      borderRadius: 20,
      padding: 16,
      borderWidth: 1,
      borderColor: theme.colors.border,
    },
    pressedCard: {
      transform: [{ scale: 0.98 }],
    },
    actionRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 12,
    },
    actionIconWrap: {
      width: 48,
      height: 48,
      borderRadius: 16,
      justifyContent: 'center',
      alignItems: 'center',
    },
    actionTextWrap: {
      flex: 1,
    },
    actionTitle: {
      fontSize: 14,
      fontWeight: '700',
      color: theme.colors.foreground,
    },
    actionDesc: {
      fontSize: 12,
      color: theme.colors.mutedForeground,
    },
    tipWrap: {
      marginTop: 20,
      padding: 16,
      borderRadius: 16,
      backgroundColor: theme.colors.card,
      borderWidth: 1,
      borderColor: theme.colors.border,
    },
    tipTitle: {
      fontSize: 14,
      fontWeight: '700',
      color: theme.colors.foreground,
      marginBottom: 4,
    },
    tipDesc: {
      fontSize: 12,
      color: theme.colors.mutedForeground,
    },
  });
