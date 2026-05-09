import { useTheme } from '@/theme/ThemeContext';
import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { router } from 'expo-router';
import React, { useEffect, useMemo, useRef, useState } from 'react';

import {
  ActivityIndicator,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';

type Contact = {
  id: string;
  name: string;
  avatar?: string;
  status?: string;
  online?: boolean;
  color?: string;
  contact_code?: string;
};

const CONTACTS_KEY = 'koibito_contacts';
const OUTGOING_REQUESTS_KEY = 'koibito_outgoing_contact_requests';

export default function ContactsScreen() {
  const { theme } = useTheme();
  const styles = useMemo(() => createStyles(theme), [theme]);

  const [searchQuery, setSearchQuery] = useState('');
  const [showAddModal, setShowAddModal] = useState(false);
  const [contactCode, setContactCode] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitSuccess, setSubmitSuccess] = useState(false);
  const [contacts, setContacts] = useState<Contact[]>([]);

  const [longPressedContactId, setLongPressedContactId] = useState<string | null>(null);
  const longPressTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const isLongPressRef = useRef(false);

  useEffect(() => {
    const loadContacts = async () => {
      try {
        const stored = await AsyncStorage.getItem(CONTACTS_KEY);
        const parsed = stored ? JSON.parse(stored) : [];
        setContacts(Array.isArray(parsed) ? parsed : []);
      } catch (error) {
        console.log('Failed to load contacts:', error);
        setContacts([]);
      }
    };

    loadContacts();
  }, []);

  useEffect(() => {
    AsyncStorage.setItem(CONTACTS_KEY, JSON.stringify(contacts)).catch(() => {});
  }, [contacts]);

  const filteredContacts = contacts.filter((contact) => {
    const keyword = searchQuery.toLowerCase().trim();

    return (
      (contact.name || '').toLowerCase().includes(keyword) ||
      (contact.contact_code || '').toLowerCase().includes(keyword)
    );
  });

  const handleAddContact = async () => {
    if (!contactCode.trim()) return;

    try {
      setIsSubmitting(true);

      const payload = {
        id: `request-${Date.now()}`,
        contactCode: contactCode.trim(),
        createdAt: Date.now(),
        status: 'pending',
      };

      const stored = await AsyncStorage.getItem(OUTGOING_REQUESTS_KEY);
      const parsed = stored ? JSON.parse(stored) : [];
      const next = Array.isArray(parsed) ? [payload, ...parsed] : [payload];

      await AsyncStorage.setItem(OUTGOING_REQUESTS_KEY, JSON.stringify(next));

      setIsSubmitting(false);
      setSubmitSuccess(true);

      setTimeout(() => {
        setShowAddModal(false);
        setSubmitSuccess(false);
        setContactCode('');
      }, 1600);
    } catch (error) {
      console.log('Failed to store outgoing request:', error);
      setIsSubmitting(false);
    }
  };

  const handleLongPressStart = (contactId: string) => {
    longPressTimerRef.current = setTimeout(() => {
      setLongPressedContactId(contactId);
      isLongPressRef.current = true;
    }, 750);
  };

  const handleLongPressEnd = () => {
    if (longPressTimerRef.current) {
      clearTimeout(longPressTimerRef.current);
      longPressTimerRef.current = null;
    }
  };

  const handleContactClick = (contactId: string) => {
    if (!isLongPressRef.current) {
      if (longPressedContactId) {
        setLongPressedContactId(null);
        return;
      }

      router.push(`/home/contacts/${contactId}` as any);
    }

    isLongPressRef.current = false;
  };

  const handleDeleteContact = (contactId: string) => {
    setContacts((prev) => prev.filter((contact) => contact.id !== contactId));
    setLongPressedContactId(null);
  };

  const closeModal = () => {
    setShowAddModal(false);
    setContactCode('');
    setSubmitSuccess(false);
    setIsSubmitting(false);
  };

  return (
    <View style={styles.screen}>
      <View style={styles.header}>
        <View style={styles.headerInner}>
          <Text style={styles.headerTitle}>Contacts</Text>

          <View style={styles.searchWrap}>
            <Ionicons
              name="search-outline"
              size={16}
              color={theme.colors.iconMuted || theme.colors.mutedForeground}
              style={styles.searchIcon}
            />

            <TextInput
              value={searchQuery}
              onChangeText={setSearchQuery}
              placeholder="Search contacts..."
              placeholderTextColor={theme.colors.mutedForeground || theme.colors.muted}
              style={styles.searchInput}
            />
          </View>
        </View>
      </View>

      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.countRow}>
          <Ionicons name="people-outline" size={14} color={theme.colors.primary} />
          <Text style={styles.countText}>
            {filteredContacts.length} {filteredContacts.length === 1 ? 'contact' : 'contacts'}
          </Text>
        </View>

        <View style={styles.list}>
          {filteredContacts.map((contact) => (
            <View key={contact.id} style={styles.cardOuter}>
              <Pressable
                onPress={() => handleContactClick(contact.id)}
                style={({ pressed }) => [
                  styles.contactCard,
                  pressed && styles.contactCardPressed,
                ]}
                onPressIn={() => handleLongPressStart(contact.id)}
                onPressOut={handleLongPressEnd}
              >
                <View style={styles.contactRow}>
                  <View style={styles.avatarWrap}>
                    <View
                      style={[
                        styles.avatarCircle,
                        { backgroundColor: contact.color || theme.colors.primary },
                      ]}
                    >
                      <Text style={styles.avatarText}>{contact.avatar || '👤'}</Text>
                    </View>

                    {contact.online && <View style={styles.onlineDot} />}
                  </View>

                  <View style={styles.contactInfo}>
                    <Text style={styles.contactName} numberOfLines={1}>
                      {contact.name || 'Contact'}
                    </Text>

                    <Text style={styles.contactStatus} numberOfLines={1}>
                      {contact.status || (contact.online ? 'Online' : 'Offline')}
                    </Text>
                  </View>
                </View>
              </Pressable>

              {longPressedContactId === contact.id && (
                <Pressable
                  onPress={() => handleDeleteContact(contact.id)}
                  style={({ pressed }) => [
                    styles.deleteButton,
                    pressed && styles.deleteButtonPressed,
                  ]}
                >
                  <Ionicons name="trash-outline" size={18} color={theme.colors.white || '#FFFFFF'} />
                </Pressable>
              )}
            </View>
          ))}
        </View>

        {filteredContacts.length === 0 && (
          <View style={styles.emptyWrap}>
            <View style={styles.emptyIconCircle}>
              <Ionicons name="people-outline" size={34} color={theme.colors.primary} />
            </View>

            <Text style={styles.emptyTitle}>No contacts found</Text>

            <Text style={styles.emptySubtitle}>
              {contacts.length === 0
                ? 'Your real contacts will appear here once they are connected.'
                : 'Try searching with a different keyword.'}
            </Text>
          </View>
        )}
      </ScrollView>

      <Pressable
        style={({ pressed }) => [styles.fab, pressed && styles.fabPressed]}
        onPress={() => setShowAddModal(true)}
      >
        <Ionicons name="add" size={26} color={theme.colors.white || '#FFFFFF'} />
      </Pressable>

      <Modal visible={showAddModal} transparent animationType="fade" onRequestClose={closeModal}>
        <Pressable style={styles.modalOverlay} onPress={closeModal}>
          <Pressable style={styles.modalCard} onPress={(e) => e.stopPropagation()}>
            <View style={styles.modalHeaderGradient}>
              <View style={styles.modalHeaderTop}>
                <Text style={styles.modalTitle}>Add Contact</Text>

                <Pressable onPress={closeModal} style={styles.closeButton}>
                  <Ionicons name="close" size={20} color={theme.colors.white || '#FFFFFF'} />
                </Pressable>
              </View>

              <Text style={styles.modalHeaderText}>
                Enter a contact code to send a friend request
              </Text>
            </View>

            <View style={styles.modalBody}>
              {submitSuccess ? (
                <View style={styles.successWrap}>
                  <View style={styles.successIconCircle}>
                    <Ionicons name="send" size={34} color={theme.colors.white || '#FFFFFF'} />
                  </View>

                  <Text style={styles.successTitle}>Request Sent! ✨</Text>

                  <Text style={styles.successText}>
                    Your friend request has been saved and is ready for real backend wiring.
                  </Text>
                </View>
              ) : (
                <>
                  <View style={styles.formGroup}>
                    <Text style={styles.formLabel}>Contact Code</Text>

                    <TextInput
                      value={contactCode}
                      onChangeText={setContactCode}
                      placeholder="e.g., KBT-AB12CD34"
                      placeholderTextColor={theme.colors.mutedForeground || theme.colors.muted}
                      style={styles.formInput}
                      autoCapitalize="characters"
                      autoFocus
                    />

                    <Text style={styles.formHint}>
                      You can find a user's contact code on their profile
                    </Text>
                  </View>

                  <Pressable
                    onPress={handleAddContact}
                    disabled={isSubmitting || !contactCode.trim()}
                    style={({ pressed }) => [
                      styles.primaryButton,
                      pressed && !isSubmitting && contactCode.trim() && styles.primaryButtonPressed,
                      (isSubmitting || !contactCode.trim()) && styles.primaryButtonDisabled,
                    ]}
                  >
                    {isSubmitting ? (
                      <View style={styles.loadingRow}>
                        <ActivityIndicator color={theme.colors.white || '#FFFFFF'} size="small" />
                        <Text style={styles.primaryButtonText}>Sending Request...</Text>
                      </View>
                    ) : (
                      <View style={styles.loadingRow}>
                        <Ionicons name="send" size={18} color={theme.colors.white || '#FFFFFF'} />
                        <Text style={styles.primaryButtonText}>Send Request</Text>
                      </View>
                    )}
                  </Pressable>
                </>
              )}
            </View>
          </Pressable>
        </Pressable>
      </Modal>
    </View>
  );
}

const createStyles = (theme: any) => {
  const colors = theme.colors || {};

  const primary = colors.primary || '#8B5CF6';
  const secondary = colors.secondary || '#EC4899';
  const background = colors.backgroundSolid || colors.background;
  const card = colors.card;
  const border = colors.border;
  const foreground = colors.foreground || colors.text;
  const muted = colors.mutedForeground || colors.muted;
  const white = colors.white || colors.primaryForeground;
  const shadow = colors.shadowColor || colors.shadow;
  const inputBg = colors.inputBackground || colors.inputBg || card;
  const destructive = colors.destructive || colors.danger;

  return StyleSheet.create({
    screen: {
      flex: 1,
      backgroundColor: background,
    },

    header: {
      backgroundColor: card,
      borderBottomWidth: 1,
      borderBottomColor: border,
      paddingHorizontal: 16,
      paddingTop: 18,
      paddingBottom: 14,
    },

    headerInner: {
      width: '100%',
      maxWidth: 672,
      alignSelf: 'center',
    },

    headerTitle: {
      fontSize: 26,
      fontWeight: '800',
      color: foreground,
      marginBottom: 12,
    },

    searchWrap: {
      position: 'relative',
      justifyContent: 'center',
    },

    searchIcon: {
      position: 'absolute',
      left: 14,
      zIndex: 1,
    },

    searchInput: {
      minHeight: 46,
      borderRadius: 14,
      borderWidth: 2,
      borderColor: border,
      backgroundColor: inputBg,
      color: foreground,
      paddingLeft: 42,
      paddingRight: 14,
      fontSize: 14,
    },

    content: {
      width: '100%',
      maxWidth: 672,
      alignSelf: 'center',
      paddingHorizontal: 16,
      paddingTop: 16,
      paddingBottom: 180,
    },

    countRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 8,
      marginBottom: 12,
      paddingHorizontal: 8,
    },

    countText: {
      fontSize: 14,
      color: muted,
    },

    list: {
      gap: 10,
    },

    cardOuter: {
      position: 'relative',
    },

    contactCard: {
      width: '100%',
      backgroundColor: card,
      borderRadius: 22,
      padding: 16,
      borderWidth: 1,
      borderColor: border,
      shadowColor: shadow,
      shadowOpacity: 0.08,
      shadowRadius: 12,
      shadowOffset: { width: 0, height: 6 },
      elevation: 3,
    },

    contactCardPressed: {
      transform: [{ translateY: -1 }, { scale: 0.99 }],
      borderColor: primary,
    },

    contactRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 12,
    },

    avatarWrap: {
      position: 'relative',
    },

    avatarCircle: {
      width: 56,
      height: 56,
      borderRadius: 999,
      alignItems: 'center',
      justifyContent: 'center',
      shadowColor: shadow,
      shadowOpacity: 0.18,
      shadowRadius: 10,
      shadowOffset: { width: 0, height: 5 },
      elevation: 4,
    },

    avatarText: {
      fontSize: 24,
    },

    onlineDot: {
      position: 'absolute',
      right: -1,
      bottom: -1,
      width: 16,
      height: 16,
      borderRadius: 999,
      backgroundColor: colors.online || colors.success || primary,
      borderWidth: 2,
      borderColor: card,
    },

    contactInfo: {
      flex: 1,
      minWidth: 0,
    },

    contactName: {
      fontSize: 15,
      fontWeight: '700',
      color: foreground,
      marginBottom: 2,
    },

    contactStatus: {
      fontSize: 14,
      color: muted,
    },

    deleteButton: {
      position: 'absolute',
      right: 16,
      top: '50%',
      marginTop: -20,
      width: 40,
      height: 40,
      borderRadius: 999,
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: destructive,
      shadowColor: destructive,
      shadowOpacity: 0.3,
      shadowRadius: 10,
      shadowOffset: { width: 0, height: 4 },
      elevation: 8,
    },

    deleteButtonPressed: {
      transform: [{ scale: 1.08 }],
    },

    emptyWrap: {
      alignItems: 'center',
      paddingVertical: 64,
    },

    emptyIconCircle: {
      width: 80,
      height: 80,
      borderRadius: 28,
      alignItems: 'center',
      justifyContent: 'center',
      marginBottom: 16,
      backgroundColor: `${primary}18`,
      borderWidth: 1,
      borderColor: `${primary}33`,
    },

    emptyTitle: {
      fontSize: 18,
      fontWeight: '700',
      color: foreground,
      marginBottom: 8,
    },

    emptySubtitle: {
      fontSize: 14,
      color: muted,
      textAlign: 'center',
      lineHeight: 20,
      maxWidth: 280,
    },

    fab: {
      position: 'absolute',
      right: 18,
      bottom: 116,
      width: 60,
      height: 60,
      borderRadius: 999,
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: primary,
      borderWidth: 2,
      borderColor: border,
      shadowColor: primary,
      shadowOpacity: 0.35,
      shadowRadius: 14,
      shadowOffset: { width: 0, height: 6 },
      elevation: 10,
    },

    fabPressed: {
      transform: [{ scale: 1.08 }],
    },

    modalOverlay: {
      flex: 1,
      backgroundColor: 'rgba(0,0,0,0.5)',
      justifyContent: 'center',
      alignItems: 'center',
      padding: 16,
    },

    modalCard: {
      width: '100%',
      maxWidth: 430,
      borderRadius: 28,
      overflow: 'hidden',
      backgroundColor: card,
      shadowColor: shadow,
      shadowOpacity: 0.24,
      shadowRadius: 22,
      shadowOffset: { width: 0, height: 10 },
      elevation: 12,
    },

    modalHeaderGradient: {
      padding: 22,
      backgroundColor: primary,
    },

    modalHeaderTop: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'flex-start',
      gap: 12,
      marginBottom: 8,
    },

    modalTitle: {
      fontSize: 24,
      fontWeight: '800',
      color: white,
    },

    modalHeaderText: {
      fontSize: 13,
      color: white,
      opacity: 0.9,
      maxWidth: 280,
    },

    closeButton: {
      width: 38,
      height: 38,
      borderRadius: 14,
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: 'rgba(255,255,255,0.16)',
    },

    modalBody: {
      padding: 24,
    },

    formGroup: {
      marginBottom: 22,
    },

    formLabel: {
      fontSize: 14,
      fontWeight: '700',
      color: foreground,
      marginBottom: 8,
    },

    formInput: {
      minHeight: 50,
      borderRadius: 14,
      borderWidth: 2,
      borderColor: border,
      backgroundColor: inputBg,
      color: foreground,
      paddingHorizontal: 14,
      fontSize: 15,
    },

    formHint: {
      fontSize: 12,
      color: muted,
      marginTop: 8,
    },

    primaryButton: {
      minHeight: 52,
      borderRadius: 14,
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: secondary || primary,
      shadowColor: secondary || primary,
      shadowOpacity: 0.22,
      shadowRadius: 10,
      shadowOffset: { width: 0, height: 4 },
      elevation: 4,
    },

    primaryButtonPressed: {
      transform: [{ scale: 1.02 }],
    },

    primaryButtonDisabled: {
      opacity: 0.5,
    },

    loadingRow: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: 10,
    },

    primaryButtonText: {
      color: white,
      fontSize: 15,
      fontWeight: '800',
    },

    successWrap: {
      alignItems: 'center',
      paddingVertical: 32,
    },

    successIconCircle: {
      width: 80,
      height: 80,
      borderRadius: 999,
      alignItems: 'center',
      justifyContent: 'center',
      marginBottom: 16,
      backgroundColor: primary,
    },

    successTitle: {
      fontSize: 22,
      fontWeight: '800',
      color: foreground,
      marginBottom: 8,
    },

    successText: {
      fontSize: 14,
      color: muted,
      textAlign: 'center',
      lineHeight: 20,
    },
  });
};