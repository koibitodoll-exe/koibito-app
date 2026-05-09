import AsyncStorage from '@react-native-async-storage/async-storage';
import { useFocusEffect } from '@react-navigation/native';
import React, { useCallback, useMemo, useState } from 'react';
import { ScrollView, StyleSheet, Text } from 'react-native';

import ContactsContent from '../../components/chats/ContactsContent';
import { ContactsEmptyContent } from '../../components/chats/ContactsEmptyContent';

import { useTheme } from '@/theme/ThemeContext';


type Contact = {
  id: string;
  name: string;
  avatar: string;
  status: string;
  online: boolean;
  color: string;
  contact_code?: string;
};

export default function ContactsScreen() {
  const [contacts, setContacts] = useState<Contact[] | null>(null);

  const { theme } = useTheme();
  const styles = useMemo(() => createStyles(theme), [theme]);

  const loadContacts = useCallback(async () => {
    try {
      const stored = await AsyncStorage.getItem('koibito_contacts');

      if (!stored) {
        setContacts([]);
        return;
      }

      const parsed = JSON.parse(stored);
      setContacts(Array.isArray(parsed) ? parsed : []);
    } catch (error) {
      console.log('Failed to load contacts:', error);
      try {
        await AsyncStorage.removeItem('koibito_contacts');
      } catch {}
      setContacts([]);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      loadContacts();
    }, [loadContacts])
  );

  if (contacts === null) return null;

  const hasContacts = contacts.length > 0;

  return (
  <ScrollView
    contentContainerStyle={styles.container}
    showsVerticalScrollIndicator={false}
    keyboardShouldPersistTaps="handled"
  >
    <Text style={styles.header}>Contacts</Text>

    {hasContacts ? (
      <ContactsContent />
    ) : (
      <ContactsEmptyContent />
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