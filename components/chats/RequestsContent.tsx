import { useTheme } from '@/theme/ThemeContext';
import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { LinearGradient } from 'expo-linear-gradient';
import React, { useEffect, useMemo, useState } from 'react';

import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';

type Request = {
  id: string;
  name: string;
  avatar?: string;
  mutualFriends?: number;
  time?: string;
  color?: string;
};

type SentRequest = {
  id: string;
  name: string;
  avatar?: string;
  time?: string;
  color?: string;
};

type Contact = {
  id: string;
  name: string;
  avatar?: string;
  status?: string;
  online?: boolean;
  color?: string;
};

const INCOMING_REQUESTS_KEY = 'koibito_incoming_contact_requests';
const OUTGOING_REQUESTS_KEY = 'koibito_outgoing_contact_requests';
const CONTACTS_KEY = 'koibito_contacts';

const getColor = (theme: any, key: string, fallback?: string) => theme?.colors?.[key] || fallback;

const getAvatarGradient = (theme: any, color?: string): [string, string] => {
  const primary = getColor(theme, 'primary') || getColor(theme, 'buttonPrimary');
  const secondary = getColor(theme, 'secondary') || primary;
  const accent = getColor(theme, 'accent') || secondary;

  if (color && color.startsWith('#')) {
    return [color, secondary];
  }

  if (color?.includes('secondary')) return [secondary, accent];
  if (color?.includes('accent')) return [accent, primary];

  return [primary, secondary];
};

export default function RequestsScreen() {
  const { theme } = useTheme();
  const styles = useMemo(() => createStyles(theme), [theme]);

  const [incomingRequests, setIncomingRequests] = useState<Request[]>([]);
  const [sentRequests, setSentRequests] = useState<SentRequest[]>([]);

  useEffect(() => {
    const loadRequests = async () => {
      try {
        const [storedIncoming, storedOutgoing] = await Promise.all([
          AsyncStorage.getItem(INCOMING_REQUESTS_KEY),
          AsyncStorage.getItem(OUTGOING_REQUESTS_KEY),
        ]);

        const parsedIncoming = storedIncoming ? JSON.parse(storedIncoming) : [];
        const parsedOutgoing = storedOutgoing ? JSON.parse(storedOutgoing) : [];

        setIncomingRequests(Array.isArray(parsedIncoming) ? parsedIncoming : []);
        setSentRequests(Array.isArray(parsedOutgoing) ? parsedOutgoing : []);
      } catch (error) {
        console.log('Failed to load requests:', error);
        setIncomingRequests([]);
        setSentRequests([]);
      }
    };

    loadRequests();
  }, []);

  useEffect(() => {
    AsyncStorage.setItem(INCOMING_REQUESTS_KEY, JSON.stringify(incomingRequests)).catch(() => {});
  }, [incomingRequests]);

  useEffect(() => {
    AsyncStorage.setItem(OUTGOING_REQUESTS_KEY, JSON.stringify(sentRequests)).catch(() => {});
  }, [sentRequests]);

  const incomingCountLabel = useMemo(() => {
    return `${incomingRequests.length} pending ${incomingRequests.length === 1 ? 'request' : 'requests'}`;
  }, [incomingRequests]);

  const sentCountLabel = useMemo(() => {
    return `${sentRequests.length} pending approval`;
  }, [sentRequests]);

  const handleAccept = async (id: string) => {
    try {
      const acceptedRequest = incomingRequests.find((req) => req.id === id);
      if (!acceptedRequest) return;

      const storedContacts = await AsyncStorage.getItem(CONTACTS_KEY);
      const contacts = storedContacts ? JSON.parse(storedContacts) : [];

      const newContact: Contact = {
        id: `contact-${Date.now()}`,
        name: acceptedRequest.name,
        avatar: acceptedRequest.avatar || '👤',
        status: 'Available',
        online: true,
        color: acceptedRequest.color || getColor(theme, 'buttonPrimary', '#8B5CF6'),
      };

      const nextContacts = Array.isArray(contacts) ? [...contacts, newContact] : [newContact];
      await AsyncStorage.setItem(CONTACTS_KEY, JSON.stringify(nextContacts));

      setIncomingRequests((prev) => prev.filter((req) => req.id !== id));
    } catch (error) {
      console.log('Failed to accept request:', error);
    }
  };

  const handleReject = (id: string) => {
    setIncomingRequests((prev) => prev.filter((req) => req.id !== id));
  };

  const handleCancelSent = (id: string) => {
    setSentRequests((prev) => prev.filter((req) => req.id !== id));
  };

  const renderAvatar = (emoji?: string, color?: string) => (
    <LinearGradient colors={getAvatarGradient(theme, color)} style={styles.avatarCircle}>
      <Text style={styles.avatarText}>{emoji || '👤'}</Text>
    </LinearGradient>
  );

  const renderEmptyState = (icon: keyof typeof Ionicons.glyphMap, text: string) => (
    <View style={styles.emptyCard}>
      <LinearGradient colors={styles.emptyGradientColors as unknown as [string, string]} style={styles.emptyIconWrap}>
        <Ionicons name={icon} size={30} color={getColor(theme, 'primary') || getColor(theme, 'buttonPrimary')} />
      </LinearGradient>
      <Text style={styles.emptyText}>{text}</Text>
    </View>
  );

  return (
    <LinearGradient colors={styles.screenGradientColors as unknown as [string, string, string]} style={styles.screen}>
      <View style={styles.header}>
        <View style={styles.headerInner}>
          <Text style={styles.headerTitle}>Requests</Text>
        </View>
      </View>

      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Friend Requests</Text>

          {incomingRequests.length > 0 ? (
            <>
              <View style={styles.metaRow}>
                <Ionicons name="person-add-outline" size={16} color={getColor(theme, 'primary') || getColor(theme, 'buttonPrimary')} />
                <Text style={styles.metaText}>{incomingCountLabel}</Text>
              </View>

              <View style={styles.list}>
                {incomingRequests.map((request) => (
                  <View key={request.id} style={styles.card}>
                    <View style={styles.cardRow}>
                      {renderAvatar(request.avatar, request.color)}

                      <View style={styles.cardInfo}>
                        <Text style={styles.cardName} numberOfLines={1}>
                          {request.name}
                        </Text>
                        <Text style={styles.cardSubtext}>
                          {(request.mutualFriends ?? 0)} mutual {(request.mutualFriends ?? 0) === 1 ? 'friend' : 'friends'}
                          {request.time ? ` • ${request.time}` : ''}
                        </Text>

                        <View style={styles.actionRow}>
                          <Pressable onPress={() => handleAccept(request.id)} style={styles.actionButton}>
                            <LinearGradient colors={styles.acceptGradientColors as unknown as [string, string]} style={styles.acceptButtonGradient}>
                              <Ionicons name="checkmark" size={16} color={getColor(theme, 'white') || getColor(theme, 'primaryForeground')} />
                              <Text style={styles.acceptButtonText}>Accept</Text>
                            </LinearGradient>
                          </Pressable>

                          <Pressable onPress={() => handleReject(request.id)} style={[styles.actionButton, styles.rejectButton]}>
                            <Ionicons name="close" size={16} color={getColor(theme, 'primary') || getColor(theme, 'buttonPrimary')} />
                            <Text style={styles.rejectButtonText}>Decline</Text>
                          </Pressable>
                        </View>
                      </View>
                    </View>
                  </View>
                ))}
              </View>
            </>
          ) : (
            renderEmptyState('person-add-outline', 'No incoming requests')
          )}
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Sent Friend Requests</Text>

          {sentRequests.length > 0 ? (
            <>
              <View style={styles.metaRow}>
                <Ionicons name="time-outline" size={16} color={getColor(theme, 'primary') || getColor(theme, 'buttonPrimary')} />
                <Text style={styles.metaText}>{sentCountLabel}</Text>
              </View>

              <View style={styles.list}>
                {sentRequests.map((request) => (
                  <View key={request.id} style={[styles.card, styles.sentCard]}>
                    <View style={styles.cardRow}>
                      {renderAvatar(request.avatar, request.color)}

                      <View style={styles.cardInfo}>
                        <Text style={styles.cardName} numberOfLines={1}>
                          {request.name}
                        </Text>

                        <View style={styles.pendingRow}>
                          <Text style={styles.pendingBadge}>Pending Approval</Text>
                          <Text style={styles.cardSubtext}>{request.time ? `• Sent ${request.time}` : ''}</Text>
                        </View>
                      </View>
                    </View>

                    <View style={styles.sentActionWrap}>
                      <Pressable onPress={() => handleCancelSent(request.id)} style={[styles.cancelButton]}>
                        <Ionicons name="close" size={16} color={getColor(theme, 'primary') || getColor(theme, 'buttonPrimary')} />
                        <Text style={styles.rejectButtonText}>Cancel</Text>
                      </Pressable>
                    </View>
                  </View>
                ))}
              </View>
            </>
          ) : (
            renderEmptyState('time-outline', 'No sent requests')
          )}
        </View>
      </ScrollView>
    </LinearGradient>
  );
}

const createStyles = (theme: any) => {
  const primary = getColor(theme, 'primary') || getColor(theme, 'buttonPrimary');
  const secondary = getColor(theme, 'secondary') || primary;
  const accent = getColor(theme, 'accent') || secondary;
  const text = getColor(theme, 'foreground') || getColor(theme, 'text');
  const muted = getColor(theme, 'mutedForeground') || getColor(theme, 'muted');
  const white = getColor(theme, 'white') || getColor(theme, 'primaryForeground');
  const border = getColor(theme, 'border');
  const surface = getColor(theme, 'card') || white;

  const styles = StyleSheet.create({
    screen: {
      flex: 1,
    },
    header: {
      paddingHorizontal: 16,
      paddingTop: 16,
      paddingBottom: 16,
      backgroundColor: getColor(theme, 'headerBg', 'rgba(255,255,255,0.86)'),
      borderBottomWidth: 1,
      borderBottomColor: border,
    },
    headerInner: {
      width: '100%',
      maxWidth: 672,
      alignSelf: 'center',
    },
    headerTitle: {
      fontSize: 28,
      fontWeight: '900',
      color: text,
      letterSpacing: -0.3,
    },
    content: {
      width: '100%',
      maxWidth: 672,
      alignSelf: 'center',
      paddingHorizontal: 16,
      paddingTop: 16,
      paddingBottom: 190,
    },
    section: {
      marginBottom: 32,
    },
    sectionTitle: {
      fontSize: 18,
      fontWeight: '900',
      color: text,
      marginBottom: 12,
      paddingHorizontal: 8,
    },
    metaRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 8,
      marginBottom: 12,
      paddingHorizontal: 8,
    },
    metaText: {
      fontSize: 14,
      color: muted,
    },
    list: {
      gap: 12,
    },
    card: {
      backgroundColor: surface,
      borderRadius: 22,
      padding: 16,
      borderWidth: 1,
      borderColor: border,
      shadowColor: getColor(theme, 'shadowColor') || getColor(theme, 'shadow') || primary,
      shadowOpacity: 0.08,
      shadowRadius: 12,
      shadowOffset: { width: 0, height: 5 },
      elevation: 3,
    },
    sentCard: {
      paddingBottom: 68,
      position: 'relative',
    },
    cardRow: {
      flexDirection: 'row',
      alignItems: 'flex-start',
      gap: 12,
    },
    avatarCircle: {
      width: 56,
      height: 56,
      borderRadius: 28,
      justifyContent: 'center',
      alignItems: 'center',
      shadowColor: primary,
      shadowOpacity: 0.25,
      shadowRadius: 10,
      shadowOffset: { width: 0, height: 5 },
      elevation: 4,
    },
    avatarText: {
      fontSize: 24,
    },
    cardInfo: {
      flex: 1,
      minWidth: 0,
    },
    cardName: {
      fontSize: 15,
      fontWeight: '800',
      color: text,
      marginBottom: 4,
    },
    cardSubtext: {
      fontSize: 13,
      color: muted,
      lineHeight: 18,
    },
    actionRow: {
      flexDirection: 'row',
      gap: 8,
      marginTop: 12,
    },
    actionButton: {
      flex: 1,
      minHeight: 42,
      borderRadius: 14,
      overflow: 'hidden',
    },
    acceptButtonGradient: {
      flex: 1,
      minHeight: 42,
      borderRadius: 14,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: 6,
      paddingHorizontal: 14,
    },
    acceptButtonText: {
      color: white,
      fontSize: 14,
      fontWeight: '800',
    },
    rejectButton: {
      backgroundColor: surface,
      borderWidth: 2,
      borderColor: border,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: 6,
      paddingHorizontal: 14,
    },
    rejectButtonText: {
      color: primary,
      fontSize: 14,
      fontWeight: '800',
    },
    pendingRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 8,
      flexWrap: 'wrap',
      marginTop: 2,
    },
    pendingBadge: {
      paddingHorizontal: 8,
      paddingVertical: 4,
      borderRadius: 8,
      backgroundColor: getColor(theme, 'pendingBg', '#FEF3C7'),
      color: getColor(theme, 'pendingText', '#B45309'),
      fontSize: 11,
      fontWeight: '800',
      overflow: 'hidden',
    },
    sentActionWrap: {
      position: 'absolute',
      right: 16,
      bottom: 16,
    },
    cancelButton: {
      minHeight: 40,
      minWidth: 112,
      paddingHorizontal: 14,
      borderRadius: 14,
      backgroundColor: surface,
      borderWidth: 2,
      borderColor: border,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: 6,
    },
    emptyCard: {
      alignItems: 'center',
      justifyContent: 'center',
      paddingVertical: 44,
      paddingHorizontal: 20,
      borderRadius: 22,
      backgroundColor: surface,
      borderWidth: 1,
      borderColor: border,
      shadowColor: getColor(theme, 'shadowColor') || getColor(theme, 'shadow') || primary,
      shadowOpacity: 0.05,
      shadowRadius: 10,
      shadowOffset: { width: 0, height: 4 },
      elevation: 2,
    },
    emptyIconWrap: {
      width: 64,
      height: 64,
      borderRadius: 20,
      justifyContent: 'center',
      alignItems: 'center',
      marginBottom: 12,
    },
    emptyText: {
      fontSize: 14,
      color: muted,
      lineHeight: 20,
      textAlign: 'center',
    },
  }) as any;

  styles.screenGradientColors = [
    getColor(theme, 'bg', '#F8F4FF'),
    getColor(theme, 'backgroundSolid', '#FFF2FA'),
    getColor(theme, 'background') || getColor(theme, 'backgroundSolid'),
  ];
  styles.acceptGradientColors = [primary, secondary];
  styles.emptyGradientColors = [getColor(theme, 'glowOne') || primary, getColor(theme, 'glowTwo') || secondary];

  return styles;
};
