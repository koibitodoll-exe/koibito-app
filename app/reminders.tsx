import AsyncStorage from '@react-native-async-storage/async-storage';
import { Stack } from 'expo-router';
import React, { useEffect, useState } from 'react';
import { ReminderItem, RemindersContent } from '../components/reminders/RemindersContent';
import { RemindersEmptyContent } from '../components/reminders/RemindersEmptyContent';

const API_BASE_URL = process.env.EXPO_PUBLIC_API_URL?.replace(/\/$/, '') || '';
const TOKEN_KEYS = ['authToken', 'token', 'userToken', 'accessToken'];

async function getAuthToken() {
  for (const key of TOKEN_KEYS) {
    const token = await AsyncStorage.getItem(key);
    if (token) return token;
  }
  return null;
}

function mapBackendReminderToItem(raw: any): ReminderItem {
  return {
    id: String(raw?.id ?? Date.now()),
    title: String(raw?.title ?? ''),
    date: String(raw?.date ?? '').slice(0, 10),
    time: String(raw?.time ?? '').slice(0, 5),
    day: String(raw?.day ?? ''),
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

async function fetchRemindersFromApi(): Promise<ReminderItem[]> {
  if (!API_BASE_URL) return [];

  const token = await getAuthToken();
  if (!token) return [];

  const response = await fetch(`${API_BASE_URL}/reminders`, {
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
  });

  if (!response.ok) {
    throw new Error(`Failed to load reminders: ${response.status}`);
  }

  const data = await response.json();
  const reminders = Array.isArray(data?.reminders) ? data.reminders : [];
  return reminders.map(mapBackendReminderToItem);
}

export default function RemindersScreen() {
  const [reminders, setReminders] = useState<ReminderItem[] | null>(null);

  useEffect(() => {
    const loadReminders = async () => {
      try {
        const loaded = await fetchRemindersFromApi();
        setReminders(loaded);
      } catch (error) {
        console.log('Failed to load reminders:', error);
        setReminders([]);
      }
    };

    loadReminders();
  }, []);

  return (
    <>
      <Stack.Screen options={{ headerShown: false }} />
      {reminders === null ? null : reminders.length === 0 ? (
        <RemindersEmptyContent />
      ) : (
        <RemindersContent reminders={reminders} setReminders={setReminders} />
      )}
    </>
  );
}
