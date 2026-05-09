import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { router } from "expo-router";
import React, { useMemo, useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";

import { useTheme } from "@/theme/ThemeContext";


export function DiaryEmptyContent() {
  const { theme } = useTheme();
  
  const styles = useMemo(() => createStyles(theme), [theme]);

  const [currentDate, setCurrentDate] = useState(new Date());

  const formatDate = (date: Date) => {
    return date.toLocaleDateString("en-US", {
      month: "long",
      day: "numeric",
      year: "numeric",
    });
  };

  const getDayOfWeek = (date: Date) => {
    const days = [
      "Sunday",
      "Monday",
      "Tuesday",
      "Wednesday",
      "Thursday",
      "Friday",
      "Saturday",
    ];
    return days[date.getDay()];
  };

  const goToPreviousDay = () => {
    const newDate = new Date(currentDate);
    newDate.setDate(newDate.getDate() - 1);
    setCurrentDate(newDate);
  };

  const goToNextDay = () => {
    const newDate = new Date(currentDate);
    newDate.setDate(newDate.getDate() + 1);
    setCurrentDate(newDate);
  };

  const isToday = () => {
    const today = new Date();
    return currentDate.toDateString() === today.toDateString();
  };

  return (
    <ScrollView
      contentContainerStyle={styles.container}
      showsVerticalScrollIndicator={false}
      keyboardShouldPersistTaps="handled"
    >
      <View style={styles.header}>
        <View style={styles.headerTop}>
          <Text style={styles.headerTitle}>My Diary</Text>
          <Text style={styles.headerSubtitle}>
            Capture your thoughts & memories 📖
          </Text>
        </View>

        <LinearGradient
          colors={[theme.colors.card, theme.colors.softBg, theme.colors.card]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.dateNavCard}
        >
          <Pressable onPress={goToPreviousDay} style={styles.dateNavButton}>
            <Ionicons name="chevron-back" size={16} color={theme.colors.secondary} />
          </Pressable>

          <View style={styles.dateTextWrap}>
            <Text style={styles.dayText}>{getDayOfWeek(currentDate)}</Text>
            <Text style={styles.fullDateText}>{formatDate(currentDate)}</Text>
          </View>

          <Pressable
            onPress={goToNextDay}
            disabled={isToday()}
            style={[
              styles.dateNavButton,
              isToday() && styles.dateNavButtonDisabled,
            ]}
          >
            <Ionicons
              name="chevron-forward"
              size={16}
              color={isToday() ? theme.colors.muted : theme.colors.secondary}
            />
          </Pressable>
        </LinearGradient>
      </View>

      <View style={styles.body}>
        <LinearGradient
          colors={[theme.colors.card, theme.colors.selectedBg, theme.colors.softBg]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.emptyCard}
        >
          <View style={styles.glowTopRight} />
          <View style={styles.glowBottomLeft} />

          <View style={styles.emptyInner}>
            <LinearGradient
              colors={[theme.colors.softBg, theme.colors.softPurple]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={styles.emptyIconWrap}
            >
              <Ionicons name="book-outline" size={38} color={theme.colors.primary} />
            </LinearGradient>

            <Text style={styles.emptyTitle}>No entries yet</Text>
            <Text style={styles.emptyDescription}>
              Start writing your first diary entry! Share your thoughts,
              feelings, and memories. Your Koibito will cherish every word. 💜
            </Text>

            <Pressable
              onPress={() => router.push("/diary/create" as any)}
              style={styles.primaryButtonWrap}
            >
              <LinearGradient
                colors={[theme.colors.primary, theme.colors.secondary]}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={styles.primaryButton}
              >
                <Ionicons name="create-outline" size={18} color={theme.colors.white} />
                <Text style={styles.primaryButtonText}>Write First Entry</Text>
              </LinearGradient>
            </Pressable>

            <View style={styles.tipsSection}>
              <View style={styles.tipItem}>
                <View
                  style={[
                    styles.tipIconWrap,
                    { backgroundColor: theme.colors.softPurple },
                  ]}
                >
                  <Ionicons name="sparkles" size={16} color={theme.colors.primary} />
                </View>
                <View style={styles.tipTextWrap}>
                  <Text style={styles.tipTitle}>Daily Reflections</Text>
                  <Text style={styles.tipDesc}>
                    Write about your day, feelings, and experiences
                  </Text>
                </View>
              </View>

              <View style={styles.tipItem}>
                <View
                  style={[
                    styles.tipIconWrap,
                    { backgroundColor: theme.colors.selectedBg },
                  ]}
                >
                  <Ionicons name="heart" size={16} color={theme.colors.secondary} />
                </View>
                <View style={styles.tipTextWrap}>
                  <Text style={styles.tipTitle}>Private & Safe</Text>
                  <Text style={styles.tipDesc}>
                    Your entries are stored securely and privately
                  </Text>
                </View>
              </View>

              <View style={styles.tipItem}>
                <View
                  style={[
                    styles.tipIconWrap,
                    { backgroundColor: theme.colors.softBg },
                  ]}
                >
                  <Ionicons name="book-outline" size={16} color={theme.colors.primary} />
                </View>
                <View style={styles.tipTextWrap}>
                  <Text style={styles.tipTitle}>Look Back</Text>
                  <Text style={styles.tipDesc}>
                    Review past entries anytime to track your journey
                  </Text>
                </View>
              </View>
            </View>
          </View>
        </LinearGradient>

        <LinearGradient
          colors={[theme.colors.card, theme.colors.softPurple, theme.colors.selectedBg]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.koibitoCard}
        >
          <View style={styles.koibitoGlowTop} />
          <View style={styles.koibitoGlowBottom} />

          <View style={styles.koibitoHeader}>
            <LinearGradient
              colors={[theme.colors.primary, theme.colors.secondary]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={styles.koibitoAvatar}
            >
              <Ionicons name="heart" size={22} color={theme.colors.white} />
            </LinearGradient>

            <View>
              <Text style={styles.koibitoTitle}>Koibito&apos;s POV Diary</Text>
              <Text style={styles.koibitoSubtitle}>
                Your companion&apos;s perspective 💜
              </Text>
            </View>
          </View>

          <View style={styles.koibitoInnerCard}>
            <LinearGradient
              colors={[theme.colors.softPurple, theme.colors.softPurple]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={styles.koibitoInnerIcon}
            >
              <Ionicons name="sparkles" size={22} color={theme.colors.primary} />
            </LinearGradient>

            <Text style={styles.koibitoInnerTitle}>
              Your Koibito is waiting
            </Text>
            <Text style={styles.koibitoInnerDesc}>
              Once you start writing diary entries, your Koibito companion will
              share their unique perspective on your days together. Each entry
              will be filled with observations, encouragement, and love! 💜
            </Text>

            <View style={styles.koibitoFooterHint}>
              <Ionicons name="heart" size={12} color={theme.colors.secondary} />
              <Text style={styles.koibitoFooterText}>
                Entries will appear here automatically
              </Text>
            </View>

            <Pressable
              onPress={() => router.push("/koibito-diary" as any)}
              style={styles.learnMoreButton}
            >
              <Text style={styles.learnMoreText}>Learn More →</Text>
            </Pressable>
          </View>
        </LinearGradient>
      </View>
    </ScrollView>
  );
}


  const createStyles = (theme: any) => StyleSheet.create({
    container: {
      paddingBottom: 190,
      backgroundColor: theme.colors.backgroundSolid || theme.colors.background,
    },

    header: {
      paddingHorizontal: 16,
      paddingTop: 18,
      paddingBottom: 12,
      backgroundColor: theme.colors.card,
      borderBottomWidth: 1,
      borderBottomColor: theme.colors.border,
    },

    headerTop: {
      alignItems: "center",
      marginBottom: 14,
    },

    headerTitle: {
      fontSize: 26,
      fontWeight: "800",
      color: theme.colors.foreground,
    },

    headerSubtitle: {
      marginTop: 2,
      fontSize: 12,
      color: theme.colors.muted,
    },

    dateNavCard: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
      backgroundColor: theme.colors.card,
      borderRadius: 18,
      padding: 12,
      borderWidth: 1,
      borderColor: theme.colors.border,
      shadowColor: theme.colors.shadowColor || theme.colors.primary,
      shadowOpacity: 0.08,
      shadowRadius: 10,
      shadowOffset: { width: 0, height: 4 },
      elevation: 2,
    },

    dateNavButton: {
      width: 34,
      height: 34,
      borderRadius: 999,
      backgroundColor: theme.colors.softBg,
      justifyContent: "center",
      alignItems: "center",
    },

    dateNavButtonDisabled: {
      backgroundColor: theme.colors.muted,
    },

    dateTextWrap: {
      alignItems: "center",
    },

    dayText: {
      fontSize: 14,
      fontWeight: "700",
      color: theme.colors.foreground,
    },

    fullDateText: {
      fontSize: 12,
      color: theme.colors.muted,
      marginTop: 2,
    },

    body: {
      paddingHorizontal: 16,
      paddingTop: 16,
    },

    emptyCard: {
      position: "relative",
      overflow: "hidden",
      backgroundColor: theme.colors.card,
      borderRadius: 28,
      padding: 24,
      borderWidth: 1.5,
      borderColor: theme.colors.border,
      marginBottom: 16,
      shadowColor: theme.colors.shadowColor || theme.colors.primary,
      shadowOpacity: 0.08,
      shadowRadius: 16,
      shadowOffset: { width: 0, height: 8 },
      elevation: 3,
    },

    glowTopRight: {
      position: "absolute",
      top: 0,
      right: 0,
      width: 128,
      height: 128,
      borderRadius: 999,
      backgroundColor: theme.colors.softPurple,
    },

    glowBottomLeft: {
      position: "absolute",
      bottom: 0,
      left: 0,
      width: 100,
      height: 100,
      borderRadius: 999,
      backgroundColor: theme.colors.glowOne,
    },

    emptyInner: {
      zIndex: 1,
      alignItems: "center",
    },

    emptyIconWrap: {
      width: 80,
      height: 80,
      borderRadius: 999,
      backgroundColor: theme.colors.softBg,
      justifyContent: "center",
      alignItems: "center",
      marginBottom: 18,
    },

    emptyTitle: {
      fontSize: 24,
      fontWeight: "800",
      color: theme.colors.foreground,
      marginBottom: 10,
    },

    emptyDescription: {
      fontSize: 14,
      lineHeight: 22,
      color: theme.colors.mutedForeground,
      textAlign: "center",
      marginBottom: 22,
    },

    primaryButtonWrap: {
      marginBottom: 24,
      borderRadius: 16,
    },

    primaryButton: {
      minHeight: 50,
      borderRadius: 16,
      paddingHorizontal: 22,
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "center",
      gap: 8,
    },

    primaryButtonText: {
      color: theme.colors.white || theme.colors.primaryForeground,
      fontSize: 14,
      fontWeight: "700",
    },

    tipsSection: {
      width: "100%",
      paddingTop: 18,
      borderTopWidth: 1,
      borderTopColor: theme.colors.border,
      gap: 14,
    },

    tipItem: {
      flexDirection: "row",
      alignItems: "flex-start",
      gap: 10,
    },

    tipIconWrap: {
      width: 32,
      height: 32,
      borderRadius: 999,
      justifyContent: "center",
      alignItems: "center",
      marginTop: 2,
    },

    tipTextWrap: {
      flex: 1,
    },

    tipTitle: {
      fontSize: 13,
      fontWeight: "700",
      color: theme.colors.foreground,
      marginBottom: 2,
    },

    tipDesc: {
      fontSize: 12,
      lineHeight: 18,
      color: theme.colors.muted,
    },

    koibitoCard: {
      position: "relative",
      overflow: "hidden",
      backgroundColor: theme.colors.card,
      borderRadius: 28,
      padding: 20,
      borderWidth: 1.5,
      borderColor: theme.colors.borderGlass,
      shadowColor: theme.colors.shadowColor || theme.colors.primary,
      shadowOpacity: 0.08,
      shadowRadius: 16,
      shadowOffset: { width: 0, height: 8 },
      elevation: 3,
    },

    koibitoGlowTop: {
      position: "absolute",
      top: 0,
      right: 0,
      width: 120,
      height: 120,
      borderRadius: 999,
      backgroundColor: theme.colors.softPurple,
    },

    koibitoGlowBottom: {
      position: "absolute",
      bottom: 0,
      left: 0,
      width: 90,
      height: 90,
      borderRadius: 999,
      backgroundColor: theme.colors.selectedBg,
    },

    koibitoHeader: {
      flexDirection: "row",
      alignItems: "center",
      gap: 12,
      marginBottom: 16,
      zIndex: 1,
    },

    koibitoAvatar: {
      width: 48,
      height: 48,
      borderRadius: 999,
      backgroundColor: theme.colors.primary,
      justifyContent: "center",
      alignItems: "center",
    },

    koibitoTitle: {
      fontSize: 18,
      fontWeight: "800",
      color: theme.colors.foreground,
    },

    koibitoSubtitle: {
      marginTop: 2,
      fontSize: 12,
      color: theme.colors.muted,
    },

    koibitoInnerCard: {
      backgroundColor: theme.colors.softBg,
      borderRadius: 22,
      padding: 20,
      borderWidth: 1,
      borderColor: theme.colors.softPurple,
      alignItems: "center",
      zIndex: 1,
    },

    koibitoInnerIcon: {
      width: 48,
      height: 48,
      borderRadius: 999,
      backgroundColor: theme.colors.softPurple,
      justifyContent: "center",
      alignItems: "center",
      marginBottom: 12,
    },

    koibitoInnerTitle: {
      fontSize: 16,
      fontWeight: "700",
      color: theme.colors.foreground,
      marginBottom: 8,
    },

    koibitoInnerDesc: {
      fontSize: 13,
      lineHeight: 20,
      color: theme.colors.mutedForeground,
      textAlign: "center",
      marginBottom: 14,
    },

    koibitoFooterHint: {
      flexDirection: "row",
      alignItems: "center",
      gap: 6,
      paddingTop: 12,
      borderTopWidth: 1,
      borderTopColor: theme.colors.border,
      marginBottom: 14,
    },

    koibitoFooterText: {
      fontSize: 12,
      color: theme.colors.muted,
    },

    learnMoreButton: {
      paddingVertical: 4,
    },

    learnMoreText: {
      fontSize: 14,
      fontWeight: "700",
      color: theme.colors.foreground,
    },
  });
