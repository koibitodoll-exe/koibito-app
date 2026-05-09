import { useTheme } from '@/theme/ThemeContext';
import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { router } from 'expo-router';
import React, { useEffect, useMemo, useState } from 'react';
import {
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  View,
} from 'react-native';

export type ReminderItem = {
  id: string;
  title: string;
  date: string;
  time: string;
  day: string;
  place?: string;
  notes?: string;
  bellEnabled: boolean;
  hasRang: boolean;
  completed?: boolean;
  createdBy?: string;
  createdByName?: string;
  koibitoId?: string;
  koibitoNote?: string;
  source?: string;
};

type Props = {
  reminders: ReminderItem[];
  setReminders: React.Dispatch<React.SetStateAction<ReminderItem[] | null>>;
};

const STORAGE_KEY = 'koibito_reminders';
const API_BASE_URL = process.env.EXPO_PUBLIC_API_URL?.replace(/\/$/, '') || '';
const TOKEN_KEYS = ['authToken', 'token', 'userToken', 'accessToken'];
const NOTIFICATION_INDEX_KEY = 'koibito_reminder_notification_ids';

async function getAuthToken() {
  for (const key of TOKEN_KEYS) {
    const token = await AsyncStorage.getItem(key);
    if (token) return token;
  }
  return null;
}

function getDayOfWeek(dateString: string) {
  const date = new Date(`${dateString}T12:00:00`);
  if (isNaN(date.getTime())) return '';
  const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  return days[date.getDay()];
}

function mapBackendReminderToItem(raw: any): ReminderItem {
  const date = String(raw?.date ?? '').slice(0, 10);
  return {
    id: String(raw?.id ?? Date.now()),
    title: String(raw?.title ?? ''),
    date,
    time: String(raw?.time ?? '').slice(0, 5),
    day: date ? getDayOfWeek(date) : '',
    place: raw?.place ?? undefined,
    notes: raw?.notes ?? undefined,
    bellEnabled: typeof raw?.bell_enabled === 'boolean' ? raw.bell_enabled : true,
    hasRang: false,
    completed: Boolean(raw?.completed),
    createdBy: raw?.created_by ?? 'user',
    createdByName: raw?.created_by_name ?? undefined,
    koibitoId: raw?.koibito_id ?? undefined,
    koibitoNote: raw?.koibito_note ?? undefined,
    source: raw?.source ?? undefined,
  };
}

function toBackendPayload(reminder: Partial<ReminderItem>) {
  return {
    title: reminder.title?.trim(),
    date: reminder.date?.trim() || null,
    time: reminder.time?.trim() || null,
    place: reminder.place?.trim() || null,
    notes: reminder.notes?.trim() || null,
    bellEnabled: typeof reminder.bellEnabled === 'boolean' ? reminder.bellEnabled : true,
    completed: typeof reminder.completed === 'boolean' ? reminder.completed : false,
    created_by: reminder.createdBy || 'user',
    created_by_name: reminder.createdByName || null,
    koibito_id: reminder.koibitoId || null,
    koibito_note: reminder.koibitoNote || null,
  };
}

async function apiRequest(path: string, options: RequestInit = {}) {
  if (!API_BASE_URL) {
    throw new Error('Missing EXPO_PUBLIC_API_URL');
  }

  const token = await getAuthToken();
  if (!token) {
    throw new Error('Missing auth token');
  }

  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...options,
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
      ...(options.headers || {}),
    },
  });

  if (!response.ok) {
    const message = await response.text();
    throw new Error(message || `Request failed: ${response.status}`);
  }

  return response.json();
}

async function fetchRemindersFromApi(): Promise<ReminderItem[]> {
  const data = await apiRequest('/reminders');
  const reminders = Array.isArray(data?.reminders) ? data.reminders : [];
  return reminders.map(mapBackendReminderToItem);
}

async function createReminderInApi(reminder: Partial<ReminderItem>): Promise<ReminderItem> {
  const data = await apiRequest('/reminders', {
    method: 'POST',
    body: JSON.stringify(toBackendPayload(reminder)),
  });
  return mapBackendReminderToItem(data?.reminder || reminder);
}

async function updateReminderInApi(id: string, reminder: Partial<ReminderItem>): Promise<ReminderItem> {
  const data = await apiRequest(`/reminders/${id}`, {
    method: 'PATCH',
    body: JSON.stringify(toBackendPayload(reminder)),
  });
  return mapBackendReminderToItem(data?.reminder || { id, ...reminder });
}

async function deleteReminderInApi(id: string): Promise<void> {
  await apiRequest(`/reminders/${id}`, { method: 'DELETE' });
}

async function getNotificationsModule() {
  try {
    return await import('expo-notifications');
  } catch (error) {
    console.log('expo-notifications not available:', error);
    return null;
  }
}

async function loadNotificationIndex(): Promise<Record<string, string>> {
  try {
    const raw = await AsyncStorage.getItem(NOTIFICATION_INDEX_KEY);
    const parsed = raw ? JSON.parse(raw) : {};
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch (error) {
    console.log('Failed to load reminder notification index:', error);
    return {};
  }
}

async function saveNotificationIndex(index: Record<string, string>) {
  try {
    await AsyncStorage.setItem(NOTIFICATION_INDEX_KEY, JSON.stringify(index));
  } catch (error) {
    console.log('Failed to save reminder notification index:', error);
  }
}

function buildReminderDate(reminder: ReminderItem) {
  if (!reminder.date || !reminder.time) return null;
  const dt = new Date(`${reminder.date}T${reminder.time}:00`);
  return isNaN(dt.getTime()) ? null : dt;
}

function buildNotificationContent(reminder: ReminderItem) {
  if (reminder.createdBy === 'koibito' && reminder.createdByName) {
    return {
      title: `${reminder.createdByName} posted a reminder for you.`,
      body: 'You can see it in your reminders.',
    };
  }

  return {
    title: 'Reminder',
    body: reminder.title,
  };
}

async function cancelScheduledReminder(reminderId: string) {
  const Notifications = await getNotificationsModule();
  if (!Notifications) return;

  const index = await loadNotificationIndex();
  const notificationId = index[reminderId];
  if (notificationId) {
    try {
      await Notifications.cancelScheduledNotificationAsync(notificationId);
    } catch (error) {
      console.log('Failed to cancel scheduled reminder:', error);
    }
    delete index[reminderId];
    await saveNotificationIndex(index);
  }
}

async function syncScheduledNotifications(reminders: ReminderItem[]) {
  const Notifications = await getNotificationsModule();
  if (!Notifications) return;

  try {
    await Notifications.requestPermissionsAsync();
  } catch (error) {
    console.log('Failed to request notification permissions:', error);
  }

  const index = await loadNotificationIndex();
  const activeIds = new Set(reminders.map((r) => r.id));

  for (const [reminderId, notificationId] of Object.entries(index)) {
    if (!activeIds.has(reminderId)) {
      try {
        await Notifications.cancelScheduledNotificationAsync(notificationId);
      } catch (error) {
        console.log('Failed to clean old reminder notification:', error);
      }
      delete index[reminderId];
    }
  }

  for (const reminder of reminders) {
    const when = buildReminderDate(reminder);
    const shouldSchedule = Boolean(
      reminder.bellEnabled &&
      !reminder.completed &&
      when &&
      when.getTime() > Date.now()
    );

    if (!shouldSchedule) {
      if (index[reminder.id]) {
        try {
          await Notifications.cancelScheduledNotificationAsync(index[reminder.id]);
        } catch (error) {
          console.log('Failed to cancel disabled reminder notification:', error);
        }
        delete index[reminder.id];
      }
      continue;
    }

    if (index[reminder.id]) {
      continue;
    }

    try {
      const notificationId = await Notifications.scheduleNotificationAsync({
        content: buildNotificationContent(reminder),
        trigger: when as any,
      });
      index[reminder.id] = notificationId;
    } catch (error) {
      console.log('Failed to schedule reminder notification:', error);
    }
  }

  await saveNotificationIndex(index);
}

export function RemindersContent({ reminders, setReminders }: Props) {
  const { theme } = useTheme();
  const styles = useMemo(() => createStyles(theme), [theme]);

  const [showAddModal, setShowAddModal] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newDate, setNewDate] = useState('');
  const [newTime, setNewTime] = useState('');
  const [newPlace, setNewPlace] = useState('');
  const [newBellEnabled, setNewBellEnabled] = useState(true);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    const loadReminders = async () => {
      try {
        const loadedReminders = await fetchRemindersFromApi();
        setReminders(loadedReminders);
        await syncScheduledNotifications(loadedReminders);
      } catch (error) {
        console.log('Failed to load reminders:', error);
        setReminders([]);
      } finally {
        setLoaded(true);
      }
    };

    loadReminders();
  }, [setReminders]);

  useEffect(() => {
    if (!loaded) return;

    const checkReminders = () => {
      const now = new Date();
      const currentDate = now.toISOString().split('T')[0];
      const currentTime = now.toTimeString().slice(0, 5);

      setReminders((current) =>
  (current ?? []).map((reminder) => {
    if (
      reminder.bellEnabled &&
      !reminder.hasRang &&
      reminder.date === currentDate &&
      reminder.time === currentTime
    ) {
      return { ...reminder, hasRang: true };
    }
    return reminder;
  })
);
    };

    const interval = setInterval(checkReminders, 30000);
    checkReminders();

    return () => clearInterval(interval);
  }, [loaded, setReminders]);

  const formatDate = (dateString: string) => {
    const date = new Date(`${dateString}T12:00:00`);
    if (isNaN(date.getTime())) return dateString;
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  };

  const sortedReminders = useMemo(() => {
    return [...reminders].sort((a, b) => {
      const aValue = new Date(`${a.date}T${a.time || '00:00'}`).getTime() || 0;
      const bValue = new Date(`${b.date}T${b.time || '00:00'}`).getTime() || 0;
      return aValue - bValue;
    });
  }, [reminders]);

  const resetModal = () => {
    setShowAddModal(false);
    setNewTitle('');
    setNewDate('');
    setNewTime('');
    setNewPlace('');
    setNewBellEnabled(true);
  };

  const handleAddReminder = async () => {
    if (!newTitle.trim() || !newDate.trim() || !newTime.trim()) return;

    try {
      const createdReminder = await createReminderInApi({
        title: newTitle.trim(),
        date: newDate.trim(),
        time: newTime.trim(),
        day: getDayOfWeek(newDate.trim()),
        place: newPlace.trim() || undefined,
        bellEnabled: newBellEnabled,
        hasRang: false,
        createdBy: 'user',
      });

      const updated = [...reminders, createdReminder];
      setReminders(updated);
      await syncScheduledNotifications(updated);
      resetModal();
    } catch (error) {
      console.log('Failed to add reminder:', error);
    }
  };

  const handleDeleteReminder = async (id: string) => {
    try {
      await deleteReminderInApi(id);
      const updated = reminders.filter((r) => r.id !== id);
      setReminders(updated);
      await cancelScheduledReminder(id);
    } catch (error) {
      console.log('Failed to delete reminder:', error);
    }
  };

  const toggleBell = async (id: string) => {
    const currentReminder = reminders.find((r) => r.id === id);
    if (!currentReminder) return;

    const nextReminder = { ...currentReminder, bellEnabled: !currentReminder.bellEnabled };

    try {
      const savedReminder = await updateReminderInApi(id, nextReminder);
      const updated = reminders.map((r) => (r.id === id ? savedReminder : r));
      setReminders(updated);
      await syncScheduledNotifications(updated);
    } catch (error) {
      console.log('Failed to toggle reminder bell:', error);
    }
  };

  return (
    <>
      <ScrollView contentContainerStyle={styles.container} showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled">
        <View style={styles.inner}>
          <View style={styles.header}>
            <Pressable
              onPress={() => router.push('/profile' as any)}
              style={styles.backRow}
            >
              <Ionicons name="arrow-back" size={18} color={theme.colors.mutedForeground} />
              <Text style={styles.backText}>Back to Profile</Text>
            </Pressable>

            <View style={styles.headerRow}>
              <View>
                <Text style={styles.headerTitle}>Reminders</Text>
                <Text style={styles.headerSubtitle}>Keep track of important moments 💜</Text>
              </View>

              <Pressable onPress={() => setShowAddModal(true)} style={styles.newButton}>
                <Ionicons name="add" size={18} color={theme.colors.white || theme.colors.primaryForeground} />
                <Text style={styles.newButtonText}>New</Text>
              </Pressable>
            </View>
          </View>

          <View style={styles.listWrap}>
            {!loaded ? (
              <View style={styles.emptyCard}>
                <Ionicons name="hourglass-outline" size={40} color={theme.colors.primary} />
                <Text style={styles.emptyTitle}>Loading reminders...</Text>
              </View>
            ) : sortedReminders.length === 0 ? (
              <View style={styles.emptyCard}>
                <Ionicons name="notifications-outline" size={40} color={theme.colors.primary} />
                <Text style={styles.emptyTitle}>No reminders yet</Text>
                <Text style={styles.emptyDesc}>Tap &quot;New&quot; to create one!</Text>
              </View>
            ) : (
              sortedReminders.map((reminder) => (
                <View key={reminder.id} style={styles.reminderCard}>
                  <View style={styles.reminderTopRow}>
                    <View style={styles.reminderTextWrap}>
                      <Text style={styles.reminderTitle}>{reminder.title}</Text>

                      <View style={styles.metaRow}>
                        <Ionicons name="calendar-outline" size={14} color={theme.colors.mutedForeground} />
                        <Text style={styles.metaText}>
                          {formatDate(reminder.date)} • {reminder.day}
                        </Text>
                      </View>

                      <View style={styles.metaRow}>
                        <Ionicons name="time-outline" size={14} color={theme.colors.mutedForeground} />
                        <Text style={styles.metaText}>{reminder.time}</Text>
                      </View>

                      {reminder.place ? (
                        <View style={styles.metaRow}>
                          <Ionicons name="location-outline" size={14} color={theme.colors.mutedForeground} />
                          <Text style={styles.metaText}>{reminder.place}</Text>
                        </View>
                      ) : null}
                    </View>

                    <View style={styles.actionsCol}>
                      <Pressable
                        onPress={() => toggleBell(reminder.id)}
                        style={[
                          styles.iconAction,
                          reminder.bellEnabled
                            ? styles.iconActionActive
                            : styles.iconActionMuted,
                        ]}
                      >
                        <Ionicons
                          name="notifications"
                          size={16}
                          color={reminder.bellEnabled ? theme.colors.white : theme.colors.mutedForeground}
                        />
                      </Pressable>

                      <Pressable
                        onPress={() => handleDeleteReminder(reminder.id)}
                        style={styles.deleteAction}
                      >
                        <Ionicons name="trash-outline" size={16} color={theme.colors.danger} />
                      </Pressable>
                    </View>
                  </View>
                </View>
              ))
            )}
          </View>
        </View>
      </ScrollView>

      <Modal visible={showAddModal} transparent animationType="fade">
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>New Reminder</Text>
              <Text style={styles.modalSubtitle}>
                Set a reminder for something special
              </Text>
            </View>

            <View style={styles.formGroup}>
              <Text style={styles.label}>Reminder</Text>
              <TextInput
                value={newTitle}
                onChangeText={setNewTitle}
                placeholder="e.g., Anniversary celebration 💕"
                placeholderTextColor={theme.colors.placeholder}
                style={styles.input}
              />
            </View>

            <View style={styles.formGroup}>
              <Text style={styles.label}>Date</Text>
              <TextInput
                value={newDate}
                onChangeText={setNewDate}
                placeholder="YYYY-MM-DD"
                placeholderTextColor={theme.colors.placeholder}
                style={styles.input}
              />
              {newDate ? (
                <Text style={styles.helperText}>{getDayOfWeek(newDate)}</Text>
              ) : null}
            </View>

            <View style={styles.formGroup}>
              <Text style={styles.label}>Time</Text>
              <TextInput
                value={newTime}
                onChangeText={setNewTime}
                placeholder="HH:MM"
                placeholderTextColor={theme.colors.placeholder}
                style={styles.input}
              />
            </View>

            <View style={styles.formGroup}>
              <Text style={styles.label}>Place</Text>
              <TextInput
                value={newPlace}
                onChangeText={setNewPlace}
                placeholder="e.g., Restaurant, Park"
                placeholderTextColor={theme.colors.placeholder}
                style={styles.input}
              />
            </View>

            <View style={styles.bellRow}>
              <Text style={styles.label}>Bell Enabled</Text>
              <Switch
                value={newBellEnabled}
                onValueChange={setNewBellEnabled}
                trackColor={{ false: theme.colors.switchBackground, true: theme.colors.primary }}
              />
            </View>

            <View style={styles.modalActions}>
              <Pressable
                onPress={resetModal}
                style={styles.cancelButton}
              >
                <Text style={styles.cancelButtonText}>Cancel</Text>
              </Pressable>

              <Pressable
                onPress={handleAddReminder}
                disabled={!newTitle.trim() || !newDate.trim() || !newTime.trim()}
                style={[
                  styles.addButton,
                  (!newTitle.trim() || !newDate.trim() || !newTime.trim()) && styles.disabledButton,
                ]}
              >
                <Text style={styles.addButtonText}>Add Reminder</Text>
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>
    </>
  );
}

const createStyles = (theme: any) =>
  StyleSheet.create({
  container: {
    paddingTop: 16,
    paddingBottom: 190,
    backgroundColor: theme.colors.backgroundSolid || theme.colors.background,
  },
  inner: {
    paddingHorizontal: 16,
  },
  header: {
    marginBottom: 20,
  },
  backRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 14,
  },
  backText: {
    fontSize: 14,
    color: theme.colors.mutedForeground,
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 12,
  },
  headerTitle: {
    fontSize: 30,
    fontWeight: '800',
    color: theme.colors.foreground,
  },
  headerSubtitle: {
    marginTop: 4,
    fontSize: 13,
    color: theme.colors.mutedForeground,
  },
  newButton: {
    minHeight: 44,
    borderRadius: 14,
    backgroundColor: theme.colors.primary,
    paddingHorizontal: 14,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  newButtonText: {
    fontSize: 14,
    fontWeight: '700',
    color: theme.colors.white || theme.colors.primaryForeground,
  },
  listWrap: {
    gap: 12,
  },
  emptyCard: {
    backgroundColor: theme.colors.card,
    borderRadius: 22,
    borderWidth: 1,
    borderColor: theme.colors.border,
    paddingVertical: 40,
    alignItems: 'center',
  },
  emptyTitle: {
    marginTop: 12,
    fontSize: 15,
    fontWeight: '600',
    color: theme.colors.mutedForeground,
  },
  emptyDesc: {
    marginTop: 4,
    fontSize: 12,
    color: theme.colors.mutedForeground,
  },
  reminderCard: {
    backgroundColor: theme.colors.card,
    borderRadius: 22,
    borderWidth: 1,
    borderColor: theme.colors.border,
    padding: 16,
  },
  reminderTopRow: {
    flexDirection: 'row',
    gap: 12,
  },
  reminderTextWrap: {
    flex: 1,
  },
  reminderTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: theme.colors.foreground,
    marginBottom: 10,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 6,
  },
  metaText: {
    fontSize: 13,
    color: theme.colors.mutedForeground,
    flexShrink: 1,
  },
  actionsCol: {
    gap: 8,
  },
  iconAction: {
    width: 36,
    height: 36,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  iconActionActive: {
    backgroundColor: theme.colors.primary,
  },
  iconActionMuted: {
    backgroundColor: theme.colors.softBg,
  },
  deleteAction: {
    width: 36,
    height: 36,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: theme.colors.dangerSoft,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'flex-end',
    padding: 16,
  },
  modalCard: {
    backgroundColor: theme.colors.card,
    borderRadius: 26,
    padding: 20,
  },
  modalHeader: {
    marginBottom: 18,
  },
  modalTitle: {
    fontSize: 26,
    fontWeight: '800',
    color: theme.colors.foreground,
  },
  modalSubtitle: {
    marginTop: 4,
    fontSize: 13,
    color: theme.colors.mutedForeground,
  },
  formGroup: {
    marginBottom: 14,
  },
  label: {
    fontSize: 13,
    fontWeight: '600',
    color: theme.colors.foreground,
    marginBottom: 8,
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
  },
  helperText: {
    marginTop: 6,
    fontSize: 12,
    color: theme.colors.mutedForeground,
  },
  bellRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 18,
  },
  modalActions: {
    flexDirection: 'row',
    gap: 10,
  },
  cancelButton: {
    flex: 1,
    minHeight: 46,
    borderRadius: 14,
    borderWidth: 2,
    borderColor: theme.colors.border,
    backgroundColor: theme.colors.card,
    justifyContent: 'center',
    alignItems: 'center',
  },
  cancelButtonText: {
    fontSize: 14,
    fontWeight: '700',
    color: theme.colors.foreground,
  },
  addButton: {
    flex: 1,
    minHeight: 46,
    borderRadius: 14,
    backgroundColor: theme.colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
  },
  addButtonText: {
    fontSize: 14,
    fontWeight: '700',
    color: theme.colors.white || theme.colors.primaryForeground,
  },
  disabledButton: {
    opacity: 0.5,
  },
});
