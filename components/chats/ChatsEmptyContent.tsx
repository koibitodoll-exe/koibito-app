import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import React, { useMemo } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { useTheme } from '@/theme/ThemeContext';

export function ChatsEmptyContent() {
  const { theme } = useTheme();
  const styles = useMemo(() => createStyles(theme), [theme]);

  const primary = theme.colors.primary;
  const secondary = theme.colors.secondary;
  const accent = theme.colors.accent || theme.colors.secondary;
  const inverse = theme.colors.primaryForeground || '#FFFFFF';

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
              colors={[
                theme.colors.glowOne || `${primary}22`,
                theme.colors.glowTwo || `${secondary}22`,
              ]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={styles.mainIconCircle}
            >
              <Ionicons
                name="chatbubble-ellipses-outline"
                size={64}
                color={primary}
              />
            </LinearGradient>
          </View>

          <Text style={styles.title}>No Chats Yet</Text>

          <Text style={styles.description}>
            Start your journey by connecting with friends and your Koibito.
            Your conversations will appear here once you add contacts.
          </Text>

          <View style={styles.actionCards}>
            <Pressable
              onPress={() => router.replace('/contacts')}
              style={({ pressed }) => [
                styles.actionCard,
                pressed && styles.pressedCard,
              ]}
            >
              <View style={styles.actionRow}>
                <LinearGradient
                  colors={[primary, secondary]}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 1 }}
                  style={styles.actionIconWrap}
                >
                  <Ionicons
                    name="person-add-outline"
                    size={26}
                    color={inverse}
                  />
                </LinearGradient>

                <View style={styles.actionTextWrap}>
                  <Text style={styles.actionTitle}>Add Contacts</Text>
                  <Text style={styles.actionDesc}>
                    Connect with friends using their contact code
                  </Text>
                </View>

                <Ionicons
                  name="chevron-forward"
                  size={20}
                  color={theme.colors.mutedForeground}
                />
              </View>
            </Pressable>

            <Pressable
              onPress={() => router.replace('/groups')}
              style={({ pressed }) => [
                styles.actionCard,
                pressed && styles.pressedCard,
              ]}
            >
              <View style={styles.actionRow}>
                <LinearGradient
                  colors={[accent, secondary]}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 1 }}
                  style={styles.actionIconWrap}
                >
                  <Ionicons
                    name="people-outline"
                    size={26}
                    color={inverse}
                  />
                </LinearGradient>

                <View style={styles.actionTextWrap}>
                  <Text style={styles.actionTitle}>Create or Join Groups</Text>
                  <Text style={styles.actionDesc}>
                    Start group conversations with multiple friends
                  </Text>
                </View>

                <Ionicons
                  name="chevron-forward"
                  size={20}
                  color={theme.colors.mutedForeground}
                />
              </View>
            </Pressable>

            <Pressable
              onPress={() => router.push('/my-koibito' as any)}
              style={({ pressed }) => [
                styles.actionCard,
                pressed && styles.pressedCard,
              ]}
            >
              <View style={styles.actionRow}>
                <LinearGradient
                  colors={[secondary, primary]}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 1 }}
                  style={styles.actionIconWrap}
                >
                  <Ionicons
                    name="sparkles-outline"
                    size={26}
                    color={inverse}
                  />
                </LinearGradient>

                <View style={styles.actionTextWrap}>
                  <Text style={styles.actionTitle}>Set Up Your Koibito</Text>
                  <Text style={styles.actionDesc}>
                    Pair and personalize your AI companion
                  </Text>
                </View>

                <Ionicons
                  name="chevron-forward"
                  size={20}
                  color={theme.colors.mutedForeground}
                />
              </View>
            </Pressable>
          </View>

          <LinearGradient
            colors={[
              theme.colors.glowOne || `${primary}14`,
              theme.colors.glowTwo || `${secondary}14`,
            ]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.tipCard}
          >
            <View style={styles.tipRow}>
              <LinearGradient
                colors={[
                  theme.colors.glowOne || `${primary}33`,
                  theme.colors.glowTwo || `${secondary}33`,
                ]}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={styles.tipIconWrap}
              >
                <Ionicons
                  name="sparkles-outline"
                  size={16}
                  color={primary}
                />
              </LinearGradient>

              <View style={styles.tipTextWrap}>
                <Text style={styles.tipTitle}>Quick Tip</Text>
                <Text style={styles.tipDesc}>
                  Your Koibito can help you stay connected! Once paired, you can
                  chat with your AI companion anytime, and they&apos;ll help
                  manage your social connections.
                </Text>
              </View>
            </View>
          </LinearGradient>
        </View>
      </View>
    </ScrollView>
  );
}

const createStyles = (theme: any) =>
  StyleSheet.create({
    screen: {
      flex: 1,
      backgroundColor: theme.colors.backgroundSolid,
    },
    container: {
      flexGrow: 1,
      paddingBottom: 180,
    },
    centerWrap: {
      flex: 1,
      alignItems: 'center',
      justifyContent: 'center',
      paddingHorizontal: 16,
      paddingTop: 12,
      minHeight: 620,
    },
    inner: {
      width: '100%',
      maxWidth: 460,
      alignItems: 'center',
      paddingVertical: 24,
      alignSelf: 'center',
    },
    heroWrap: {
      width: '100%',
      alignItems: 'center',
      justifyContent: 'center',
      minHeight: 220,
      marginBottom: 12,
      position: 'relative',
    },
    blurCircleLarge: {
      position: 'absolute',
      width: 192,
      height: 192,
      borderRadius: 999,
      backgroundColor: theme.colors.glowOne || theme.colors.primary,
      opacity: 0.18,
      transform: [{ scale: 1.05 }],
    },
    blurCircleSmall: {
      position: 'absolute',
      width: 128,
      height: 128,
      borderRadius: 999,
      backgroundColor: theme.colors.glowTwo || theme.colors.secondary,
      opacity: 0.22,
    },
    mainIconCircle: {
      width: 128,
      height: 128,
      borderRadius: 999,
      borderWidth: 2,
      borderColor: theme.colors.border,
      justifyContent: 'center',
      alignItems: 'center',
      marginBottom: 24,
      shadowColor: theme.colors.shadowColor || theme.colors.primary,
      shadowOpacity: theme.colors.shadowOpacity ?? 0.16,
      shadowRadius: theme.colors.shadowRadius || 18,
      shadowOffset: theme.colors.shadowOffset || { width: 0, height: 8 },
      elevation: theme.colors.elevation || 4,
    },
    title: {
      fontSize: 30,
      fontWeight: '800',
      color: theme.colors.foreground,
      textAlign: 'center',
      marginBottom: 10,
    },
    description: {
      fontSize: 15,
      lineHeight: 22,
      color: theme.colors.mutedForeground,
      textAlign: 'center',
      marginBottom: 24,
      paddingHorizontal: 12,
      maxWidth: 420,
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
      shadowColor: theme.colors.shadowColor || theme.colors.primary,
      shadowOpacity: 0.08,
      shadowRadius: 12,
      shadowOffset: { width: 0, height: 6 },
      elevation: 3,
    },
    pressedCard: {
      transform: [{ translateY: -1 }, { scale: 0.99 }],
      borderColor: theme.colors.primary,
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
    actionTextWrap: {
      flex: 1,
    },
    actionTitle: {
      fontSize: 15,
      fontWeight: '700',
      color: theme.colors.foreground,
      marginBottom: 2,
    },
    actionDesc: {
      fontSize: 13,
      lineHeight: 18,
      color: theme.colors.mutedForeground,
    },
    tipCard: {
      width: '100%',
      borderRadius: 20,
      padding: 16,
      borderWidth: 1,
      borderColor: theme.colors.border,
    },
    tipRow: {
      flexDirection: 'row',
      gap: 12,
      alignItems: 'flex-start',
    },
    tipIconWrap: {
      width: 32,
      height: 32,
      borderRadius: 10,
      justifyContent: 'center',
      alignItems: 'center',
      marginTop: 2,
      flexShrink: 0,
    },
    tipTextWrap: {
      flex: 1,
    },
    tipTitle: {
      fontSize: 14,
      fontWeight: '700',
      color: theme.colors.foreground,
      marginBottom: 4,
    },
    tipDesc: {
      fontSize: 13,
      lineHeight: 19,
      color: theme.colors.mutedForeground,
    },
  });
