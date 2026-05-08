import AsyncStorage from '@react-native-async-storage/async-storage';
import { useFocusEffect } from '@react-navigation/native';
import { router } from 'expo-router';
import React, { useCallback, useMemo, useState } from 'react';
import { ScrollView, StyleSheet, Text } from 'react-native';

import RequestsContent from '../../components/chats/RequestsContent';
import { RequestsEmptyContent } from '../../components/chats/RequestsEmptyContent';

import { useTheme } from '@/theme/ThemeContext';


type RequestItem = {
  id: string;
  name: string;
  avatar: string;
  time: string;
  color: string;
  mutualFriends?: number;
};

type RequestsState = {
  incoming: RequestItem[];
  sent: RequestItem[];
};

const REQUESTS_STORAGE_KEY = 'koibito_requests';

export default function RequestsScreen() {
  const [requests, setRequests] = useState<RequestsState | null>(null);

  const { theme } = useTheme();
  const styles = useMemo(() => createStyles(theme), [theme]);

  const loadRequests = useCallback(async () => {
    try {
      const stored = await AsyncStorage.getItem(REQUESTS_STORAGE_KEY);

      if (!stored) {
        setRequests({ incoming: [], sent: [] });
        return;
      }

      const parsed = JSON.parse(stored);

      setRequests({
        incoming: Array.isArray(parsed?.incoming) ? parsed.incoming : [],
        sent: Array.isArray(parsed?.sent) ? parsed.sent : [],
      });
    } catch (error) {
      console.log('Failed to load requests:', error);
      try {
        await AsyncStorage.removeItem(REQUESTS_STORAGE_KEY);
      } catch {}
      setRequests({ incoming: [], sent: [] });
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      loadRequests();
    }, [loadRequests])
  );

  if (requests === null) return null;

  const hasRequests =
    requests.incoming.length > 0 || requests.sent.length > 0;

  return (
    <ScrollView
      contentContainerStyle={[
        styles.container,
        { backgroundColor: theme.colors.backgroundSolid },
      ]}
    >
      <Text style={[styles.header, { color: theme.colors.foreground }]}>
        Requests
      </Text>

      {hasRequests ? (
        <RequestsContent />
      ) : (
        <RequestsEmptyContent
          onAddContact={() => router.push('/contacts/add' as any)}
          onBrowseContacts={() => router.replace('/contacts')}
          onDiscover={() => router.push('/discover' as any)}
        />
      )}
    </ScrollView>
  );
}

const createStyles = (theme: any) => StyleSheet.create({
  container: {
    padding: 16,
    paddingBottom: 120,
  },
  header: {
    fontSize: 30,
    fontWeight: '800',
    marginBottom: 14,
  },
});