import AsyncStorage from '@react-native-async-storage/async-storage';
import { useFocusEffect } from '@react-navigation/native';
import React, { useCallback, useMemo, useState } from 'react';
import { ScrollView, StyleSheet, Text } from 'react-native';

import { MessagesContent } from '../../components/messages/MessagesContent';
import { MessagesEmptyContent } from '../../components/messages/MessagesEmptyContent';

import { useTheme } from '@/theme/ThemeContext';



type MessageType = 'user' | 'system';

type MessageItem = {
  id: string;
  type: MessageType;
  title: string;
  content: string;
  timestamp: string;
  read?: boolean;
  fromKoibito?: {
    id: string;
    name: string;
    avatar: string;
  };
  icon?: string;
};

const MESSAGES_STORAGE_KEY = 'koibito_messages';



export default function MessagesScreen() {
  const [messages, setMessages] = useState<any[]>([])

  const { theme } = useTheme();
  const styles = useMemo(() => createStyles(theme), [theme]);

  const loadMessages = useCallback(async () => {
    try {
      const stored = await AsyncStorage.getItem(MESSAGES_STORAGE_KEY);

      if (!stored) {
        setMessages([]);
        return;
      }

      const parsed = JSON.parse(stored);
      setMessages(Array.isArray(parsed) ? parsed : []);
    } catch (error) {
      console.log('Failed to load messages:', error);
      try {
        await AsyncStorage.removeItem(MESSAGES_STORAGE_KEY);
      } catch {}
      setMessages([]);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      loadMessages();
    }, [loadMessages])
  );

  if (messages === null) return null;

  const hasMessages = messages.length > 0;

  return (
    <ScrollView
      contentContainerStyle={[
        styles.container,
        { backgroundColor: theme.colors.backgroundSolid || theme.colors.background },
      ]}
      showsVerticalScrollIndicator={false}
      keyboardShouldPersistTaps="handled"
    >
      <Text style={[styles.header, { color: theme.colors.foreground }]}>
        Messages
      </Text>

      {hasMessages ? (
        <MessagesContent messages={messages} setMessages={setMessages} />
      ) : (
        <MessagesEmptyContent />
      )}
    </ScrollView>
  );
}

const createStyles = (theme: any) => StyleSheet.create({
  container: {
    padding: 16,
    paddingBottom: 190,
  },
  header: {
    fontSize: 30,
    fontWeight: '800',
    marginBottom: 14,
  },
});