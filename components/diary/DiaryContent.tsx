import { useTheme } from '@/theme/ThemeContext';
import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { LinearGradient } from 'expo-linear-gradient';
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
  commenterType?: 'user' | 'koibito';
  koibitoName?: string;
  
};

type Props = {
  entries: DiaryEntry[];
  setEntries: React.Dispatch<React.SetStateAction<DiaryEntry[]>>;
  comments: KoibitoComment[];
  setComments: React.Dispatch<React.SetStateAction<KoibitoComment[]>>;
};

const ENTRIES_KEY = 'koibito_diary_entries';
const COMMENTS_KEY = 'koibito_comments';
const PASSWORD_KEY = 'koibito_diary_password';
const RETENTION_KEY = 'koibito_diary_retention';
const KOIBITO_DIARY_ENTRIES_KEY = 'koibito_diary_generated_entries';

type KoibitoGeneratedEntry = {
  id: string;
  date: string;
  title?: string;
  content: string;
  timestamp: number;
};

export function DiaryContent({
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
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    const loadSettings = async () => {
      try {
        const [
          savedEntries,
          savedComments,
          savedPassword,
          savedRetention,
          savedKoibitoEntries,
        ] = await Promise.all([
          AsyncStorage.getItem(ENTRIES_KEY),
          AsyncStorage.getItem(COMMENTS_KEY),
          AsyncStorage.getItem(PASSWORD_KEY),
          AsyncStorage.getItem(RETENTION_KEY),
          AsyncStorage.getItem(KOIBITO_DIARY_ENTRIES_KEY),
        ]);

        if (savedEntries) {
          const parsedEntries = JSON.parse(savedEntries);
          if (Array.isArray(parsedEntries)) setEntries(parsedEntries);
        }

        if (savedComments) {
          const parsedComments = JSON.parse(savedComments);
          if (Array.isArray(parsedComments)) setComments(parsedComments);
        }

        setIsLocked(!!savedPassword);

        if (
          savedRetention === '7days' ||
          savedRetention === '30days' ||
          savedRetention === 'forever'
        ) {
          setEntryRetention(savedRetention);
        }

        if (savedKoibitoEntries) {
          const parsedKoibitoEntries = JSON.parse(savedKoibitoEntries);
          if (Array.isArray(parsedKoibitoEntries)) setKoibitoEntries(parsedKoibitoEntries);
        }
      } catch (error) {
        console.log('Failed to load diary settings:', error);
      } finally {
        setLoaded(true);
      }
    };

    loadSettings();
  }, [setComments, setEntries]);

  const saveEntries = async (newEntries: DiaryEntry[]) => {
    setEntries(newEntries);
    try {
      await AsyncStorage.setItem(ENTRIES_KEY, JSON.stringify(newEntries));
    } catch (error) {
      console.log('Failed to save diary entries:', error);
    }
  };

  const saveComments = async (newComments: KoibitoComment[]) => {
    setComments(newComments);
    try {
      await AsyncStorage.setItem(COMMENTS_KEY, JSON.stringify(newComments));
    } catch (error) {
      console.log('Failed to save comments:', error);
    }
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

    if (existingEntry) {
      const updatedEntries = entries.map((entry) =>
        entry.id === existingEntry.id
          ? { ...entry, content: currentContent.trim(), timestamp: Date.now() }
          : entry
      );
      await saveEntries(updatedEntries);
    } else {
      const newEntry: DiaryEntry = {
        id: Date.now().toString(),
        date: dateKey,
        day: getDayOfWeek(currentDate),
        content: currentContent.trim(),
        timestamp: Date.now(),
      };
      await saveEntries([...entries, newEntry]);
    }

    setIsWriting(false);
    setCurrentContent('');
  };

  const handleDeleteEntry = (id: string) => {
    Alert.alert('Delete entry?', 'This cannot be undone.', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          const updated = entries.filter((entry) => entry.id !== id);
          await saveEntries(updated);
          if (selectedEntry?.id === id) setSelectedEntry(null);
          if (currentEntry?.id === id) setIsWriting(false);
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
            if (type === 'my') {
              await saveEntries([]);
              setSelectedEntry(null);
              setIsWriting(false);
            } else {
              await saveComments([]);
            }
          },
        },
      ]
    );
  };

  const handleSendComment = async () => {
    if (!commentText.trim()) return;

    const dateKey = getDateKey(currentDate);
    const newComment: KoibitoComment = {
      id: Date.now().toString(),
      date: dateKey,
      comment: commentText.trim(),
      timestamp: Date.now(),
    };

    await saveComments([...comments, newComment]);
    setCommentText('');
    setShowCommentInput(false);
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
      <LinearGradient colors={getScreenGradient(theme)} style={styles.screenGradient}>
      <ScrollView contentContainerStyle={styles.container} showsVerticalScrollIndicator={false}
      keyboardShouldPersistTaps="handled">
        <LinearGradient colors={getHeaderGradient(theme)} style={styles.header}>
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
        </LinearGradient>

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
                    <Ionicons name="create-outline" size={16} color={theme.colors.white} />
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
              <LinearGradient colors={getPrimaryGradient(theme)} style={styles.koibitoAvatar}>
                <Ionicons name="heart" size={22} color={theme.colors.white} />
              </LinearGradient>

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
                    {currentKoibitoEntry?.content || 'Koibito diary entries will appear here when real generated diary data is available.'}
                  </Text>
                </View>
              </View>

              <View style={styles.koibitoMetaFooter}>
                <View style={styles.koibitoMetaItem}>
                  <Ionicons name="calendar-outline" size={12} color={theme.colors.muted} />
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
                    <Ionicons name="send" size={14} color={theme.colors.white} />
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
                    const isUserComment = comment.commenterType === 'user';
                    const commentLabel = isUserComment
                      ? 'You commented:'
                      : `${comment.koibitoName || 'Koibito'} commented:`;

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
                    <Ionicons name="chevron-forward" size={16} color={theme.colors.muted} />
                  </Pressable>
                ))}
              </View>
            </View>
          )}
        </View>
      </ScrollView>
      </LinearGradient>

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


const getScreenGradient = (theme: any): [string, string, string] => [
  theme?.colors?.bg || '#FFF7FD',
  theme?.colors?.softPurple || '#F5ECFF',
  theme?.colors?.softPink || '#FFF0F7',
];

const getHeaderGradient = (theme: any): [string, string, string] => [
  theme?.colors?.headerBg || 'rgba(255,255,255,0.94)',
  theme?.colors?.card || 'rgba(255,255,255,0.84)',
  theme?.colors?.softPurple || '#F7EEFF',
];

const getPrimaryGradient = (theme: any): [string, string] => [
  theme?.colors?.secondary || theme?.colors?.primary || '#C084FC',
  theme?.colors?.primary || '#F472B6',
];


const createStyles = (theme: any) => StyleSheet.create({
  screenGradient: {
    flex: 1,
  },
  container: {
    paddingBottom: 190,
    backgroundColor: 'transparent',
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
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.border,
    shadowColor: theme.colors.primary || '#000',
    shadowOpacity: 0.08,
    shadowRadius: 16,
    shadowOffset: { width: 0, height: 8 },
    elevation: 4,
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
    shadowColor: theme.colors.primary || '#000',
    shadowOpacity: 0.08,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 5 },
    elevation: 3,
  },
  headerTextWrap: {
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: '800',
    color: theme.colors.secondary,
    letterSpacing: 0.2,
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
    borderRadius: 20,
    borderWidth: 1,
    borderColor: theme.colors.border,
    paddingVertical: 8,
    zIndex: 20,
    shadowColor: theme.colors.primary || '#000',
    shadowOpacity: 0.16,
    shadowRadius: 18,
    shadowOffset: { width: 0, height: 10 },
    elevation: 8,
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
    backgroundColor: theme.colors.dateCardBg,
    borderRadius: 28,
    padding: 20,
    borderWidth: 1,
    borderColor: theme.colors.border,
    marginBottom: 18,
    shadowColor: theme.colors.primary || '#000',
    shadowOpacity: 0.10,
    shadowRadius: 18,
    shadowOffset: { width: 0, height: 10 },
    elevation: 5,
  },
  dateNavRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  dateNavButton: {
    width: 42,
    height: 42,
    borderRadius: 999,
    backgroundColor: theme.colors.dateNavBg,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: theme.colors.primary || '#000',
    shadowOpacity: 0.08,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 6 },
    elevation: 2,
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
    color: theme.colors.primary,
  },
  todayButton: {
    marginTop: 12,
    alignSelf: 'center',
  },
  todayButtonText: {
    fontSize: 12,
    fontWeight: '700',
    color: theme.colors.primary,
  },
  sectionCard: {
    backgroundColor: theme.colors.card,
    borderRadius: 28,
    padding: 20,
    borderWidth: 1,
    borderColor: theme.colors.border,
    marginBottom: 18,
    shadowColor: theme.colors.primary || '#000',
    shadowOpacity: 0.11,
    shadowRadius: 20,
    shadowOffset: { width: 0, height: 10 },
    elevation: 5,
  },
  sectionCardCenter: {
    backgroundColor: theme.colors.card,
    borderRadius: 28,
    padding: 34,
    borderWidth: 1,
    borderColor: theme.colors.border,
    marginBottom: 18,
    alignItems: 'center',
    shadowColor: theme.colors.primary || '#000',
    shadowOpacity: 0.10,
    shadowRadius: 18,
    shadowOffset: { width: 0, height: 10 },
    elevation: 5,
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
    backgroundColor: theme.colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 16,
    shadowColor: theme.colors.primary || '#000',
    shadowOpacity: 0.24,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 8 },
    elevation: 4,
  },
  primaryButtonCompact: {
    marginTop: 14,
    minHeight: 46,
    borderRadius: 14,
    backgroundColor: theme.colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 18,
    shadowColor: theme.colors.primary || '#000',
    shadowOpacity: 0.24,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 8 },
    elevation: 4,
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
    backgroundColor: theme.colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
  },
  iconActionDelete: {
    width: 36,
    height: 36,
    borderRadius: 12,
    backgroundColor: theme.colors.dangerSoft,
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
    backgroundColor: theme.colors.commentCardBorder,
    borderRadius: 30,
    padding: 20,
    borderWidth: 1.5,
    borderColor: theme.colors.koibitoCardBorder,
    marginBottom: 18,
    overflow: 'hidden',
    shadowColor: theme.colors.secondary || theme.colors.primary || '#000',
    shadowOpacity: 0.16,
    shadowRadius: 24,
    shadowOffset: { width: 0, height: 12 },
    elevation: 6,
  },
  koibitoHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 14,
  },
  koibitoAvatar: {
    width: 50,
    height: 50,
    borderRadius: 999,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: theme.colors.secondary || theme.colors.primary || '#000',
    shadowOpacity: 0.22,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 8 },
    elevation: 4,
  },
  koibitoTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: theme.colors.secondary,
  },
  koibitoSubtitle: {
    fontSize: 12,
    color: theme.colors.muted,
    marginTop: 2,
  },
  koibitoInnerCard: {
    position: 'relative',
    backgroundColor: theme.colors.koibitoInnerBg,
    borderRadius: 24,
    padding: 18,
    borderWidth: 1,
    borderColor: theme.colors.koibitoInnerBorder,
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
    backgroundColor: theme.colors.commentToggleBg,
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
    backgroundColor: theme.colors.secondary,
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
    backgroundColor: theme.colors.commentCardBg,
    borderRadius: 14,
    padding: 12,
    borderWidth: 1,
    borderColor: theme.colors.commentCardBorder,
  },
  commentMetaLabel: {
    fontSize: 12,
    fontWeight: '600',
    marginBottom: 4,
    color: theme.colors.muted,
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
    borderColor: theme.colors.viewAllBorder,
    backgroundColor: theme.colors.viewAllBg,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    shadowColor: theme.colors.secondary || theme.colors.primary || '#000',
    shadowOpacity: 0.10,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 8 },
    elevation: 3,
  },
  viewAllText: {
    fontSize: 14,
    fontWeight: '700',
    color: theme.colors.secondary,
  },
  historyCard: {
    backgroundColor: theme.colors.card,
    borderRadius: 28,
    padding: 20,
    borderWidth: 1,
    borderColor: theme.colors.border,
    shadowColor: theme.colors.primary || '#000',
    shadowOpacity: 0.10,
    shadowRadius: 18,
    shadowOffset: { width: 0, height: 10 },
    elevation: 5,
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
    backgroundColor: theme.colors.historyItemBg,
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
    backgroundColor: theme.colors.overlay,
    justifyContent: 'center',
    padding: 16,
  },
  modalCard: {
    backgroundColor: theme.colors.card,
    borderRadius: 28,
    padding: 22,
    borderWidth: 1,
    borderColor: theme.colors.border,
    shadowColor: theme.colors.shadowColor || theme.colors.primary,
    shadowOpacity: 0.20,
    shadowRadius: 24,
    shadowOffset: { width: 0, height: 12 },
    elevation: 10,
  },
  modalTitle: {
    fontSize: 22,
    fontWeight: '800',
    color: theme.colors.foreground,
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
    backgroundColor: theme.colors.retentionActiveBg,
    borderColor: theme.colors.primary,
  },
  retentionButtonText: {
    fontSize: 13,
    fontWeight: '600',
    color: theme.colors.foreground,
  },
  retentionButtonTextActive: {
    color: theme.colors.primary,
  },
  clearButton: {
    minHeight: 42,
    borderRadius: 12,
    borderWidth: 1.5,
    borderColor: theme.colors.dangerBorder,
    backgroundColor: theme.colors.dangerSoft,
    justifyContent: 'center',
    alignItems: 'center',
    flexDirection: 'row',
    gap: 8,
    marginBottom: 10,
  },
  clearButtonText: {
    fontSize: 13,
    fontWeight: '700',
    color: theme.colors.danger,
  },
});
