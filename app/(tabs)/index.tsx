import { useTheme } from '@/theme/ThemeContext';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Animated,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { API_BASE_URL } from '../../config/api';

type FeatureItem = {
  title: string;
  emoji: string;
  colors: [string, string, string];
};

type SavedMoodPayload = {
  mood_label: string;
  mood_note: string;
  source: string;
  submitted_at: string;
  user_id?: string | null;
  koibito_id?: string | null;
};

const DEV_DEVICE_ID = 'DEV-001';

const USER_STORAGE_KEY = 'userProfile';
const AUTH_TOKEN_KEY = 'authToken';
const MOOD_DRAFT_KEY = 'homeMoodDraft';
const MOOD_LAST_SUBMITTED_KEY = 'homeMoodLastSubmitted';

const moodScoreMap: Record<string, number> = {
  Happy: 3,
  Sad: -3,
  Stressed: -2,
  Angry: -3,
  Anxious: -2,
  Calm: 2,
  Tired: -1,
  Excited: 4,
};

export default function HomeScreen() {
  const [selectedMood, setSelectedMood] = useState<string | null>(null);
  const [moodText, setMoodText] = useState('');
  const [username, setUsername] = useState('User');
  const [greeting, setGreeting] = useState('Good morning');
  const [dateText, setDateText] = useState('');
  const [isSubmittingMood, setIsSubmittingMood] = useState(false);

  const heartScale = useRef(new Animated.Value(1)).current;
  const floatAnim = useRef(new Animated.Value(0)).current;
  const shimmerAnim = useRef(new Animated.Value(0)).current;

  const moods = [
    { emoji: '😊', label: 'Happy' },
    { emoji: '😔', label: 'Sad' },
    { emoji: '😰', label: 'Stressed' },
    { emoji: '😠', label: 'Angry' },
    { emoji: '😟', label: 'Anxious' },
    { emoji: '😌', label: 'Calm' },
    { emoji: '😴', label: 'Tired' },
    { emoji: '😁', label: 'Excited' },
  ];

  const { theme } = useTheme();
  const styles = useMemo(() => createStyles(theme), [theme]);

  const features: FeatureItem[] = useMemo(
    () => [
      { title: 'My Koibito', emoji: '💜', colors: [theme.colors.card, theme.colors.card, theme.colors.card] },
      { title: 'My Profile', emoji: '👤', colors: [theme.colors.card, theme.colors.card, theme.colors.card] },
      { title: 'Reminder', emoji: '⏰', colors: [theme.colors.card, theme.colors.card, theme.colors.card] },
      { title: 'Diary', emoji: '📖', colors: [theme.colors.card, theme.colors.card, theme.colors.card] },
      { title: 'Games', emoji: '🎮', colors: [theme.colors.card, theme.colors.card, theme.colors.card] },
      { title: 'Shop', emoji: '🛍️', colors: [theme.colors.card, theme.colors.card, theme.colors.card] },
    ],
    [theme]
  );

  const updateGreetingAndDate = useCallback(() => {
    const now = new Date();
    const hour = now.getHours();

    if (hour < 12) setGreeting('Good morning');
    else if (hour < 18) setGreeting('Good afternoon');
    else setGreeting('Good evening');

    setDateText(
      now.toLocaleDateString('en-US', {
        weekday: 'long',
        month: 'long',
        day: 'numeric',
      })
    );
  }, []);

  const loadUserName = useCallback(async () => {
    try {
      const raw = await AsyncStorage.getItem(USER_STORAGE_KEY);
      if (!raw) return;

      const parsed = JSON.parse(raw);
      const actualName =
        parsed?.name ||
        parsed?.username ||
        parsed?.displayName ||
        parsed?.full_name ||
        parsed?.fullName ||
        'User';

      setUsername(actualName);
    } catch (error) {
      console.log('Failed to load user profile:', error);
    }
  }, []);

  const loadSavedMoodDraft = useCallback(async () => {
    try {
      const raw = await AsyncStorage.getItem(MOOD_DRAFT_KEY);
      if (!raw) return;

      const parsed = JSON.parse(raw);
      setSelectedMood(parsed?.selectedMood || null);
      setMoodText(parsed?.moodText || '');
    } catch (error) {
      console.log('Failed to load mood draft:', error);
    }
  }, []);

  const saveMoodDraft = useCallback(async (mood: string | null, text: string) => {
    try {
      await AsyncStorage.setItem(
        MOOD_DRAFT_KEY,
        JSON.stringify({
          selectedMood: mood,
          moodText: text,
        })
      );
    } catch (error) {
      console.log('Failed to save mood draft:', error);
    }
  }, []);

  useEffect(() => {
    updateGreetingAndDate();
    loadUserName();
    loadSavedMoodDraft();

    const greetingTimer = setInterval(updateGreetingAndDate, 60 * 1000);

    Animated.loop(
      Animated.sequence([
        Animated.timing(heartScale, {
          toValue: 1.12,
          duration: 900,
          useNativeDriver: true,
        }),
        Animated.timing(heartScale, {
          toValue: 1,
          duration: 900,
          useNativeDriver: true,
        }),
      ])
    ).start();

    Animated.loop(
      Animated.sequence([
        Animated.timing(floatAnim, {
          toValue: 1,
          duration: 2500,
          useNativeDriver: true,
        }),
        Animated.timing(floatAnim, {
          toValue: 0,
          duration: 2500,
          useNativeDriver: true,
        }),
      ])
    ).start();

    shimmerAnim.setValue(0);
    Animated.loop(
      Animated.timing(shimmerAnim, {
        toValue: 1,
        duration: 4000,
        useNativeDriver: true,
      })
    ).start();

    return () => {
      clearInterval(greetingTimer);
    };
  }, [
    heartScale,
    floatAnim,
    shimmerAnim,
    updateGreetingAndDate,
    loadUserName,
    loadSavedMoodDraft,
  ]);

  const handleMoodSelect = async (moodLabel: string) => {
    setSelectedMood(moodLabel);
    await saveMoodDraft(moodLabel, moodText);
  };

  const handleMoodTextChange = async (text: string) => {
    const words = text.trim().split(/\s+/).filter(Boolean);

    if (words.length <= 50 || text.length < moodText.length) {
      setMoodText(text);
      await saveMoodDraft(selectedMood, text);
    }
  };

  const submitMood = async () => {
    if (!selectedMood) {
      Alert.alert('Pick a mood first', 'Choose one mood so Koibito knows your vibe today.');
      return;
    }

    const trimmedNote = moodText.trim();

    setIsSubmittingMood(true);

    try {
      const [token, rawUser, rawKoibitoId, rawDeviceId] = await Promise.all([
        AsyncStorage.getItem(AUTH_TOKEN_KEY),
        AsyncStorage.getItem(USER_STORAGE_KEY),
        AsyncStorage.getItem('activeKoibitoId'),
        AsyncStorage.getItem('activeDeviceId'),
      ]);

      let parsedUser: any = null;

      try {
        parsedUser = rawUser ? JSON.parse(rawUser) : null;
      } catch {
        parsedUser = null;
      }

      const selectedMoodEmoji = moods.find((m) => m.label === selectedMood)?.emoji || '';
      const deviceId = rawDeviceId || DEV_DEVICE_ID;

      const localPayload: SavedMoodPayload = {
        mood_label: selectedMood,
        mood_note: trimmedNote,
        source: 'home_checkin',
        submitted_at: new Date().toISOString(),
        user_id: parsedUser?.id || parsedUser?.user_id || null,
        koibito_id: rawKoibitoId || null,
      };

      await AsyncStorage.setItem(MOOD_LAST_SUBMITTED_KEY, JSON.stringify(localPayload));
      await AsyncStorage.setItem(
        MOOD_DRAFT_KEY,
        JSON.stringify({
          selectedMood,
          moodText,
        })
      );

      const response = await fetch(`${API_BASE_URL}/device/${deviceId}/command`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({
          command_type: 'owner_mood_update',
          payload: {
            mood: selectedMood.toLowerCase(),
            emoji: selectedMoodEmoji,
            note: trimmedNote,
            score: moodScoreMap[selectedMood] ?? 0,
            source: 'home_checkin',
            submitted_at: new Date().toISOString(),
          },
        }),
      });

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(errorText || 'Failed to submit mood');
      }

      Alert.alert('Saved', 'Mood sent. Koibito now has today’s emotional patch notes.');
    } catch (error) {
      console.log('Mood submit error:', error);
      Alert.alert(
        'Saved locally',
        'Mood was saved on the app, but backend/Pi sync failed. Tiny goblin escaped.'
      );
    } finally {
      setIsSubmittingMood(false);
    }
  };

  const handleFeaturePress = (title: string) => {
    if (title === 'My Koibito') router.push('/my-koibito' as any);
    else if (title === 'My Profile') router.push('/profile' as any);
    else if (title === 'Reminder') router.push('/reminders' as any);
    else if (title === 'Diary') router.push('/diary' as any);
    else if (title === 'Games') router.push('/games' as any);
    else if (title === 'Shop') router.push('/shop' as any);
  };

  const translateY = floatAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [0, 0],
  });

  const shimmerTranslate = shimmerAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [-120, 120],
  });

  const wordCount = moodText.trim().split(/\s+/).filter(Boolean).length;

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
      bounces={false}
    >
      <View style={styles.hero}>
        <View style={styles.glowOrb} />

        <View style={styles.greetingBadge}>
          <Text style={styles.smallGreeting}>{greeting},</Text>
        </View>

        <LinearGradient
          colors={[theme.colors.primary, theme.colors.secondary]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 0 }}
          style={styles.namePill}
        >
          <Text style={styles.bigName}>{username}</Text>
        </LinearGradient>

        <Animated.Text style={[styles.heart, { transform: [{ scale: heartScale }] }]}>
          💜
        </Animated.Text>

        <Text style={styles.date}>{dateText}</Text>
      </View>

      <View style={styles.mainCard}>
        <Text style={styles.cardTitle}>How are you feeling today?</Text>

        <View style={styles.moodGrid}>
          {moods.map((mood) => (
            <Pressable
              key={mood.label}
              onPress={() => handleMoodSelect(mood.label)}
              style={({ pressed }) => [
                styles.moodButton,
                selectedMood === mood.label && styles.moodButtonActive,
                pressed && styles.pressedScale,
              ]}
            >
              <Text style={styles.moodEmoji}>{mood.emoji}</Text>
              <Text style={styles.moodLabel}>{mood.label}</Text>
            </Pressable>
          ))}
        </View>

        <TextInput
          style={styles.input}
          placeholder="Today I'm feeling..."
          placeholderTextColor={theme.colors.mutedForeground}
          value={moodText}
          onChangeText={handleMoodTextChange}
          multiline
        />

        <Text style={styles.wordCount}>{wordCount}/50 words</Text>

        <Pressable
          onPress={submitMood}
          disabled={isSubmittingMood}
          style={({ pressed }) => [
            styles.saveMoodButton,
            pressed && !isSubmittingMood && styles.pressedScale,
            isSubmittingMood && styles.saveMoodButtonDisabled,
          ]}
        >
          {isSubmittingMood ? (
            <ActivityIndicator color={theme.colors.primary} size="small" />
          ) : (
            <Text style={styles.saveMoodButtonText}>Save today’s mood</Text>
          )}
        </Pressable>
      </View>

      <View style={styles.featureGrid}>
        {features.map((feature) => (
          <Animated.View
            key={feature.title}
            style={[styles.featureAnimatedWrap, { transform: [{ translateY }] }]}
          >
            <Pressable
              onPress={() => handleFeaturePress(feature.title)}
              style={({ pressed }) => [
                styles.featurePressable,
                pressed && styles.pressedScale,
              ]}
            >
              <LinearGradient
                colors={feature.colors}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={styles.featureCard}
              >
                <Animated.View
                  pointerEvents="none"
                  style={[
                    styles.shimmer,
                    {
                      transform: [
                        { translateX: shimmerTranslate },
                        { rotate: '20deg' },
                      ],
                    },
                  ]}
                />

                <Text style={styles.featureEmoji}>{feature.emoji}</Text>
                <Text style={styles.featureTitle}>{feature.title}</Text>
              </LinearGradient>
            </Pressable>
          </Animated.View>
        ))}
      </View>
    </ScrollView>
  );
}

const createStyles = (theme: any) =>
  StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor:
        theme.colors.screenBackground ||
        theme.colors.backgroundSolid ||
        theme.colors.background,
    },
    content: {
      paddingHorizontal: 16,
      paddingTop: 24,
      paddingBottom: 170,
    },
    hero: {
      alignItems: 'center',
      marginTop: 18,
      marginBottom: 8,
      position: 'relative',
    },
    glowOrb: {
      position: 'absolute',
      top: -18,
      width: 230,
      height: 92,
      borderRadius: 999,
      backgroundColor: theme.colors.heroGlowBackground || theme.colors.primary,
      shadowColor: theme.colors.heroGlowShadow || theme.colors.primary,
      shadowOpacity: 0.20,
      shadowRadius: 24,
      shadowOffset: { width: 0, height: 8 },
      elevation: 8,
    },
    greetingBadge: {
      paddingHorizontal: 16,
      paddingVertical: 6,
      borderRadius: 999,
      backgroundColor: theme.colors.greetingBadgeBackground || theme.colors.card,
      borderWidth: 1,
      borderColor: theme.colors.greetingBadgeBorder || theme.colors.border,
      marginBottom: 4,
    },
    smallGreeting: {
      fontSize: 13,
      color: theme.colors.smallGreetingText || theme.colors.foreground,
      fontWeight: '500',
    },
    namePill: {
      borderRadius: 999,
      paddingHorizontal: 18,
      paddingVertical: 2,
      marginTop: -2,
      shadowColor: theme.colors.namePillShadow || theme.colors.primary,
      shadowOpacity: 0.18,
      shadowRadius: 12,
      shadowOffset: { width: 0, height: 6 },
      elevation: 5,
    },
    bigName: {
      fontSize: 25,
      fontWeight: '800',
      color: theme.colors.white,
      lineHeight: 26,
    },
    heart: {
      fontSize: 18,
      marginTop: 2,
    },
    date: {
      marginTop: 4,
      fontSize: 12,
      color: theme.colors.dateText || theme.colors.mutedForeground,
      fontWeight: '500',
    },
    mainCard: {
      borderRadius: 28,
      padding: 14,
      marginBottom: 12,
      backgroundColor: theme.colors.mainCardBackground || theme.colors.card,
      borderWidth: 1,
      borderColor: theme.colors.mainCardBorder || theme.colors.border,
      shadowColor: theme.colors.mainCardShadow || theme.colors.primary,
      shadowOpacity: 0.22,
      shadowRadius: 20,
      shadowOffset: { width: 0, height: 10 },
      elevation: 8,
    },
    cardTitle: {
      textAlign: 'center',
      fontSize: 16,
      fontWeight: '700',
      color: theme.colors.cardTitleText || theme.colors.foreground,
      marginBottom: 10,
    },
    moodGrid: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      justifyContent: 'space-between',
    },
    moodButton: {
      width: '23%',
      backgroundColor: theme.colors.moodButtonBackground || theme.colors.card,
      borderRadius: 18,
      paddingVertical: 12,
      alignItems: 'center',
      marginBottom: 10,
      borderWidth: 1,
      borderColor: theme.colors.moodButtonBorder || theme.colors.border,
      shadowColor: theme.colors.moodButtonShadow || theme.colors.primary,
      shadowOpacity: 0.25,
      shadowRadius: 10,
      shadowOffset: { width: 0, height: 4 },
      elevation: 3,
    },
    moodButtonActive: {
      backgroundColor: theme.colors.moodButtonActiveBackground || theme.colors.accent,
      borderColor: theme.colors.moodButtonActiveBorder || theme.colors.primary,
    },
    moodEmoji: {
      fontSize: 24,
      marginBottom: 3,
    },
    moodLabel: {
      fontSize: 11,
      color: theme.colors.moodLabelText || theme.colors.foreground,
    },
    input: {
      marginTop: 2,
      backgroundColor: theme.colors.inputBackground || theme.colors.card,
      borderRadius: 18,
      paddingHorizontal: 14,
      paddingVertical: 11,
      color: theme.colors.inputText || theme.colors.foreground,
      borderWidth: 1,
      borderColor: theme.colors.inputBorder || theme.colors.border,
      minHeight: 78,
      textAlignVertical: 'top',
    },
    wordCount: {
      marginTop: 4,
      textAlign: 'right',
      fontSize: 10,
      color: theme.colors.wordCountText || theme.colors.mutedForeground,
    },
    saveMoodButton: {
      marginTop: 10,
      backgroundColor: theme.colors.saveMoodButtonBackground || theme.colors.primary,
      borderRadius: 18,
      paddingVertical: 12,
      alignItems: 'center',
      justifyContent: 'center',
      shadowColor: theme.colors.saveMoodButtonShadow || theme.colors.primary,
      shadowOpacity: 0.18,
      shadowRadius: 10,
      shadowOffset: { width: 0, height: 5 },
      elevation: 4,
    },
    saveMoodButtonDisabled: {
      opacity: 0.75,
    },
    saveMoodButtonText: {
      color: theme.colors.white,
      fontSize: 13,
      fontWeight: '700',
    },
    featureGrid: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      justifyContent: 'space-between',
      rowGap: 10,
      columnGap: 8,
      marginTop: 2,
    },
    featureAnimatedWrap: {
      width: '48%',
    },
    featurePressable: {
      width: '100%',
    },
    featureCard: {
      height: 98,
      borderRadius: 24,
      justifyContent: 'center',
      alignItems: 'center',
      paddingVertical: 12,
      borderWidth: 1,
      borderColor: theme.colors.borderGlass || theme.colors.border,
      backgroundColor: theme.colors.card,
      shadowColor: theme.colors.shadowColor || theme.colors.primary,
      shadowOpacity: 0.12,
      shadowRadius: 14,
      shadowOffset: { width: 0, height: 7 },
      elevation: 4,
      overflow: 'hidden',
    },
    shimmer: {
      position: 'absolute',
      width: 70,
      height: '135%',
      backgroundColor: theme.colors.featureShimmer || 'rgba(255,255,255,0.35)',
      opacity: 0.08,
    },
    featureEmoji: {
      width: 42,
      height: 42,
      borderRadius: 21,
      backgroundColor: theme.colors.softBg,
      textAlign: 'center',
      textAlignVertical: 'center',
      fontSize: 20,
      lineHeight: 42,
      marginBottom: 8,
      overflow: 'hidden',
    },
    featureTitle: {
      fontSize: 14,
      fontWeight: '700',
      color: theme.colors.foreground,
    },
    pressedScale: {
      transform: [{ scale: 0.97 }],
    },
  });