import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { router } from 'expo-router';
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useTheme } from '../../theme/ThemeContext';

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

type KoibitoDevice = {
  id: string;
  name: string;
  avatar?: string;
  isPrimary?: boolean;
  isConnected?: boolean;
  lastMessage?: string;
  time?: string;
  unread?: number;
  color?: string;
};

type Friend = {
  id: string;
  name: string;
  avatar?: string;
  lastMessage?: string;
  time?: string;
  unread?: number;
  online?: boolean;
  color?: string;
  timestamp?: number;
};

type ActiveChat = {
  id: string;
  name: string;
  avatar: string;
  lastMessage: string;
  time: string;
  unread: number;
  online: boolean;
  color: string;
  isGroup?: boolean;
  members?: string[];
};

type ApprovedChat = {
  friendId: string;
  koibitoId: string;
  approvedAt: number;
  expiresAt: number | null;
};

type PendingChat = {
  friendId: string;
  koibitoId: string;
  timestamp: number;
};

type ChatRequestsState = {
  pending: PendingChat[];
  approved: ApprovedChat[];
  denied: { friendId: string; koibitoId: string }[];
};

type SessionMessage = {
  from: 'friend' | 'koibito';
  text: string;
  time: string;
};

type SessionPreview = {
  id: string;
  koibitoName: string;
  koibitoAvatar: string;
  friendId: string;
  friendName: string;
  friendAvatar: string;
  friendColor: string;
  lastMessage: string;
  time: string;
  messages: SessionMessage[];
};

type Props = {
  chats: any[];
  setChats: React.Dispatch<React.SetStateAction<any[]>>;
};

const DEVICES_KEY = 'koibito_devices';
const CONTACTS_KEY = 'koibito_contacts';
const REQUESTS_KEY = 'chatRequests';
const DELETED_CHATS_KEY = 'koibito_deleted_chats';

const SETTINGS_KEYS = {
  sendWithEnter: 'sendWithEnter',
  showTimestamps: 'showTimestamps',
  voicenoteAutoplay: 'voicenoteAutoplay',
  mediaAutoDownload: 'mediaAutoDownload',
  chatFontSize: 'chatFontSize',
  sessionExpiry: 'sessionExpiry',
};

export function ChatsContent({ chats, setChats }: Props) {
  const { theme } = useTheme();
  
  const styles = useMemo(() => createStyles(theme), [theme]);

  const [searchQuery, setSearchQuery] = useState('');
  const [devices, setDevices] = useState<KoibitoDevice[]>([]);
  const [friends, setFriends] = useState<Friend[]>([]);
  const [deletedChats, setDeletedChats] = useState<string[]>([]);

  const [isNewChatModalOpen, setIsNewChatModalOpen] = useState(false);
  const [selectedContacts, setSelectedContacts] = useState<string[]>([]);
  const [messageText, setMessageText] = useState('');
  const [contactSearchQuery, setContactSearchQuery] = useState('');

  const [longPressedChatId, setLongPressedChatId] = useState<string | null>(null);
  const longPressTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const isLongPressTriggeredRef = useRef(false);

  const [deleteConfirmModal, setDeleteConfirmModal] = useState<{
    isOpen: boolean;
    chatId: string;
    chatName: string;
  } | null>(null);

  const [myKoibitoExpanded, setMyKoibitoExpanded] = useState(true);
  const [friendsExpanded, setFriendsExpanded] = useState(true);
  const [activeSessionsExpanded, setActiveSessionsExpanded] = useState(true);

  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isFontSizeOpen, setIsFontSizeOpen] = useState(false);
  const [isSessionExpiryOpen, setIsSessionExpiryOpen] = useState(false);

  const [sendWithEnter, setSendWithEnter] = useState(true);
  const [showTimestamps, setShowTimestamps] = useState(true);
  const [voicenoteAutoplay, setVoicenoteAutoplay] = useState(false);
  const [mediaAutoDownload, setMediaAutoDownload] = useState(true);
  const [chatFontSize, setChatFontSize] = useState<'small' | 'medium' | 'big'>(
    'medium'
  );
  const [sessionExpiry, setSessionExpiry] = useState<'1hr' | '3hr' | 'never'>(
    '1hr'
  );

  const [chatRequests, setChatRequests] = useState<ChatRequestsState>({
    pending: [],
    approved: [],
    denied: [],
  });

  const [selectedSession, setSelectedSession] = useState<string | null>(null);
  const [sessionTimers, setSessionTimers] = useState<Record<string, number>>({});

  useEffect(() => {
    const loadData = async () => {
      try {
        const [
          storedDevices,
          storedContacts,
          storedRequests,
          storedDeleted,
          savedSendWithEnter,
          savedShowTimestamps,
          savedVoicenoteAutoplay,
          savedMediaAutoDownload,
          savedChatFontSize,
          savedSessionExpiry,
        ] = await Promise.all([
          AsyncStorage.getItem(DEVICES_KEY),
          AsyncStorage.getItem(CONTACTS_KEY),
          AsyncStorage.getItem(REQUESTS_KEY),
          AsyncStorage.getItem(DELETED_CHATS_KEY),
          AsyncStorage.getItem(SETTINGS_KEYS.sendWithEnter),
          AsyncStorage.getItem(SETTINGS_KEYS.showTimestamps),
          AsyncStorage.getItem(SETTINGS_KEYS.voicenoteAutoplay),
          AsyncStorage.getItem(SETTINGS_KEYS.mediaAutoDownload),
          AsyncStorage.getItem(SETTINGS_KEYS.chatFontSize),
          AsyncStorage.getItem(SETTINGS_KEYS.sessionExpiry),
        ]);

        const parsedDevices = storedDevices ? JSON.parse(storedDevices) : [];
        const parsedContacts = storedContacts ? JSON.parse(storedContacts) : [];
        const parsedRequests = storedRequests
          ? JSON.parse(storedRequests)
          : { pending: [], approved: [], denied: [] };
        const parsedDeleted = storedDeleted ? JSON.parse(storedDeleted) : [];

        setDevices(Array.isArray(parsedDevices) ? parsedDevices : []);
        setFriends(Array.isArray(parsedContacts) ? parsedContacts : []);
        setChatRequests(parsedRequests);
        setDeletedChats(Array.isArray(parsedDeleted) ? parsedDeleted : []);

        if (savedSendWithEnter !== null) {
          setSendWithEnter(JSON.parse(savedSendWithEnter));
        }
        if (savedShowTimestamps !== null) {
          setShowTimestamps(JSON.parse(savedShowTimestamps));
        }
        if (savedVoicenoteAutoplay !== null) {
          setVoicenoteAutoplay(JSON.parse(savedVoicenoteAutoplay));
        }
        if (savedMediaAutoDownload !== null) {
          setMediaAutoDownload(JSON.parse(savedMediaAutoDownload));
        }
        if (savedChatFontSize === 'small' || savedChatFontSize === 'medium' || savedChatFontSize === 'big') {
          setChatFontSize(savedChatFontSize);
        }
        if (savedSessionExpiry === '1hr' || savedSessionExpiry === '3hr' || savedSessionExpiry === 'never') {
          setSessionExpiry(savedSessionExpiry);
        }
      } catch (error) {
        console.log('Failed to load chats content data:', error);
      }
    };

    loadData();
  }, []);

  useEffect(() => {
    AsyncStorage.setItem(DELETED_CHATS_KEY, JSON.stringify(deletedChats)).catch(() => {});
  }, [deletedChats]);

  useEffect(() => {
    AsyncStorage.setItem(REQUESTS_KEY, JSON.stringify(chatRequests)).catch(() => {});
  }, [chatRequests]);

  useEffect(() => {
    AsyncStorage.setItem(SETTINGS_KEYS.sendWithEnter, JSON.stringify(sendWithEnter)).catch(() => {});
  }, [sendWithEnter]);

  useEffect(() => {
    AsyncStorage.setItem(SETTINGS_KEYS.showTimestamps, JSON.stringify(showTimestamps)).catch(() => {});
  }, [showTimestamps]);

  useEffect(() => {
    AsyncStorage.setItem(SETTINGS_KEYS.voicenoteAutoplay, JSON.stringify(voicenoteAutoplay)).catch(() => {});
  }, [voicenoteAutoplay]);

  useEffect(() => {
    AsyncStorage.setItem(SETTINGS_KEYS.mediaAutoDownload, JSON.stringify(mediaAutoDownload)).catch(() => {});
  }, [mediaAutoDownload]);

  useEffect(() => {
    AsyncStorage.setItem(SETTINGS_KEYS.chatFontSize, chatFontSize).catch(() => {});
  }, [chatFontSize]);

  useEffect(() => {
    AsyncStorage.setItem(SETTINGS_KEYS.sessionExpiry, sessionExpiry).catch(() => {});
  }, [sessionExpiry]);

  const koibitoChats: ActiveChat[] = useMemo(() => {
    return devices.map((device) => {
      const pendingForThis = chatRequests.pending.filter(
        (r) => r.koibitoId === device.id
      );

      return {
        id: device.id,
        name: device.name || 'Koibito',
        avatar: device.avatar || '💜',
        lastMessage:
          device.lastMessage ||
          (pendingForThis.length > 0 ? 'Pending chat requests' : ''),
        time: device.time || '',
        unread:
          typeof device.unread === 'number' ? device.unread : pendingForThis.length,
        online: !!device.isConnected,
        color: device.color || theme.colors.primary,
      };
    });
  }, [devices, chatRequests.pending]);

  const sortedKoibitoChats = useMemo(() => {
    return [...koibitoChats].sort((a, b) => {
      const deviceA = devices.find((d) => d.id === a.id);
      const deviceB = devices.find((d) => d.id === b.id);
      if (deviceA?.isPrimary && !deviceB?.isPrimary) return -1;
      if (!deviceA?.isPrimary && deviceB?.isPrimary) return 1;
      return 0;
    });
  }, [koibitoChats, devices]);

  const filteredKoibitoChats = sortedKoibitoChats.filter(
    (chat) =>
      chat.name.toLowerCase().includes(searchQuery.toLowerCase()) &&
      !deletedChats.includes(chat.id)
  );

  const sortedFriends = useMemo(() => {
    return [...friends].sort((a, b) => (b.timestamp || 0) - (a.timestamp || 0));
  }, [friends]);

  const filteredFriends: ActiveChat[] = useMemo(() => {
    return sortedFriends
      .filter(
        (friend) =>
          (friend.name || '').toLowerCase().includes(searchQuery.toLowerCase()) &&
          !deletedChats.includes(friend.id)
      )
      .map((friend) => ({
        id: friend.id,
        name: friend.name || 'Friend',
        avatar: friend.avatar || '👤',
        lastMessage: friend.lastMessage || '',
        time: friend.time || '',
        unread: friend.unread || 0,
        online: !!friend.online,
        color: friend.color || theme.colors.secondary,
      }));
  }, [sortedFriends, searchQuery, deletedChats]);

  const activeSessions: SessionPreview[] = useMemo(() => {
    return chatRequests.approved
      .filter((approval) => {
        if (approval.expiresAt === null) return true;
        return approval.expiresAt > Date.now();
      })
      .map((approval) => {
        const friend = friends.find((f) => f.id === approval.friendId);
        const koibito = devices.find((d) => d.id === approval.koibitoId);

        if (!friend || !koibito) return null;

        return {
          id: `session-${approval.friendId}-${approval.koibitoId}`,
          koibitoName: koibito.name || 'Koibito',
          koibitoAvatar: koibito.avatar || '💜',
          friendId: friend.id,
          friendName: friend.name || 'Friend',
          friendAvatar: friend.avatar || '👤',
          friendColor: friend.color || theme.colors.secondary,
          lastMessage: friend.lastMessage || '',
          time: friend.time || '',
          messages: [],
        };
      })
      .filter(Boolean) as SessionPreview[];
  }, [chatRequests.approved, friends, devices]);

  useEffect(() => {
    const expiryMinutes =
      sessionExpiry === '1hr' ? 60 : sessionExpiry === '3hr' ? 180 : 0;

    if (expiryMinutes === 0) return;

    setSessionTimers((prev) => {
      const next = { ...prev };
      activeSessions.forEach((session) => {
        if (!next[session.id]) {
          next[session.id] = expiryMinutes * 60;
        }
      });
      return next;
    });
  }, [activeSessions, sessionExpiry]);

  useEffect(() => {
    if (sessionExpiry === 'never') return;

    const interval = setInterval(() => {
      setSessionTimers((prevTimers) => {
        const updated = { ...prevTimers };

        Object.keys(updated).forEach((sessionId) => {
          if (updated[sessionId] > 0) {
            updated[sessionId] -= 1;
          }
        });

        return updated;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [sessionExpiry]);

  const formatTimeRemaining = (seconds: number) => {
    if (seconds <= 0) return 'Expired';
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;

    if (hours > 0) return `${hours}h ${minutes}m ${secs}s`;
    if (minutes > 0) return `${minutes}m ${secs}s`;
    return `${secs}s`;
  };

  const allContacts = [
    ...sortedKoibitoChats.map((k) => ({
      id: k.id,
      name: k.name,
      avatar: k.avatar,
      color: k.color,
      online: k.online,
      isKoibito: true,
    })),
    ...friends.map((f) => ({
      id: f.id,
      name: f.name || 'Friend',
      avatar: f.avatar || '👤',
      color: f.color || theme.colors.secondary,
      online: !!f.online,
      isKoibito: false,
    })),
  ];

  const filteredModalContacts = allContacts.filter((contact) =>
    contact.name.toLowerCase().includes(contactSearchQuery.toLowerCase())
  );

  const handleChatClick = (
    id: string,
    name: string,
    avatar: string,
    chatType: 'koibito' | 'friend' | 'group' = 'friend'
  ) => {
    if (chatType === 'koibito') {
      router.push(
        `/chats/koibito/${id}?name=${encodeURIComponent(name)}&avatar=${encodeURIComponent(
          avatar
        )}` as any
      );
      return;
    }

    if (chatType === 'group') {
      router.push(
        `/groups/${id}?name=${encodeURIComponent(name)}&avatar=${encodeURIComponent(
          avatar
        )}` as any
      );
      return;
    }

    router.push(
      `/chats/user/${id}?name=${encodeURIComponent(name)}&avatar=${encodeURIComponent(
        avatar
      )}` as any
    );
  };

  const handleContactToggle = (contactId: string) => {
    setSelectedContacts((prev) =>
      prev.includes(contactId)
        ? prev.filter((id) => id !== contactId)
        : [...prev, contactId]
    );
  };

  const handleCreateChat = () => {
    if (selectedContacts.length === 0) return;

    if (selectedContacts.length === 1) {
      const contact = allContacts.find((c) => c.id === selectedContacts[0]);
      if (contact) {
        handleChatClick(
          contact.id,
          contact.name,
          contact.avatar,
          contact.isKoibito ? 'koibito' : 'friend'
        );
      }
    } else {
      const groupId = `group-${Date.now()}`;
      handleChatClick(groupId, 'Group Chat', '👥', 'group');
    }

    setIsNewChatModalOpen(false);
    setSelectedContacts([]);
    setMessageText('');
    setContactSearchQuery('');
  };

  const handleCloseModal = () => {
    setIsNewChatModalOpen(false);
    setSelectedContacts([]);
    setMessageText('');
    setContactSearchQuery('');
  };

  const handleLongPressStart = (id: string) => {
    longPressTimerRef.current = setTimeout(() => {
      setLongPressedChatId(id);
      isLongPressTriggeredRef.current = true;
    }, 500);
  };

  const handleLongPressEnd = () => {
    if (longPressTimerRef.current) {
      clearTimeout(longPressTimerRef.current);
      longPressTimerRef.current = null;
    }

    setTimeout(() => {
      isLongPressTriggeredRef.current = false;
    }, 100);
  };

  const handleDeleteChat = (chatId: string, chatName: string) => {
    setLongPressedChatId(null);
    setDeleteConfirmModal({ isOpen: true, chatId, chatName });
  };

  const handleConfirmDelete = (chatId: string) => {
    setDeleteConfirmModal(null);
    setDeletedChats((prev) => [...prev, chatId]);
  };

  const renderEmptyState = (title: string, subtitle: string) => (
    <View style={styles.emptyStateCard}>
      <View style={styles.emptyStateIconWrap}>
        <Ionicons name="chatbubble-ellipses-outline" size={26} color={theme.colors.primary} />
      </View>
      <Text style={styles.emptyStateTitle}>{title}</Text>
      <Text style={styles.emptyStateSubtitle}>{subtitle}</Text>
    </View>
  );

  const renderChatCard = (
    chat: ActiveChat,
    primary = false,
    chatType: 'koibito' | 'friend' | 'group' = 'friend'
  ) => (
    <View key={chat.id} style={styles.cardOuter}>
      <Pressable
        onPress={() => {
          if (isLongPressTriggeredRef.current) return;
          if (longPressedChatId) {
            setLongPressedChatId(null);
            return;
          }
          handleChatClick(chat.id, chat.name, chat.avatar, chatType);
        }}
        onPressIn={() => handleLongPressStart(chat.id)}
        onPressOut={handleLongPressEnd}
        style={styles.chatCard}
      >
        <View style={styles.chatRow}>
          <View style={styles.avatarWrap}>
            <View
              style={[
                styles.avatarCircle,
                { backgroundColor: chat.color || theme.colors.primary },
                primary && styles.primaryAvatarRing,
              ]}
            >
              <Text style={styles.avatarText}>{chat.avatar}</Text>
            </View>
            {chat.online && <View style={styles.onlineDot} />}
          </View>

          <View style={styles.chatTextWrap}>
            <View style={styles.nameRow}>
              <Text style={styles.chatName} numberOfLines={1}>
                {chat.name}
              </Text>
              {primary && <Ionicons name="star" size={14} color={theme.colors.star} />}
              {chat.unread > 0 && (
                <View style={styles.unreadBadge}>
                  <Text style={styles.unreadText}>{chat.unread}</Text>
                </View>
              )}
            </View>
            <Text style={styles.chatLastMessage} numberOfLines={1}>
              {chat.lastMessage || 'No messages yet'}
            </Text>
          </View>

          {longPressedChatId === chat.id ? (
            <Pressable
              onPress={() => handleDeleteChat(chat.id, chat.name)}
              style={styles.deleteButton}
            >
              <Ionicons name="trash-outline" size={18} color={theme.colors.white} />
            </Pressable>
          ) : (
            <View style={styles.chatRight}>
              {!!chat.time && <Text style={styles.chatTime}>{chat.time}</Text>}
              <Ionicons name="chevron-forward" size={18} color={theme.colors.mutedForeground} />
            </View>
          )}
        </View>
      </Pressable>
    </View>
  );

  return (
    <View style={styles.screen}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Chats</Text>
        <Pressable
          onPress={() => setIsMenuOpen(true)}
          style={styles.menuButton}
        >
          <Ionicons name="ellipsis-vertical" size={20} color={theme.colors.primary} />
        </Pressable>
      </View>

      <View style={styles.searchWrap}>
        <Ionicons name="search-outline" size={18} color={theme.colors.mutedForeground} style={styles.searchIcon} />
        <TextInput
          value={searchQuery}
          onChangeText={setSearchQuery}
          placeholder="Search chats..."
          placeholderTextColor={theme.colors.mutedForeground}
          style={styles.searchInput}
        />
      </View>

      <ScrollView contentContainerStyle={styles.wrap} showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled">
        <View style={styles.section}>
          <Pressable
            onPress={() => setMyKoibitoExpanded((prev) => !prev)}
            style={styles.sectionHeader}
          >
            <View style={styles.sectionHeaderLeft}>
              <Text style={styles.sectionTitle}>My Koibito</Text>
              <Text style={styles.sectionCount}>({sortedKoibitoChats.length})</Text>
            </View>
            <Ionicons
              name={myKoibitoExpanded ? 'chevron-up' : 'chevron-down'}
              size={18}
              color={theme.colors.mutedForeground}
            />
          </Pressable>

          {myKoibitoExpanded && (
            <View style={styles.list}>
              {filteredKoibitoChats.length > 0
                ? filteredKoibitoChats.map((chat) => {
                    const device = devices.find((d) => d.id === chat.id);
                    return renderChatCard(chat, !!device?.isPrimary, 'koibito');
                  })
                : renderEmptyState(
                    'No koibito chats yet',
                    'Your paired koibito chats will appear here when real data is available.'
                  )}
            </View>
          )}
        </View>

        <View style={styles.section}>
          <Pressable
            onPress={() => setFriendsExpanded((prev) => !prev)}
            style={styles.sectionHeader}
          >
            <View style={styles.sectionHeaderLeft}>
              <Text style={styles.sectionTitle}>Friends</Text>
              <Text style={styles.sectionCount}>({friends.length})</Text>
            </View>
            <Ionicons
              name={friendsExpanded ? 'chevron-up' : 'chevron-down'}
              size={18}
              color={theme.colors.mutedForeground}
            />
          </Pressable>

          {friendsExpanded && (
            <View style={styles.list}>
              {filteredFriends.length > 0
                ? filteredFriends.map((friend) => renderChatCard(friend, false, 'friend'))
                : renderEmptyState(
                    'No friend chats yet',
                    'Friend conversations will show here when contacts and chats are connected.'
                  )}
            </View>
          )}
        </View>

        {activeSessions.length > 0 && (
          <View style={styles.section}>
            <Pressable
              onPress={() => setActiveSessionsExpanded((prev) => !prev)}
              style={styles.sectionHeader}
            >
              <View style={styles.sectionHeaderLeft}>
                <Text style={styles.sectionTitle}>Active Chat Sessions</Text>
                <Text style={styles.sectionCount}>({activeSessions.length})</Text>
              </View>
              <Ionicons
                name={activeSessionsExpanded ? 'chevron-up' : 'chevron-down'}
                size={18}
                color={theme.colors.mutedForeground}
              />
            </Pressable>

            {activeSessionsExpanded && (
              <View style={styles.list}>
                {activeSessions.map((session) => (
                  <Pressable
                    key={session.id}
                    style={styles.chatCard}
                    onPress={() => setSelectedSession(session.id)}
                  >
                    <View style={styles.chatRow}>
                      <View style={styles.avatarWrap}>
                        <View
                          style={[
                            styles.avatarCircle,
                            { backgroundColor: session.friendColor || theme.colors.secondary },
                          ]}
                        >
                          <Text style={styles.avatarText}>{session.friendAvatar}</Text>
                        </View>
                      </View>

                      <View style={styles.chatTextWrap}>
                        <View style={styles.nameRow}>
                          <Text style={styles.chatName} numberOfLines={1}>
                            {session.friendName}
                          </Text>
                          <Text style={styles.sessionArrow}>↔</Text>
                          <Text style={styles.sessionKoibitoLabel}>Koibito</Text>
                        </View>
                        <Text style={styles.chatLastMessage} numberOfLines={1}>
                          {session.lastMessage || 'Session active'}
                        </Text>
                      </View>

                      <View style={styles.chatRight}>
                        {!!session.time && <Text style={styles.chatTime}>{session.time}</Text>}
                        <Ionicons name="eye-outline" size={18} color={theme.colors.mutedForeground} />
                      </View>
                    </View>
                  </Pressable>
                ))}
              </View>
            )}
          </View>
        )}

        {filteredKoibitoChats.length === 0 &&
          filteredFriends.length === 0 &&
          renderEmptyState(
            'No chats found',
            'Try searching with a different keyword.'
          )}
      </ScrollView>

      <Pressable style={styles.fab} onPress={() => setIsNewChatModalOpen(true)}>
        <Ionicons name="add" size={26} color="#FFFFFF" />
      </Pressable>

      <Modal
        visible={isNewChatModalOpen}
        transparent
        animationType="fade"
        onRequestClose={handleCloseModal}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>New Chat</Text>
              <Pressable onPress={handleCloseModal} style={styles.closeButton}>
                <Ionicons name="close" size={20} color={theme.colors.mutedForeground} />
              </Pressable>
            </View>

            <View style={styles.modalBody}>
              <View style={styles.searchWrapModal}>
                <Ionicons name="search-outline" size={18} color={theme.colors.mutedForeground} style={styles.searchIcon} />
                <TextInput
                  value={contactSearchQuery}
                  onChangeText={setContactSearchQuery}
                  placeholder="Search contacts..."
                  placeholderTextColor={theme.colors.mutedForeground}
                  style={styles.searchInput}
                />
              </View>

              <ScrollView style={styles.contactList} contentContainerStyle={styles.contactListContent}>
                {filteredModalContacts.length > 0 ? (
                  filteredModalContacts.map((contact) => {
                    const selected = selectedContacts.includes(contact.id);

                    return (
                      <Pressable
                        key={contact.id}
                        onPress={() => handleContactToggle(contact.id)}
                        style={[
                          styles.modalContactRow,
                          selected && styles.modalContactRowSelected,
                        ]}
                      >
                        <View style={styles.memberLeft}>
                          <View
                            style={[
                              styles.memberAvatar,
                              { backgroundColor: contact.color || theme.colors.primary },
                            ]}
                          >
                            <Text style={styles.memberAvatarText}>{contact.avatar}</Text>
                          </View>

                          <View>
                            <Text style={styles.memberName}>{contact.name}</Text>
                            <Text style={styles.memberStatus}>
                              {contact.isKoibito
                                ? 'Koibito'
                                : contact.online
                                ? 'Online'
                                : 'Offline'}
                            </Text>
                          </View>
                        </View>

                        <View style={[styles.checkbox, !selected && styles.checkboxOff]}>
                          {selected && (
                            <Ionicons name="checkmark" size={16} color="#FFFFFF" />
                          )}
                        </View>
                      </Pressable>
                    );
                  })
                ) : (
                  <View style={styles.emptyModalState}>
                    <Text style={styles.emptyStateTitle}>No contacts available</Text>
                    <Text style={styles.emptyStateSubtitle}>
                      Real contacts and koibitos will appear here when connected.
                    </Text>
                  </View>
                )}
              </ScrollView>

              {selectedContacts.length > 0 && (
                <Text style={styles.selectedCountText}>
                  {selectedContacts.length} contact
                  {selectedContacts.length !== 1 ? 's' : ''} selected
                </Text>
              )}

              <TextInput
                value={messageText}
                onChangeText={setMessageText}
                placeholder="Type a message... (optional)"
                placeholderTextColor={theme.colors.mutedForeground}
                style={styles.messageInput}
              />

              <Pressable
                onPress={handleCreateChat}
                disabled={selectedContacts.length === 0}
                style={[
                  styles.primaryButton,
                  selectedContacts.length === 0 && styles.primaryButtonDisabled,
                ]}
              >
                <Text style={styles.primaryButtonText}>
                  {selectedContacts.length === 1
                    ? 'Start Chat'
                    : selectedContacts.length > 1
                    ? `Create Group Chat (${selectedContacts.length})`
                    : 'Select Contacts'}
                </Text>
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>

      <Modal
        visible={!!deleteConfirmModal}
        transparent
        animationType="fade"
        onRequestClose={() => setDeleteConfirmModal(null)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.deleteModalCard}>
            <Text style={styles.modalTitle}>Delete Chat</Text>
            <View style={styles.warningIconWrap}>
              <Ionicons name="trash-outline" size={28} color="#ef4444" />
            </View>
            <Text style={styles.deleteMessage}>
              Are you sure you want to delete the chat with{' '}
              <Text style={{ fontWeight: '800' }}>
                {deleteConfirmModal?.chatName}
              </Text>
              ?
            </Text>
            <Text style={styles.deleteWarning}>⚠️ This action cannot be undone</Text>

            <View style={styles.deleteButtonsRow}>
              <Pressable
                onPress={() => setDeleteConfirmModal(null)}
                style={styles.secondaryButton}
              >
                <Text style={styles.secondaryButtonText}>Cancel</Text>
              </Pressable>
              <Pressable
                onPress={() =>
                  deleteConfirmModal &&
                  handleConfirmDelete(deleteConfirmModal.chatId)
                }
                style={styles.dangerButton}
              >
                <Text style={styles.dangerButtonText}>Delete</Text>
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>

      <Modal
        visible={isMenuOpen}
        transparent
        animationType="fade"
        onRequestClose={() => {
          setIsMenuOpen(false);
          setIsFontSizeOpen(false);
          setIsSessionExpiryOpen(false);
        }}
      >
        <Pressable
          style={styles.menuOverlay}
          onPress={() => {
            setIsMenuOpen(false);
            setIsFontSizeOpen(false);
            setIsSessionExpiryOpen(false);
          }}
        >
          <View style={styles.menuDropdown}>
            <View style={styles.menuItemRow}>
              <View style={styles.menuItemLeft}>
                <Ionicons name="send-outline" size={18} color={theme.colors.primary} />
                <Text style={styles.menuItemText}>Send with Enter</Text>
              </View>
              <Switch value={sendWithEnter} onValueChange={setSendWithEnter} />
            </View>

            <View style={styles.menuItemRow}>
              <View style={styles.menuItemLeft}>
                <Ionicons name="time-outline" size={18} color={theme.colors.primary} />
                <Text style={styles.menuItemText}>Show Timestamps</Text>
              </View>
              <Switch value={showTimestamps} onValueChange={setShowTimestamps} />
            </View>

            <View style={styles.menuItemRow}>
              <View style={styles.menuItemLeft}>
                <Ionicons name="volume-high-outline" size={18} color={theme.colors.primary} />
                <Text style={styles.menuItemText}>Voicenote Autoplay</Text>
              </View>
              <Switch
                value={voicenoteAutoplay}
                onValueChange={setVoicenoteAutoplay}
              />
            </View>

            <View style={styles.menuItemRow}>
              <View style={styles.menuItemLeft}>
                <Ionicons name="download-outline" size={18} color={theme.colors.primary} />
                <Text style={styles.menuItemText}>Media Auto Download</Text>
              </View>
              <Switch
                value={mediaAutoDownload}
                onValueChange={setMediaAutoDownload}
              />
            </View>

            <Pressable
              style={styles.expandMenuRow}
              onPress={() => setIsFontSizeOpen((prev) => !prev)}
            >
              <View style={styles.menuItemLeft}>
                <Ionicons name="text-outline" size={18} color={theme.colors.primary} />
                <Text style={styles.menuItemText}>Chat Font Size</Text>
              </View>
              <Ionicons
                name={isFontSizeOpen ? 'chevron-up' : 'chevron-down'}
                size={18}
                color={theme.colors.primary}
              />
            </Pressable>

            {isFontSizeOpen && (
              <View style={styles.submenuWrap}>
                {(['small', 'medium', 'big'] as const).map((size) => (
                  <Pressable
                    key={size}
                    onPress={() => {
                      setChatFontSize(size);
                      setIsFontSizeOpen(false);
                    }}
                    style={[
                      styles.submenuItem,
                      chatFontSize === size && styles.submenuItemActive,
                    ]}
                  >
                    <Text style={styles.submenuText}>
                      {size === 'small' ? 'Small' : size === 'medium' ? 'Medium' : 'Big'}
                    </Text>
                    {chatFontSize === size && (
                      <Ionicons name="checkmark" size={16} color={theme.colors.primary} />
                    )}
                  </Pressable>
                ))}
              </View>
            )}

            <Pressable
              style={styles.expandMenuRow}
              onPress={() => setIsSessionExpiryOpen((prev) => !prev)}
            >
              <View style={styles.menuItemLeft}>
                <Ionicons name="hourglass-outline" size={18} color={theme.colors.primary} />
                <Text style={styles.menuItemText}>Chat Session Expiry</Text>
              </View>
              <Ionicons
                name={isSessionExpiryOpen ? 'chevron-up' : 'chevron-down'}
                size={18}
                color={theme.colors.primary}
              />
            </Pressable>

            {isSessionExpiryOpen && (
              <View style={styles.submenuWrap}>
                {(['1hr', '3hr', 'never'] as const).map((value) => (
                  <Pressable
                    key={value}
                    onPress={() => {
                      setSessionExpiry(value);
                      setIsSessionExpiryOpen(false);
                    }}
                    style={[
                      styles.submenuItem,
                      sessionExpiry === value && styles.submenuItemActive,
                    ]}
                  >
                    <Text style={styles.submenuText}>
                      {value === '1hr' ? '1 Hour' : value === '3hr' ? '3 Hours' : 'Never'}
                    </Text>
                    {sessionExpiry === value && (
                      <Ionicons name="checkmark" size={16} color={theme.colors.primary} />
                    )}
                  </Pressable>
                ))}
              </View>
            )}
          </View>
        </Pressable>
      </Modal>

      <Modal
        visible={!!selectedSession}
        transparent
        animationType="fade"
        onRequestClose={() => setSelectedSession(null)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.sessionModalCard}>
            {(() => {
              const session = activeSessions.find((s) => s.id === selectedSession);
              if (!session) return null;

              return (
                <>
                  <View style={styles.sessionHeader}>
                    <View style={styles.sessionHeaderLeft}>
                      <View
                        style={[
                          styles.memberAvatar,
                          { backgroundColor: session.friendColor || theme.colors.secondary },
                        ]}
                      >
                        <Text style={styles.memberAvatarText}>
                          {session.friendAvatar}
                        </Text>
                      </View>
                      <View>
                        <Text style={styles.sessionTitle}>{session.friendName}</Text>
                        <View style={styles.sessionSubRow}>
                          <Text style={styles.sessionSubText}>
                            Chatting with {session.koibitoName}
                          </Text>
                          {sessionExpiry !== 'never' &&
                            sessionTimers[session.id] !== undefined && (
                              <Text style={styles.sessionTimerText}>
                                • {formatTimeRemaining(sessionTimers[session.id])}
                              </Text>
                            )}
                        </View>
                      </View>
                    </View>

                    <Pressable
                      onPress={() => setSelectedSession(null)}
                      style={styles.closeButton}
                    >
                      <Ionicons name="close" size={20} color={theme.colors.mutedForeground} />
                    </Pressable>
                  </View>

                  <ScrollView style={styles.sessionMessagesWrap} contentContainerStyle={styles.sessionMessagesContent}>
                    {session.messages.length > 0 ? (
                      session.messages.map((msg, idx) => (
                        <View
                          key={idx}
                          style={[
                            styles.sessionMessageRow,
                            msg.from === 'friend'
                              ? styles.sessionMessageRowLeft
                              : styles.sessionMessageRowRight,
                          ]}
                        >
                          <View style={styles.sessionMessageColumn}>
                            <Text
                              style={[
                                styles.sessionSpeaker,
                                msg.from === 'koibito' && styles.sessionSpeakerKoibito,
                              ]}
                            >
                              {msg.from === 'friend'
                                ? session.friendName
                                : session.koibitoName}
                            </Text>
                            <View
                              style={[
                                styles.sessionBubble,
                                msg.from === 'friend'
                                  ? styles.sessionBubbleFriend
                                  : styles.sessionBubbleKoibito,
                              ]}
                            >
                              <Text
                                style={[
                                  styles.sessionMessageText,
                                  msg.from === 'koibito' &&
                                    styles.sessionMessageTextKoibito,
                                ]}
                              >
                                {msg.text}
                              </Text>
                            </View>
                            <Text style={styles.sessionMessageTime}>{msg.time}</Text>
                          </View>
                        </View>
                      ))
                    ) : (
                      <View style={styles.emptyModalState}>
                        <Text style={styles.emptyStateTitle}>No session messages yet</Text>
                        <Text style={styles.emptyStateSubtitle}>
                          Real approved friend ↔ koibito session messages will appear here later.
                        </Text>
                      </View>
                    )}
                  </ScrollView>
                </>
              );
            })()}
          </View>
        </View>
      </Modal>
    </View>
  );
}

const createStyles = (theme: any) => StyleSheet.create({
  
  screen: {
    flex: 1,
    backgroundColor: theme.colors.backgroundSolid,
  },
  header: {
    paddingTop: 18,
    paddingBottom: 10,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: '800',
    color: theme.colors.foreground,
  },
  menuButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: theme.colors.card,
    alignItems: 'center',
    justifyContent: 'center',
  },
  searchWrap: {
    position: 'relative',
    marginBottom: 14,
  },
  searchWrapModal: {
    position: 'relative',
    marginBottom: 14,
  },
  searchIcon: {
    position: 'absolute',
    left: 14,
    top: 14,
    zIndex: 1,
  },
  searchInput: {
    width: '100%',
    paddingLeft: 40,
    paddingRight: 14,
    paddingVertical: 12,
    borderRadius: 14,
    borderWidth: 1.5,
    borderColor: theme.colors.border,
    backgroundColor: theme.colors.card,
    fontSize: 14,
    color: theme.colors.foreground,
  },
  wrap: {
    paddingBottom: 180,
    gap: 18,
  },
  section: {
    marginBottom: 16,
  },
  sectionHeader: {
    marginBottom: 10,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  sectionHeaderLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: theme.colors.foreground,
  },
  sectionCount: {
    fontSize: 13,
    color: theme.colors.mutedForeground,
  },
  list: {
    gap: 10,
  },
  cardOuter: {
    position: 'relative',
  },
  chatCard: {
    width: '100%',
    backgroundColor: theme.colors.card,
    borderRadius: 20,
    padding: 16,
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  chatRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  avatarWrap: {
    position: 'relative',
  },
  avatarCircle: {
    width: 54,
    height: 54,
    borderRadius: 999,
    justifyContent: 'center',
    alignItems: 'center',
  },
  primaryAvatarRing: {
    borderWidth: 3,
    borderColor: theme.colors.primaryRing,
  },
  avatarText: {
    fontSize: 24,
  },
  onlineDot: {
    position: 'absolute',
    right: 0,
    bottom: 0,
    width: 14,
    height: 14,
    borderRadius: 999,
    backgroundColor: theme.colors.online,
    borderWidth: 2,
    borderColor: theme.colors.card,
  },
  chatTextWrap: {
    flex: 1,
  },
  nameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 4,
    flexWrap: 'wrap',
  },
  chatName: {
    fontSize: 15,
    fontWeight: '700',
    color: theme.colors.foreground,
    maxWidth: 170,
  },
  chatLastMessage: {
    fontSize: 13,
    color: theme.colors.mutedForeground,
  },
  chatRight: {
    alignItems: 'flex-end',
    gap: 4,
  },
  chatTime: {
    fontSize: 11,
    color: theme.colors.mutedForeground,
  },
  unreadBadge: {
    minWidth: 20,
    height: 20,
    borderRadius: 999,
    backgroundColor: theme.colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 6,
  },
  unreadText: {
    color: theme.colors.white || theme.colors.foreground,
    fontSize: 11,
    fontWeight: '700',
  },
  deleteButton: {
    width: 36,
    height: 36,
    borderRadius: 999,
    backgroundColor: theme.colors.danger,
    justifyContent: 'center',
    alignItems: 'center',
  },
  sessionArrow: {
    fontSize: 12,
    color: theme.colors.mutedForeground,
  },
  sessionKoibitoLabel: {
    fontSize: 12,
    color: theme.colors.foreground,
    fontWeight: '700',
  },
  fab: {
    position: 'absolute',
    right: 16,
    bottom: 96,
    width: 58,
    height: 58,
    borderRadius: 999,
    backgroundColor: theme.colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: theme.colors.primary,
    shadowOpacity: 0.35,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
    elevation: 8,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    padding: 16,
  },
  modalCard: {
    backgroundColor: theme.colors.card,
    borderRadius: 28,
    overflow: 'hidden',
    maxHeight: '82%',
  },
  deleteModalCard: {
    backgroundColor: theme.colors.card,
    borderRadius: 28,
    padding: 20,
  },
  modalHeader: {
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.border,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  modalTitle: {
    fontSize: 24,
    fontWeight: '800',
    color: theme.colors.foreground,
  },
  closeButton: {
    width: 36,
    height: 36,
    borderRadius: 12,
    backgroundColor: theme.colors.softBg,
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalBody: {
    padding: 20,
  },
  contactList: {
    maxHeight: 320,
    marginBottom: 16,
  },
  contactListContent: {
    gap: 10,
  },
  modalContactRow: {
    borderWidth: 1,
    borderColor: theme.colors.border,
    borderRadius: 18,
    padding: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  modalContactRowSelected: {
    backgroundColor: theme.colors.card,
    borderColor: theme.colors.primary,
  },
  memberLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    flex: 1,
  },
  memberAvatar: {
    width: 44,
    height: 44,
    borderRadius: 999,
    justifyContent: 'center',
    alignItems: 'center',
  },
  memberAvatarText: {
    fontSize: 20,
  },
  memberName: {
    fontSize: 14,
    fontWeight: '700',
    color: theme.colors.foreground,
  },
  memberStatus: {
    fontSize: 12,
    color: theme.colors.mutedForeground,
    marginTop: 2,
  },
  checkbox: {
    width: 24,
    height: 24,
    borderRadius: 999,
    borderWidth: 1.5,
    borderColor: theme.colors.primary,
    backgroundColor: theme.colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
  },
  checkboxOff: {
    backgroundColor: theme.colors.card,
  },
  selectedCountText: {
    marginBottom: 12,
    fontSize: 13,
    color: theme.colors.mutedForeground,
  },
  messageInput: {
    width: '100%',
    paddingHorizontal: 14,
    paddingVertical: 12,
    borderRadius: 14,
    borderWidth: 1.5,
    borderColor: theme.colors.border,
    backgroundColor: theme.colors.card,
    fontSize: 14,
    color: theme.colors.foreground,
    marginBottom: 16,
  },
  primaryButton: {
    minHeight: 50,
    borderRadius: 16,
    backgroundColor: theme.colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
  },
  primaryButtonDisabled: {
    opacity: 0.5,
  },
  primaryButtonText: {
    color: theme.colors.white || theme.colors.foreground,
    fontWeight: '700',
    fontSize: 15,
  },
  secondaryButton: {
    flex: 1,
    minHeight: 48,
    borderRadius: 16,
    backgroundColor: theme.colors.softBg,
    justifyContent: 'center',
    alignItems: 'center',
  },
  secondaryButtonText: {
    color: theme.colors.secondaryButtonText,
    fontWeight: '700',
  },
  dangerButton: {
    flex: 1,
    minHeight: 48,
    borderRadius: 16,
    backgroundColor: theme.colors.danger,
    justifyContent: 'center',
    alignItems: 'center',
  },
  dangerButtonText: {
    color: theme.colors.white || theme.colors.foreground,
    fontWeight: '700',
  },
  deleteButtonsRow: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 16,
  },
  warningIconWrap: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: theme.colors.dangerSoft,
    justifyContent: 'center',
    alignItems: 'center',
    alignSelf: 'center',
    marginVertical: 14,
  },
  deleteMessage: {
    textAlign: 'center',
    fontSize: 15,
    color: theme.colors.foreground,
    marginBottom: 8,
  },
  deleteWarning: {
    textAlign: 'center',
    fontSize: 13,
    color: theme.colors.danger,
    fontWeight: '700',
  },
  menuOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'flex-start',
    alignItems: 'flex-end',
    paddingTop: 72,
    paddingRight: 16,
  },
  menuDropdown: {
    width: 260,
    backgroundColor: theme.colors.card,
    borderRadius: 22,
    padding: 10,
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  menuItemRow: {
    paddingVertical: 10,
    paddingHorizontal: 8,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  menuItemLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    flex: 1,
  },
  menuItemText: {
    fontSize: 14,
    color: theme.colors.foreground,
    fontWeight: '600',
  },
  expandMenuRow: {
    paddingVertical: 10,
    paddingHorizontal: 8,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  submenuWrap: {
    paddingLeft: 12,
    paddingBottom: 8,
    gap: 6,
  },
  submenuItem: {
    minHeight: 40,
    borderRadius: 12,
    paddingHorizontal: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  submenuItemActive: {
    backgroundColor: theme.colors.softBg,
  },
  submenuText: {
    fontSize: 14,
    color: theme.colors.foreground,
  },
  sessionModalCard: {
    backgroundColor: theme.colors.card,
    borderRadius: 28,
    maxHeight: '82%',
    overflow: 'hidden',
  },
  sessionHeader: {
    padding: 18,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.border,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  sessionHeaderLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    flex: 1,
  },
  sessionTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: theme.colors.foreground,
  },
  sessionSubRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: 2,
    flexWrap: 'wrap',
  },
  sessionSubText: {
    fontSize: 12,
    color: theme.colors.mutedForeground,
  },
  sessionTimerText: {
    fontSize: 12,
    color: theme.colors.foreground,
    fontWeight: '700',
  },
  sessionMessagesWrap: {
    maxHeight: 500,
  },
  sessionMessagesContent: {
    padding: 18,
    gap: 12,
  },
  sessionMessageRow: {
    flexDirection: 'row',
  },
  sessionMessageRowLeft: {
    justifyContent: 'flex-start',
  },
  sessionMessageRowRight: {
    justifyContent: 'flex-end',
  },
  sessionMessageColumn: {
    maxWidth: '78%',
  },
  sessionSpeaker: {
    fontSize: 11,
    color: theme.colors.mutedForeground,
    marginBottom: 4,
    fontWeight: '700',
  },
  sessionSpeakerKoibito: {
    color: theme.colors.foreground,
    textAlign: 'right',
  },
  sessionBubble: {
    borderRadius: 18,
    paddingHorizontal: 14,
    paddingVertical: 10,
  },
  sessionBubbleFriend: {
    backgroundColor: theme.colors.card,
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  sessionBubbleKoibito: {
    backgroundColor: theme.colors.primary,
  },
  sessionMessageText: {
    fontSize: 14,
    color: theme.colors.foreground,
    lineHeight: 20,
  },
  sessionMessageTextKoibito: {
    color: theme.colors.white || theme.colors.foreground,
  },
  sessionMessageTime: {
    fontSize: 10,
    color: theme.colors.mutedForeground,
    marginTop: 4,
    paddingHorizontal: 4,
  },
  emptyStateCard: {
    backgroundColor: theme.colors.card,
    borderRadius: 20,
    padding: 20,
    borderWidth: 1,
    borderColor: theme.colors.border,
    alignItems: 'center',
  },
  emptyStateIconWrap: {
    width: 56,
    height: 56,
    borderRadius: 18,
    backgroundColor: theme.colors.card,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
  },
  emptyStateTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: theme.colors.foreground,
    marginBottom: 6,
    textAlign: 'center',
  },
  emptyStateSubtitle: {
    fontSize: 13,
    color: theme.colors.mutedForeground,
    textAlign: 'center',
    lineHeight: 19,
  },
  emptyModalState: {
    paddingVertical: 24,
    paddingHorizontal: 12,
    alignItems: 'center',
  },
});
