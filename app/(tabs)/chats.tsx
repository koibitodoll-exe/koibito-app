import AsyncStorage from '@react-native-async-storage/async-storage';
import { useFocusEffect } from '@react-navigation/native';
import React, { useCallback, useMemo, useState } from 'react';
import { ScrollView, StyleSheet, Text } from 'react-native';

import { ChatsContent } from '../../components/chats/ChatsContent';
import { ChatsEmptyContent } from '../../components/chats/ChatsEmptyContent';

import { useTheme } from '@/theme/ThemeContext';


export default function ChatsScreen() {
  const [chats, setChats] = useState<any[]>([])

  const { theme } = useTheme();
  const styles = useMemo(() => createStyles(theme), [theme]);

  const loadChats = useCallback(async () => {
    try {
      const storedContacts = await AsyncStorage.getItem('koibito_contacts');
      const storedDevices = await AsyncStorage.getItem('koibito_devices');
      const storedRequests = await AsyncStorage.getItem('chatRequests');

      const contacts = storedContacts ? JSON.parse(storedContacts) : [];
      const devices = storedDevices ? JSON.parse(storedDevices) : [];
      const requests = storedRequests
        ? JSON.parse(storedRequests)
        : { pending: [], approved: [], denied: [] };

      const hasData =
        (Array.isArray(contacts) && contacts.length > 0) ||
        (Array.isArray(devices) && devices.length > 0) ||
        ((Array.isArray(requests?.pending) && requests.pending.length > 0) ||
          (Array.isArray(requests?.approved) && requests.approved.length > 0));

      setChats(hasData ? [{}] : []);
    } catch (error) {
      console.log('Failed to load chats:', error);
      setChats([]);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      loadChats();
    }, [loadChats])
  );

  if (chats === null) return null;

  const hasChats = chats.length > 0;

  return (
  <ScrollView
    contentContainerStyle={styles.container}
    showsVerticalScrollIndicator={false}
    keyboardShouldPersistTaps="handled"
  >
    <Text style={styles.header}>Chats</Text>

    {hasChats ? (
      <ChatsContent chats={chats} setChats={setChats} />
    ) : (
      <ChatsEmptyContent />
    )}
  </ScrollView>
);

}

const createStyles = (theme: any) => StyleSheet.create({
  container: {
    flexGrow: 1,
    padding: 16,
    paddingBottom: 190,
    backgroundColor: theme.colors.backgroundSolid || theme.colors.background,
  },
  header: {
    fontSize: 30,
    fontWeight: '800',
    marginBottom: 14,
    color: theme.colors.foreground,
  },
});