import { useTheme } from '@/theme/ThemeContext';
import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { router } from 'expo-router';
import React, { useEffect, useMemo, useState } from 'react';
import {
  Alert,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';

export type DiaryEntry = {
  id: string;
  date: string;
  day: string;
  content: string;
  timestamp: number;
};

export type KoibitoComment = {
  id: string;
  date: string;
  comment: string;
  timestamp: number;
  entryId?: string;
  commenterType?: 'user' | 'koibito';
  koibitoId?: string | null;
  koibitoName?: string | null;
};

type Props = {
  entries: DiaryEntry[];
  setEntries: React.Dispatch<React.SetStateAction<DiaryEntry[]>>;
  comments: KoibitoComment[];
  setComments: React.Dispatch<React.SetStateAction<KoibitoComment[]>>;
};

const PASSWORD_KEY = 'koibito_diary_password';
const RETENTION_KEY = 'koibito_diary_retention';
const KOIBITO_DIARY_MODE_KEY = 'koibito_settings_interactions_diary_mode';
const API_BASE_URL = (process.env.EXPO_PUBLIC_API_BASE_URL || '').replace(/\/$/, '');

type KoibitoGeneratedEntry = {
  id: string;
  date: string;
  title?: string;
  content: string;
  timestamp: number;
};

type KoibitoApiEntry = {
  id: string;
  koibito_id: string;
  koibito_name: string;
  entry_text: string;
  date: string;
  created_at?: string;
};

type KoibitoApiComment = {
  id: string;
  diary_id: string;
  koibito_id?: string | null;
  koibito_name?: string | null;
  comment_text: string;
  created_at?: string;
  commenter_type?: 'user' | 'koibito';
};

type KoibitoDiaryResponse = {
  success?: boolean;
  primary_koibito?: {
    id: string;
    name: string;
  } | null;
  entries?: KoibitoApiEntry[];
  comments?: KoibitoApiComment[];
};

async function getAuthToken() {
  const tokenKeys = ['token', 'authToken', 'accessToken', 'userToken'];

  for (const key of tokenKeys) {
    const value = await AsyncStorage.getItem(key);
    if (value) return value;
  }

  return null;
}

async function getKoibitoDiaryPovEnabled() {
  const value = await AsyncStorage.getItem(KOIBITO_DIARY_MODE_KEY);
  if (value === 'true') return true;
  if (value === 'false') return false;

  return true;
}

async function apiRequest(path: string, options: RequestInit = {}) {
  if (!API_BASE_URL) {
    throw new Error('Missing EXPO_PUBLIC_API_BASE_URL');
  }

  const token = await getAuthToken();
  if (!token) {
    throw new Error('Missing auth token');
  }

  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
      ...(options.headers || {}),
    },
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(data?.message || 'Request failed');
  }

  return data;
}

function formatTimestamp(value?: string | number) {
  if (typeof value === 'number') return value;
  if (!value) return Date.now();

  const parsed = new Date(value).getTime();
  return Number.isFinite(parsed) ? parsed : Date.now();
}

function formatDay(dateString: string) {
  const date = new Date(`${dateString}T12:00:00`);
  const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  return days[date.getDay()] || '';
}

function mapUserEntryToDiaryEntry(row: any): DiaryEntry {
  return {
    id: String(row.id),
    date: row.date,
    day: formatDay(row.date),
    content: row.entry_text || '',
    timestamp: formatTimestamp(row.created_at),
  };
}

function mapKoibitoEntryToGeneratedEntry(row: KoibitoApiEntry): KoibitoGeneratedEntry {
  return {
    id: String(row.id),
    date: row.date,
    title: row.koibito_name || undefined,
    content: row.entry_text || '',
    timestamp: formatTimestamp(row.created_at),
  };
}

function mapCommentToUiComment(row: KoibitoApiComment, entriesById: Map<string, KoibitoGeneratedEntry>): KoibitoComment {
  const linkedEntry = entriesById.get(String(row.diary_id));

  return {
    id: String(row.id),
    date: linkedEntry?.date || '',
    comment: row.comment_text || '',
    timestamp: formatTimestamp(row.created_at),
    entryId: String(row.diary_id),
    commenterType: row.commenter_type || 'user',
    koibitoId: row.koibito_id ? String(row.koibito_id) : null,
    koibitoName: row.koibito_name || null,
  };
}


export function KoibitoDiaryContent({
  entries,
  setEntries,
  comments,
  setComments,
}: Props) {

  const { theme } = useTheme();
  
  const styles = useMemo(() => createStyles(theme), [theme]);

  
  const [currentDate, setCurrentDate] = useState(new Date());
  const [isWriting, setIsWriting] = useState(false);
  const [currentContent, setCurrentContent] = useState('');
  const [selectedEntry, setSelectedEntry] = useState<DiaryEntry | null>(null);

  const [showCalendar, setShowCalendar] = useState(false);
  const [showMenu, setShowMenu] = useState(false);

  const [showLockModal, setShowLockModal] = useState(false);
  const [showUnlockModal, setShowUnlockModal] = useState(false);
  const [showSettingsModal, setShowSettingsModal] = useState(false);

  const [password, setPassword] = useState('');
  const [unlockPassword, setUnlockPassword] = useState('');
  const [isLocked, setIsLocked] = useState(false);
  const [entryRetention, setEntryRetention] = useState<'7days' | '30days' | 'forever'>('forever');

  const [showCommentInput, setShowCommentInput] = useState(false);
  const [commentText, setCommentText] = useState('');
  const [koibitoEntries, setKoibitoEntries] = useState<KoibitoGeneratedEntry[]>([]);
  const [primaryKoibitoId, setPrimaryKoibitoId] = useState<string | null>(null);
  const [koibitoDiaryEnabled, setKoibitoDiaryEnabled] = useState(true);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    const loadSettings = async () => {
      try {
        const [savedPassword, savedRetention, diaryPovEnabled] = await Promise.all([
          AsyncStorage.getItem(PASSWORD_KEY),
          AsyncStorage.getItem(RETENTION_KEY),
          getKoibitoDiaryPovEnabled(),
        ]);

        setIsLocked(!!savedPassword);
        setKoibitoDiaryEnabled(diaryPovEnabled);

        if (
          savedRetention === '7days' ||
          savedRetention === '30days' ||
          savedRetention === 'forever'
        ) {
          setEntryRetention(savedRetention);
        }

        const [userDiaryResponse, koibitoDiaryResponse] = await Promise.all([
          apiRequest('/diary/user'),
          apiRequest('/diary/koibito'),
        ]);

        const mappedUserEntries = Array.isArray(userDiaryResponse?.entries)
          ? userDiaryResponse.entries.map(mapUserEntryToDiaryEntry)
          : [];

        setEntries(mappedUserEntries);

        const koibitoData = (koibitoDiaryResponse || {}) as KoibitoDiaryResponse;
        const primaryKoibito = koibitoData.primary_koibito || null;
        setPrimaryKoibitoId(primaryKoibito?.id || null);

        const mappedKoibitoEntries = Array.isArray(koibitoData.entries)
          ? koibitoData.entries
              .filter((entry) => !primaryKoibito?.id || String(entry.koibito_id) === String(primaryKoibito.id))
              .map(mapKoibitoEntryToGeneratedEntry)
          : [];

        setKoibitoEntries(diaryPovEnabled ? mappedKoibitoEntries : []);

        const entriesById = new Map(mappedKoibitoEntries.map((entry) => [String(entry.id), entry]));
        const mappedComments = Array.isArray(koibitoData.comments)
          ? koibitoData.comments
              .map((comment) => mapCommentToUiComment(comment, entriesById))
              .filter(
                (comment) =>
                  !!comment.entryId &&
                  entriesById.has(String(comment.entryId))
              )
          : [];

        setComments(diaryPovEnabled ? mappedComments : []);
      } catch (error) {
        console.log('Failed to load diary settings:', error);
        setEntries([]);
        setComments([]);
        setKoibitoEntries([]);
        setPrimaryKoibitoId(null);
      } finally {
        setLoaded(true);
      }
    };

    loadSettings();
  }, [setComments, setEntries]);

  const saveEntries = async (newEntries: DiaryEntry[]) => {
    setEntries(newEntries);
  };

  const saveComments = async (newComments: KoibitoComment[]) => {
    setComments(newComments);
  };

  const formatDate = (date: Date) => {
    return date.toLocaleDateString('en-US', {
      month: 'long',
      day: 'numeric',
      year: 'numeric',
    });
  };

  const getDayOfWeek = (date: Date) => {
    const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
    return days[date.getDay()];
  };

  const getDateKey = (date: Date) => {
    return date.toISOString().split('T')[0];
  };

  const currentEntry = useMemo(() => {
    const dateKey = getDateKey(currentDate);
    return entries.find((entry) => entry.date === dateKey) || null;
  }, [entries, currentDate]);

  const currentKoibitoEntry = useMemo(() => {
    const dateKey = getDateKey(currentDate);
    return koibitoEntries.find((entry) => entry.date === dateKey) || null;
  }, [koibitoEntries, currentDate]);

  const sortedEntries = useMemo(() => {
    return [...entries].sort((a, b) => b.timestamp - a.timestamp);
  }, [entries]);

  const getCurrentDateComments = () => {
    const dateKey = getDateKey(currentDate);
    return comments
      .filter((comment) => comment.date === dateKey)
      .sort((a, b) => a.timestamp - b.timestamp);
  };

  const formatTime = (timestamp: number) => {
    const date = new Date(timestamp);
    return date.toLocaleTimeString('en-US', {
      hour: 'numeric',
      minute: '2-digit',
    });
  };

  const viewEntry = (entry: DiaryEntry) => {
    setSelectedEntry(entry);
    setIsWriting(false);
    setCurrentContent('');
  };

  const startWriting = () => {
    if (currentEntry) setCurrentContent(currentEntry.content);
    else setCurrentContent('');
    setIsWriting(true);
    setSelectedEntry(null);
  };

  const handleSaveEntry = async () => {
    if (!currentContent.trim()) return;

    const dateKey = getDateKey(currentDate);
    const existingEntry = currentEntry;

    try {
      if (existingEntry) {
        const response = await apiRequest(`/diary/user/${existingEntry.id}`, {
          method: 'PATCH',
          body: JSON.stringify({
            entry_text: currentContent.trim(),
            date: dateKey,
          }),
        });

        const updatedEntry = mapUserEntryToDiaryEntry(response.entry);
        const updatedEntries = entries.map((entry) =>
          entry.id === existingEntry.id ? updatedEntry : entry
        );
        await saveEntries(updatedEntries);
      } else {
        const response = await apiRequest('/diary/user', {
          method: 'POST',
          body: JSON.stringify({
            entry_text: currentContent.trim(),
            date: dateKey,
          }),
        });

        const newEntry = mapUserEntryToDiaryEntry(response.entry);
        await saveEntries([...entries, newEntry]);
      }

      setIsWriting(false);
      setCurrentContent('');
    } catch (error) {
      console.log('Failed to save diary entry:', error);
      Alert.alert('Could not save entry', 'Please try again.');
    }
  };

  const handleDeleteEntry = (id: string) => {
    Alert.alert('Delete entry?', 'This cannot be undone.', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          try {
            await apiRequest(`/diary/user/${id}`, {
              method: 'DELETE',
            });

            const updated = entries.filter((entry) => entry.id !== id);
            await saveEntries(updated);
            if (selectedEntry?.id === id) setSelectedEntry(null);
            if (currentEntry?.id === id) setIsWriting(false);
          } catch (error) {
            console.log('Failed to delete diary entry:', error);
            Alert.alert('Could not delete entry', 'Please try again.');
          }
        },
      },
    ]);
  };

  const goToPreviousDay = () => {
    const newDate = new Date(currentDate);
    newDate.setDate(newDate.getDate() - 1);
    setCurrentDate(newDate);
    setIsWriting(false);
    setCurrentContent('');
    setSelectedEntry(null);
  };

  const goToNextDay = () => {
    const newDate = new Date(currentDate);
    newDate.setDate(newDate.getDate() + 1);
    setCurrentDate(newDate);
    setIsWriting(false);
    setCurrentContent('');
    setSelectedEntry(null);
  };

  const goToToday = () => {
    setCurrentDate(new Date());
    setIsWriting(false);
    setCurrentContent('');
    setSelectedEntry(null);
  };

  const handleDateSelect = (dateString: string) => {
    const selectedDate = new Date(`${dateString}T12:00:00`);
    if (isNaN(selectedDate.getTime())) return;
    setCurrentDate(selectedDate);
    setShowCalendar(false);
    setIsWriting(false);
    setCurrentContent('');
    setSelectedEntry(null);
  };

  const handleLockDiary = async () => {
    if (!password.trim()) return;
    try {
      await AsyncStorage.setItem(PASSWORD_KEY, password);
      setIsLocked(true);
      setPassword('');
      setShowLockModal(false);
      Alert.alert('Diary locked', 'Your diary is now protected.');
    } catch (error) {
      console.log('Failed to lock diary:', error);
    }
  };

  const handleUnlockDiary = async () => {
    try {
      const savedPassword = await AsyncStorage.getItem(PASSWORD_KEY);
      if (unlockPassword && unlockPassword === savedPassword) {
        await AsyncStorage.removeItem(PASSWORD_KEY);
        setIsLocked(false);
        setUnlockPassword('');
        setShowUnlockModal(false);
        Alert.alert('Diary unlocked', 'Password removed.');
      } else {
        Alert.alert('Wrong password', 'Try again.');
      }
    } catch (error) {
      console.log('Failed to unlock diary:', error);
    }
  };

  const handleSaveSettings = async () => {
    try {
      await AsyncStorage.setItem(RETENTION_KEY, entryRetention);
      setShowSettingsModal(false);
      Alert.alert('Saved', 'Diary settings updated.');
    } catch (error) {
      console.log('Failed to save diary settings:', error);
    }
  };

  const handleClearEntries = (type: 'my' | 'koibito') => {
    Alert.alert(
      type === 'my' ? 'Clear my diary?' : 'Clear Koibito comments?',
      'This cannot be undone.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Clear',
          style: 'destructive',
          onPress: async () => {
            try {
              if (type === 'my') {
                await Promise.all(
                  entries.map((entry) =>
                    apiRequest(`/diary/user/${entry.id}`, {
                      method: 'DELETE',
                    }).catch(() => null)
                  )
                );
                await saveEntries([]);
                setSelectedEntry(null);
                setIsWriting(false);
              } else {
                await apiRequest('/diary/koibito/comments/user', {
                  method: 'DELETE',
                });
                await saveComments([]);
              }
            } catch (error) {
              console.log('Failed to clear diary data:', error);
              Alert.alert('Could not clear diary data', 'Please try again.');
            }
          },
        },
      ]
    );
  };

  const handleSendComment = async () => {
    if (!commentText.trim() || !currentKoibitoEntry || !koibitoDiaryEnabled) return;

    try {
      const response = await apiRequest(`/diary/koibito/${currentKoibitoEntry.id}/comment`, {
        method: 'POST',
        body: JSON.stringify({
          commenter_type: 'user',
          koibito_id: 0,
          koibito_name: 'You',
          comment_text: commentText.trim(),
        }),
      });

      const newComment: KoibitoComment = {
        id: String(response.comment.id),
        date: currentKoibitoEntry.date,
        comment: response.comment.comment_text || commentText.trim(),
        timestamp: formatTimestamp(response.comment.created_at),
        entryId: String(currentKoibitoEntry.id),
        commenterType: 'user',
        koibitoId: response.comment.koibito_id ? String(response.comment.koibito_id) : null,
        koibitoName: response.comment.koibito_name || 'You',
      };

      await saveComments([...comments, newComment]);
      setCommentText('');
      setShowCommentInput(false);
    } catch (error) {
      console.log('Failed to send comment:', error);
      Alert.alert('Could not send comment', 'Please try again.');
    }
  };

  if (!loaded) {
    return (
      <View style={[styles.container, styles.loadingWrap]}>
        <Text style={styles.headerTitle}>Loading diary...</Text>
      </View>
    );
  }

  return (
    <>
      <ScrollView contentContainerStyle={styles.container} showsVerticalScrollIndicator={false}
      keyboardShouldPersistTaps="handled">
        <View style={styles.header}>
          <View style={styles.headerRow}>
            <Pressable onPress={() => router.push('/' as any)} style={styles.roundButton}>
              <Ionicons name="arrow-back" size={18} color={theme.colors.foreground} />
            </Pressable>

            <View style={styles.headerTextWrap}>
              <Text style={styles.headerTitle}>My Diary</Text>
              <Text style={styles.headerSubtitle}>Your personal moments 📖</Text>
            </View>

            <View style={styles.menuWrap}>
              <Pressable onPress={() => setShowMenu(!showMenu)} style={styles.roundButton}>
                <Ionicons name="ellipsis-vertical" size={18} color={theme.colors.foreground} />
              </Pressable>

              {showMenu && (
                <View style={styles.menuCard}>
                  {isLocked ? (
                    <Pressable
                      onPress={() => {
                        setShowMenu(false);
                        setShowUnlockModal(true);
                      }}
                      style={styles.menuItem}
                    >
                      <Ionicons name="lock-open-outline" size={16} color={theme.colors.primary} />
                      <View>
                        <Text style={styles.menuItemTitle}>Unlock Diary</Text>
                        <Text style={styles.menuItemSub}>Remove password</Text>
                      </View>
                    </Pressable>
                  ) : (
                    <Pressable
                      onPress={() => {
                        setShowMenu(false);
                        setShowLockModal(true);
                      }}
                      style={styles.menuItem}
                    >
                      <Ionicons name="lock-closed-outline" size={16} color={theme.colors.primary} />
                      <View>
                        <Text style={styles.menuItemTitle}>Lock Diary</Text>
                        <Text style={styles.menuItemSub}>Set password</Text>
                      </View>
                    </Pressable>
                  )}

                  <View style={styles.menuDivider} />

                  <Pressable
                    onPress={() => {
                      setShowMenu(false);
                      setShowSettingsModal(true);
                    }}
                    style={styles.menuItem}
                  >
                    <Ionicons name="settings-outline" size={16} color={theme.colors.primary} />
                    <View>
                      <Text style={styles.menuItemTitle}>Settings</Text>
                      <Text style={styles.menuItemSub}>Customize your diary</Text>
                    </View>
                  </Pressable>
                </View>
              )}
            </View>
          </View>
        </View>

        <View style={styles.body}>
          <View style={styles.dateCard}>
            <View style={styles.dateNavRow}>
              <Pressable onPress={goToPreviousDay} style={styles.dateNavButton}>
                <Ionicons name="chevron-back" size={18} color={theme.colors.primary} />
              </Pressable>

              <Pressable onPress={() => setShowCalendar(true)} style={styles.dateCenter}>
                <Text style={styles.dateDay}>{getDayOfWeek(currentDate)}</Text>
                <Text style={styles.dateFull}>{formatDate(currentDate)}</Text>
                {getDateKey(currentDate) === getDateKey(new Date()) && (
                  <Text style={styles.todayText}>Today</Text>
                )}
              </Pressable>

              <Pressable onPress={goToNextDay} style={styles.dateNavButton}>
                <Ionicons name="chevron-forward" size={18} color={theme.colors.primary} />
              </Pressable>
            </View>

            {getDateKey(currentDate) !== getDateKey(new Date()) && (
              <Pressable onPress={goToToday} style={styles.todayButton}>
                <Text style={styles.todayButtonText}>Go to Today</Text>
              </Pressable>
            )}
          </View>

          {isWriting && (
            <View style={styles.sectionCard}>
              <View style={styles.sectionHeaderRow}>
                <Ionicons name="calendar-outline" size={18} color={theme.colors.primary} />
                <Text style={styles.sectionHeaderText}>
                  {getDayOfWeek(currentDate)}, {formatDate(currentDate)}
                </Text>
              </View>

              <TextInput
                value={currentContent}
                onChangeText={setCurrentContent}
                placeholder="Dear diary..."
                multiline
                textAlignVertical="top"
                style={styles.textarea}
                placeholderTextColor={theme.colors.mutedForeground || theme.colors.muted}
              />

              <View style={styles.actionRow}>
                <Pressable
                  onPress={handleSaveEntry}
                  disabled={!currentContent.trim()}
                  style={[
                    styles.primaryButton,
                    !currentContent.trim() && styles.disabledButton,
                  ]}
                >
                  <Text style={styles.primaryButtonText}>Save Entry</Text>
                </Pressable>

                <Pressable
                  onPress={() => {
                    setIsWriting(false);
                    setCurrentContent('');
                  }}
                  style={styles.secondaryButton}
                >
                  <Text style={styles.secondaryButtonText}>Cancel</Text>
                </Pressable>
              </View>
            </View>
          )}

          {!isWriting && currentEntry && !selectedEntry && (
            <View style={styles.sectionCard}>
              <View style={styles.entryHeader}>
                <View style={styles.sectionHeaderRow}>
                  <Ionicons name="book-outline" size={18} color={theme.colors.primary} />
                  <Text style={styles.sectionHeaderText}>
                    {currentEntry.day}, {formatDate(new Date(currentEntry.date))}
                  </Text>
                </View>

                <View style={styles.entryActions}>
                  <Pressable onPress={startWriting} style={styles.iconActionPink}>
                    <Ionicons name="create-outline" size={16} color={theme.colors.white || theme.colors.primaryForeground} />
                  </Pressable>
                  <Pressable
                    onPress={() => handleDeleteEntry(currentEntry.id)}
                    style={styles.iconActionDelete}
                  >
                    <Ionicons name="trash-outline" size={16} color={theme.colors.danger} />
                  </Pressable>
                </View>
              </View>

              <Text style={styles.entryText}>{currentEntry.content}</Text>
            </View>
          )}

          {selectedEntry && (
            <View style={styles.sectionCard}>
              <View style={styles.entryHeader}>
                <View style={styles.sectionHeaderRow}>
                  <Ionicons name="book-outline" size={18} color={theme.colors.primary} />
                  <Text style={styles.sectionHeaderText}>
                    {selectedEntry.day}, {formatDate(new Date(selectedEntry.date))}
                  </Text>
                </View>

                <View style={styles.entryActions}>
                  <Pressable
                    onPress={() => setSelectedEntry(null)}
                    style={styles.secondarySmallButton}
                  >
                    <Text style={styles.secondarySmallButtonText}>Close</Text>
                  </Pressable>
                  <Pressable
                    onPress={() => handleDeleteEntry(selectedEntry.id)}
                    style={styles.iconActionDelete}
                  >
                    <Ionicons name="trash-outline" size={16} color={theme.colors.danger} />
                  </Pressable>
                </View>
              </View>

              <Text style={styles.entryText}>{selectedEntry.content}</Text>
            </View>
          )}

          {!isWriting && !currentEntry && !selectedEntry && (
            <View style={styles.sectionCardCenter}>
              <Ionicons name="book-outline" size={40} color={theme.colors.primary} />
              <Text style={styles.noEntryText}>No entry for this date</Text>
              <Pressable onPress={startWriting} style={styles.primaryButtonCompact}>
                <Text style={styles.primaryButtonText}>Write Entry</Text>
              </Pressable>
            </View>
          )}

          <View style={styles.koibitoCard}>
            <View style={styles.koibitoHeader}>
              <View style={styles.koibitoAvatar}>
                <Ionicons name="heart" size={22} color={theme.colors.white || theme.colors.primaryForeground} />
              </View>

              <View>
                <Text style={styles.koibitoTitle}>Koibito&apos;s POV Diary</Text>
                <Text style={styles.koibitoSubtitle}>Your companion&apos;s perspective 💜</Text>
              </View>
            </View>

            <View style={styles.koibitoInnerCard}>
              <View style={styles.koibitoEntryHeader}>
                <Ionicons name="sparkles" size={18} color={theme.colors.secondary} />
                <View style={styles.koibitoEntryTextWrap}>
                  <Text style={styles.koibitoEntryMeta}>Today&apos;s Observation</Text>
                  <Text style={styles.koibitoEntryText}>
                    {koibitoDiaryEnabled
                      ? currentKoibitoEntry?.content || 'No Koibito POV diary entry for this date yet.'
                      : 'Koibito POV diary is turned off in settings.'}
                  </Text>
                </View>
              </View>

              <View style={styles.koibitoMetaFooter}>
                <View style={styles.koibitoMetaItem}>
                  <Ionicons name="calendar-outline" size={12} color="#8A8294" />
                  <Text style={styles.koibitoMetaText}>{formatDate(currentDate)}</Text>
                </View>
                <View style={styles.koibitoMetaItem}>
                  <Ionicons name="heart" size={12} color={theme.colors.primary} />
                  <Text style={styles.koibitoMetaText}>Written with love by Koibito</Text>
                </View>
              </View>

              <Pressable
                onPress={() => setShowCommentInput(!showCommentInput)}
                style={styles.commentToggle}
              >
                <Ionicons name="chatbubble-outline" size={16} color={theme.colors.secondary} />
              </Pressable>

              {showCommentInput && (
                <View style={styles.commentInputWrap}>
                  <Text style={styles.commentLabel}>Add your thoughts</Text>
                  <TextInput
                    value={commentText}
                    onChangeText={setCommentText}
                    placeholder="Write a comment to Koibito..."
                    placeholderTextColor={theme.colors.mutedForeground || theme.colors.muted}
                    multiline
                    textAlignVertical="top"
                    style={styles.commentTextarea}
                  />
                  <Pressable
                    onPress={handleSendComment}
                    disabled={!commentText.trim()}
                    style={[
                      styles.sendButton,
                      !commentText.trim() && styles.disabledButton,
                    ]}
                  >
                    <Ionicons name="send" size={14} color={theme.colors.white || theme.colors.primaryForeground} />
                    <Text style={styles.sendButtonText}>Send</Text>
                  </Pressable>
                </View>
              )}

              {getCurrentDateComments().length > 0 && (
                <View style={styles.commentsList}>
                  <Text style={styles.commentsTitle}>
                    Comments ({getCurrentDateComments().length})
                  </Text>

                  {getCurrentDateComments().map((comment) => {
                    const isKoibitoComment =
                      comment.commenterType === 'koibito' ||
                      (!!comment.koibitoId && !!comment.koibitoName);

                    const commentLabel = isKoibitoComment
                      ? `${comment.koibitoName || 'Koibito'} commented:`
                      : 'You commented:';

                    return (
                      <View key={comment.id} style={styles.commentCard}>
                        <Text style={styles.commentMetaLabel}>{commentLabel}</Text>
                        <Text style={styles.commentBody}>{comment.comment}</Text>
                        <Text style={styles.commentTime}>{formatTime(comment.timestamp)}</Text>
                      </View>
                    );
                  })}
                </View>
              )}
            </View>

            <Pressable
              onPress={() => router.push('/koibito-diary' as any)}
              style={styles.viewAllButton}
            >
              <Ionicons name="book-outline" size={16} color={theme.colors.secondary} />
              <Text style={styles.viewAllText}>View All Koibito Entries</Text>
              <Ionicons name="sparkles" size={16} color={theme.colors.secondary} />
            </Pressable>
          </View>

          {sortedEntries.length > 0 && (
            <View style={styles.historyCard}>
              <Text style={styles.historyTitle}>Past Entries</Text>
              <View style={styles.historyList}>
                {sortedEntries.map((entry) => (
                  <Pressable
                    key={entry.id}
                    onPress={() => viewEntry(entry)}
                    style={styles.historyItem}
                  >
                    <View>
                      <Text style={styles.historyItemDay}>{entry.day}</Text>
                      <Text style={styles.historyItemDate}>
                        {formatDate(new Date(entry.date))}
                      </Text>
                    </View>
                    <Ionicons name="chevron-forward" size={16} color="#8A8294" />
                  </Pressable>
                ))}
              </View>
            </View>
          )}
        </View>
      </ScrollView>

      <Modal visible={showCalendar} transparent animationType="fade">
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            <Text style={styles.modalTitle}>Jump to Date</Text>

            <TextInput
              value={getDateKey(currentDate)}
              onChangeText={handleDateSelect}
              placeholder="YYYY-MM-DD"
              placeholderTextColor={theme.colors.mutedForeground || theme.colors.muted}
              style={styles.input}
            />

            <View style={styles.modalActions}>
              <Pressable
                onPress={() => handleDateSelect(getDateKey(new Date()))}
                style={styles.primaryButton}
              >
                <Text style={styles.primaryButtonText}>Go to Today</Text>
              </Pressable>

              <Pressable
                onPress={() => setShowCalendar(false)}
                style={styles.secondaryButton}
              >
                <Text style={styles.secondaryButtonText}>Cancel</Text>
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>

      <Modal visible={showLockModal} transparent animationType="fade">
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            <Text style={styles.modalTitle}>Lock Diary</Text>
            <Text style={styles.modalDesc}>
              Set a password to protect your diary.
            </Text>

            <TextInput
              value={password}
              onChangeText={setPassword}
              placeholder="Create password"
              placeholderTextColor={theme.colors.mutedForeground || theme.colors.muted}
              secureTextEntry
              style={styles.input}
            />

            <View style={styles.modalActions}>
              <Pressable onPress={handleLockDiary} style={styles.primaryButton}>
                <Text style={styles.primaryButtonText}>Lock</Text>
              </Pressable>
              <Pressable
                onPress={() => {
                  setShowLockModal(false);
                  setPassword('');
                }}
                style={styles.secondaryButton}
              >
                <Text style={styles.secondaryButtonText}>Cancel</Text>
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>

      <Modal visible={showUnlockModal} transparent animationType="fade">
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            <Text style={styles.modalTitle}>Unlock Diary</Text>
            <Text style={styles.modalDesc}>
              Enter your current password.
            </Text>

            <TextInput
              value={unlockPassword}
              onChangeText={setUnlockPassword}
              placeholder="Enter password"
              placeholderTextColor={theme.colors.mutedForeground || theme.colors.muted}
              secureTextEntry
              style={styles.input}
            />

            <View style={styles.modalActions}>
              <Pressable onPress={handleUnlockDiary} style={styles.primaryButton}>
                <Text style={styles.primaryButtonText}>Unlock</Text>
              </Pressable>
              <Pressable
                onPress={() => {
                  setShowUnlockModal(false);
                  setUnlockPassword('');
                }}
                style={styles.secondaryButton}
              >
                <Text style={styles.secondaryButtonText}>Cancel</Text>
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>

      <Modal visible={showSettingsModal} transparent animationType="fade">
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            <Text style={styles.modalTitle}>Diary Settings</Text>

            <Text style={styles.label}>Entry retention</Text>
            <View style={styles.retentionWrap}>
              {(['7days', '30days', 'forever'] as const).map((value) => (
                <Pressable
                  key={value}
                  onPress={() => setEntryRetention(value)}
                  style={[
                    styles.retentionButton,
                    entryRetention === value && styles.retentionButtonActive,
                  ]}
                >
                  <Text
                    style={[
                      styles.retentionButtonText,
                      entryRetention === value && styles.retentionButtonTextActive,
                    ]}
                  >
                    {value === '7days' ? '7 days' : value === '30days' ? '30 days' : 'Forever'}
                  </Text>
                </Pressable>
              ))}
            </View>

            <Pressable
              onPress={() => handleClearEntries('my')}
              style={styles.clearButton}
            >
              <Ionicons name="trash-outline" size={16} color={theme.colors.danger} />
              <Text style={styles.clearButtonText}>Clear My Entries</Text>
            </Pressable>

            <Pressable
              onPress={() => handleClearEntries('koibito')}
              style={styles.clearButton}
            >
              <Ionicons name="trash-outline" size={16} color={theme.colors.danger} />
              <Text style={styles.clearButtonText}>Clear Koibito Comments</Text>
            </Pressable>

            <View style={styles.modalActions}>
              <Pressable onPress={handleSaveSettings} style={styles.primaryButton}>
                <Text style={styles.primaryButtonText}>Save</Text>
              </Pressable>
              <Pressable
                onPress={() => setShowSettingsModal(false)}
                style={styles.secondaryButton}
              >
                <Text style={styles.secondaryButtonText}>Cancel</Text>
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>
    </>
  );
}

const createStyles = (theme: any) => StyleSheet.create({
  
  container: {
    paddingBottom: 190,
    backgroundColor: theme.colors.bg,
  },
  loadingWrap: {
    minHeight: 500,
    justifyContent: 'center',
    alignItems: 'center',
  },
  header: {
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 14,
    backgroundColor: theme.colors.headerBg,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.border,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  roundButton: {
    width: 40,
    height: 40,
    borderRadius: 999,
    backgroundColor: theme.colors.card,
    borderWidth: 1,
    borderColor: theme.colors.border,
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerTextWrap: {
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: '800',
    color: theme.colors.foreground,
  },
  headerSubtitle: {
    marginTop: 2,
    fontSize: 12,
    color: theme.colors.muted,
  },
  menuWrap: {
    position: 'relative',
  },
  menuCard: {
    position: 'absolute',
    top: 46,
    right: 0,
    width: 220,
    backgroundColor: theme.colors.card,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: theme.colors.border,
    paddingVertical: 8,
    zIndex: 20,
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 14,
    paddingVertical: 12,
  },
  menuItemTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: theme.colors.foreground,
  },
  menuItemSub: {
    fontSize: 11,
    color: theme.colors.muted,
    marginTop: 2,
  },
  menuDivider: {
    height: 1,
    backgroundColor: theme.colors.border,
    marginVertical: 4,
  },
  body: {
    paddingHorizontal: 16,
    paddingTop: 16,
  },
  dateCard: {
    backgroundColor: theme.colors.cardSoft,
    borderRadius: 24,
    padding: 18,
    borderWidth: 1,
    borderColor: theme.colors.border,
    marginBottom: 16,
  },
  dateNavRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  dateNavButton: {
    width: 40,
    height: 40,
    borderRadius: 999,
    backgroundColor: 'rgba(245,183,211,0.20)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  dateCenter: {
    flex: 1,
    alignItems: 'center',
    paddingHorizontal: 12,
  },
  dateDay: {
    fontSize: 12,
    color: theme.colors.muted,
    marginBottom: 4,
  },
  dateFull: {
    fontSize: 18,
    fontWeight: '700',
    color: theme.colors.foreground,
    textAlign: 'center',
  },
  todayText: {
    marginTop: 4,
    fontSize: 11,
    fontWeight: '700',
    color: theme.colors.accent,
  },
  todayButton: {
    marginTop: 12,
    alignSelf: 'center',
  },
  todayButtonText: {
    fontSize: 12,
    fontWeight: '700',
    color: theme.colors.accent,
  },
  sectionCard: {
    backgroundColor: theme.colors.card,
    borderRadius: 24,
    padding: 18,
    borderWidth: 1,
    borderColor: theme.colors.border,
    marginBottom: 16,
  },
  sectionCardCenter: {
    backgroundColor: theme.colors.card,
    borderRadius: 24,
    padding: 28,
    borderWidth: 1,
    borderColor: theme.colors.border,
    marginBottom: 16,
    alignItems: 'center',
  },
  sectionHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  sectionHeaderText: {
    fontSize: 15,
    fontWeight: '700',
    color: theme.colors.foreground,
  },
  textarea: {
    marginTop: 14,
    minHeight: 220,
    borderRadius: 18,
    borderWidth: 2,
    borderColor: theme.colors.border,
    backgroundColor: theme.colors.card,
    paddingHorizontal: 14,
    paddingVertical: 14,
    fontSize: 14,
    color: theme.colors.foreground,
  },
  actionRow: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 14,
  },
  primaryButton: {
    flex: 1,
    minHeight: 46,
    borderRadius: 14,
    backgroundColor: theme.colors.accent,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 16,
  },
  primaryButtonCompact: {
    marginTop: 14,
    minHeight: 46,
    borderRadius: 14,
    backgroundColor: theme.colors.accent,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 18,
  },
  primaryButtonText: {
    fontSize: 14,
    fontWeight: '700',
    color: theme.colors.card,
  },
  secondaryButton: {
    flex: 1,
    minHeight: 46,
    borderRadius: 14,
    borderWidth: 2,
    borderColor: theme.colors.border,
    backgroundColor: theme.colors.card,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 16,
  },
  secondaryButtonText: {
    fontSize: 14,
    fontWeight: '700',
    color: theme.colors.foreground,
  },
  secondarySmallButton: {
    minHeight: 36,
    borderRadius: 12,
    borderWidth: 1.5,
    borderColor: theme.colors.border,
    backgroundColor: theme.colors.card,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 12,
  },
  secondarySmallButtonText: {
    fontSize: 12,
    fontWeight: '700',
    color: theme.colors.foreground,
  },
  disabledButton: {
    opacity: 0.5,
  },
  entryHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 10,
    marginBottom: 14,
  },
  entryActions: {
    flexDirection: 'row',
    gap: 8,
  },
  iconActionPink: {
    width: 36,
    height: 36,
    borderRadius: 12,
    backgroundColor: theme.colors.accent,
    justifyContent: 'center',
    alignItems: 'center',
  },
  iconActionDelete: {
    width: 36,
    height: 36,
    borderRadius: 12,
    backgroundColor: '#FEF2F2',
    justifyContent: 'center',
    alignItems: 'center',
  },
  entryText: {
    fontSize: 14,
    lineHeight: 22,
    color: theme.colors.foreground,
  },
  noEntryText: {
    marginTop: 12,
    fontSize: 14,
    color: theme.colors.muted,
  },
  koibitoCard: {
    backgroundColor: theme.colors.koibitoBg,
    borderRadius: 28,
    padding: 20,
    borderWidth: 1.5,
    borderColor: theme.colors.koibitoBorder,
    marginBottom: 16,
  },
  koibitoHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 14,
  },
  koibitoAvatar: {
    width: 48,
    height: 48,
    borderRadius: 999,
    backgroundColor: theme.colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
  },
  koibitoTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: theme.colors.foreground,
  },
  koibitoSubtitle: {
    fontSize: 12,
    color: theme.colors.muted,
    marginTop: 2,
  },
  koibitoInnerCard: {
    position: 'relative',
    backgroundColor: 'rgba(255,255,255,0.86)',
    borderRadius: 22,
    padding: 18,
    borderWidth: 1,
    borderColor: 'rgba(200,145,216,0.20)',
  },
  koibitoEntryHeader: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 12,
  },
  koibitoEntryTextWrap: {
    flex: 1,
  },
  koibitoEntryMeta: {
    fontSize: 11,
    color: theme.colors.muted,
    marginBottom: 4,
  },
  koibitoEntryText: {
    fontSize: 13,
    lineHeight: 20,
    color: theme.colors.foreground,
    fontStyle: 'italic',
  },
  koibitoMetaFooter: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 14,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: theme.colors.border,
    marginBottom: 12,
  },
  koibitoMetaItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  koibitoMetaText: {
    fontSize: 11,
    color: theme.colors.muted,
  },
  commentToggle: {
    position: 'absolute',
    right: 14,
    top: 14,
    width: 34,
    height: 34,
    borderRadius: 999,
    backgroundColor: 'rgba(200,145,216,0.14)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  commentInputWrap: {
    marginTop: 6,
    paddingTop: 14,
    borderTopWidth: 1,
    borderTopColor: theme.colors.border,
  },
  commentLabel: {
    fontSize: 12,
    color: theme.colors.muted,
    marginBottom: 8,
  },
  commentTextarea: {
    minHeight: 90,
    borderRadius: 14,
    borderWidth: 2,
    borderColor: theme.colors.border,
    backgroundColor: theme.colors.card,
    paddingHorizontal: 12,
    paddingVertical: 12,
    fontSize: 13,
    color: theme.colors.foreground,
  },
  sendButton: {
    marginTop: 10,
    alignSelf: 'flex-end',
    minHeight: 40,
    borderRadius: 12,
    backgroundColor: theme.colors.primary,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 14,
    justifyContent: 'center',
  },
  sendButtonText: {
    fontSize: 13,
    fontWeight: '700',
    color: theme.colors.card,
  },
  commentsList: {
    marginTop: 14,
    paddingTop: 14,
    borderTopWidth: 1,
    borderTopColor: theme.colors.border,
    gap: 10,
  },
  commentsTitle: {
    fontSize: 12,
    fontWeight: '700',
    color: theme.colors.muted,
  },
  commentCard: {
    backgroundColor: 'rgba(200,145,216,0.05)',
    borderRadius: 14,
    padding: 12,
    borderWidth: 1,
    borderColor: theme.colors.koibitoBg,
  },
  commentMetaLabel: {
    fontSize: 12,
    fontWeight: '700',
    color: '#6B5A7A',
    marginBottom: 6,
  },
  commentBody: {
    fontSize: 13,
    color: theme.colors.foreground,
    marginBottom: 6,
  },
  commentTime: {
    fontSize: 11,
    color: theme.colors.muted,
  },
  viewAllButton: {
    marginTop: 14,
    minHeight: 46,
    borderRadius: 14,
    borderWidth: 2,
    borderColor: 'rgba(200,145,216,0.30)',
    backgroundColor: 'rgba(255,255,255,0.65)',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  viewAllText: {
    fontSize: 14,
    fontWeight: '700',
    color: theme.colors.primary,
  },
  historyCard: {
    backgroundColor: theme.colors.card,
    borderRadius: 24,
    padding: 18,
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  historyTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: theme.colors.foreground,
    marginBottom: 14,
  },
  historyList: {
    gap: 10,
  },
  historyItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderRadius: 16,
    paddingHorizontal: 14,
    paddingVertical: 12,
    backgroundColor: 'rgba(245,183,211,0.06)',
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  historyItemDay: {
    fontSize: 13,
    fontWeight: '700',
    color: theme.colors.foreground,
  },
  historyItemDate: {
    fontSize: 12,
    color: theme.colors.muted,
    marginTop: 2,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.45)',
    justifyContent: 'center',
    padding: 16,
  },
  modalCard: {
    backgroundColor: theme.colors.card,
    borderRadius: 24,
    padding: 20,
  },
  modalTitle: {
    fontSize: 22,
    fontWeight: '800',
    color: theme.colors.accent,
    marginBottom: 10,
  },
  modalDesc: {
    fontSize: 13,
    lineHeight: 20,
    color: theme.colors.muted,
    marginBottom: 14,
  },
  input: {
    borderWidth: 2,
    borderColor: theme.colors.border,
    borderRadius: 14,
    backgroundColor: theme.colors.card,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 14,
    color: theme.colors.foreground,
    marginBottom: 14,
  },
  modalActions: {
    flexDirection: 'row',
    gap: 10,
  },
  label: {
    fontSize: 13,
    fontWeight: '600',
    color: theme.colors.foreground,
    marginBottom: 10,
  },
  retentionWrap: {
    gap: 10,
    marginBottom: 16,
  },
  retentionButton: {
    minHeight: 42,
    borderRadius: 12,
    borderWidth: 1.5,
    borderColor: theme.colors.border,
    backgroundColor: theme.colors.card,
    justifyContent: 'center',
    alignItems: 'center',
  },
  retentionButtonActive: {
    backgroundColor: 'rgba(242,153,193,0.12)',
    borderColor: theme.colors.accent,
  },
  retentionButtonText: {
    fontSize: 13,
    fontWeight: '600',
    color: theme.colors.foreground,
  },
  retentionButtonTextActive: {
    color: theme.colors.accent,
  },
  clearButton: {
    minHeight: 42,
    borderRadius: 12,
    borderWidth: 1.5,
    borderColor: '#FECACA',
    backgroundColor: '#FEF2F2',
    justifyContent: 'center',
    alignItems: 'center',
    flexDirection: 'row',
    gap: 8,
    marginBottom: 10,
  },
  clearButtonText: {
    fontSize: 13,
    fontWeight: '700',
    color: '#EF4444',
  },
});
