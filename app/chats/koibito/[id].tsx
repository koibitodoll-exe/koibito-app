import { useTheme } from '@/theme/ThemeContext';
import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { LinearGradient } from 'expo-linear-gradient';
import { useLocalSearchParams, useRouter } from 'expo-router';
import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';


type Message = {
  id: string;
  senderId: string;
  senderName: string;
  senderAvatar: string;
  text: string;
  time: string;
  isOwn: boolean;
  isAction?: boolean;
};

type KoibitoDevice = {
  id: string;
  name: string;
  avatar?: string;
  isPrimary?: boolean;
  isConnected?: boolean;
};

type PendingRequest = {
  friendId: string;
  koibitoId: string;
  timestamp: number;
};

type Friend = {
  id: string;
  name: string;
  avatar?: string;
};

type ChatRequestsState = {
  pending: PendingRequest[];
  approved: { friendId: string; koibitoId: string; approvedAt: number; expiresAt: number | null }[];
  denied: { friendId: string; koibitoId: string }[];
};

type BackendStreak = {
  daysLit: number;
  streakCount: number;
  todayCount: number;
  threshold: number;
};

type BackendThreadPayload = {
  koibito?: Partial<KoibitoDevice>;
  messages?: Array<{
    id?: string | number;
    text?: string;
    sender?: 'me' | 'them';
    timestamp?: string | number;
    isAction?: boolean;
  }>;
  streak?: Partial<BackendStreak>;
  pendingRequests?: PendingRequest[];
};

const API_BASE_URL = process.env.EXPO_PUBLIC_API_BASE_URL ?? '';
const DEVICES_KEY = 'koibito_devices';
const CONTACTS_KEY = 'koibito_contacts';
const REQUESTS_KEY = 'chatRequests';
const BLOCKED_USERS_KEY = 'koibito_blocked_users';
const SESSION_EXPIRY_KEY = 'sessionExpiry';

const attachmentItems = [
  { icon: 'camera-outline', label: 'Camera' },
  { icon: 'image-outline', label: 'Pictures' },
  { icon: 'document-outline', label: 'Files' },
  { icon: 'happy-outline', label: 'Emoji' },
  { icon: 'pricetags-outline', label: 'Stickers' },
  { icon: 'location-outline', label: 'Location' },
];

const actionItems = [
  { emoji: '🤭', label: 'Tickle', value: 'tickled' },
  { emoji: '👉', label: 'Poke', value: 'poked' },
  { emoji: '🔨', label: 'Bonk', value: 'bonked' },
  { emoji: '🫳', label: 'Pat Head', value: 'patted on the head' },
  { emoji: '🤗', label: 'Hug', value: 'hugged' },
];

function normalizeTimestamp(value?: string | number) {
  if (typeof value === 'string' && value.trim()) return value;
  if (typeof value === 'number') {
    return new Date(value).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  }
  return new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

function normalizeMessages(raw: BackendThreadPayload['messages'] | unknown): Message[] {
  if (!Array.isArray(raw)) return [];
  return raw.map((msg: any, index) => ({
    id: String(msg?.id ?? `msg-${index}-${Date.now()}`),
    senderId: msg?.sender === 'them' ? 'them' : 'own',
    senderName: msg?.sender === 'them' ? 'Koibito' : 'You',
    senderAvatar: msg?.sender === 'them' ? '💜' : '✨',
    text: typeof msg?.text === 'string' ? msg.text : '',
    time: normalizeTimestamp(msg?.timestamp),
    isOwn: msg?.sender !== 'them',
    isAction: !!msg?.isAction,
  }));
}

function getFlameData(daysLit: number) {
  return Array.from({ length: 7 }, (_, i) => i < daysLit);
}

function calculateWinner(squares: (string | null)[]) {
  const lines = [
    [0, 1, 2],[3, 4, 5],[6, 7, 8],[0, 3, 6],
    [1, 4, 7],[2, 5, 8],[0, 4, 8],[2, 4, 6],
  ] as const;

  for (const line of lines) {
    const [a, b, c] = line;
    if (squares[a] && squares[a] === squares[b] && squares[a] === squares[c]) {
      return { winner: squares[a], line: [...line] };
    }
  }
  return null;
}


export default function ChatKoibitoThreadScreen() {
  const router = useRouter();
  const { id, name, avatar } = useLocalSearchParams<{ id: string; name?: string; avatar?: string }>();
  const inputRef = useRef<TextInput>(null);

  const { theme } = useTheme();
  
  const styles = useMemo(() => createStyles(theme), [theme]);

  function AvatarBubble({ emoji, small = false }: { emoji: string; small?: boolean }) {
  return (
    <LinearGradient
      colors={[theme.colors.secondary , theme.colors.accent]}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={[styles.avatarBubble, small && styles.avatarBubbleSmall]}
    >
      <Text style={[styles.avatarEmoji, small && styles.avatarEmojiSmall]}>{emoji}</Text>
    </LinearGradient>
  );
}

function ActionIconButton({
  name,
  onPress,
  active = false,
}: {
  name: React.ComponentProps<typeof Ionicons>['name'];
  onPress?: () => void;
  active?: boolean;
}) {
  if (active) {
    return (
      <TouchableOpacity onPress={onPress} activeOpacity={0.85}>
        <LinearGradient colors={[theme.colors.primary, theme.colors.accent]} style={styles.headerIconButtonActive}>
          <Ionicons name={name} size={18} color={theme.colors.primaryForeground || '#FFFFFF'} />
        </LinearGradient>
      </TouchableOpacity>
    );
  }

  return (
    <TouchableOpacity onPress={onPress} style={styles.headerIconButton} activeOpacity={0.75}>
      <Ionicons name={name} size={18} color={theme.colors.mutedForeground} />
    </TouchableOpacity>
  );
}

  const chatId = typeof id === 'string' ? id : 'koibito-1';
  const apiBase = API_BASE_URL.replace(/\/$/, '');
  const hasBackend = !!apiBase;

  const [currentDevice, setCurrentDevice] = useState<KoibitoDevice | null>(null);
  const [contactInfo, setContactInfo] = useState({ name: 'Koibito', avatar: '💜' });
  const [pendingRequests, setPendingRequests] = useState<PendingRequest[]>([]);
  const [friendsList, setFriendsList] = useState<Friend[]>([]);

  const [messageText, setMessageText] = useState('');
  const [showAttachments, setShowAttachments] = useState(false);
  const [showActions, setShowActions] = useState(false);
  const [showMenu, setShowMenu] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [chatLogEnabled, setChatLogEnabled] = useState(true);
  const [showClearConfirm, setShowClearConfirm] = useState(false);
  const [showBlockConfirm, setShowBlockConfirm] = useState(false);

  const [showGame, setShowGame] = useState(false);
  const [gameBoard, setGameBoard] = useState<(string | null)[]>(Array(9).fill(null));
  const [isXNext, setIsXNext] = useState(true);
  const [gameWinner, setGameWinner] = useState<string | null>(null);
  const [gameWinningLine, setGameWinningLine] = useState<number[]>([]);

  const [messages, setMessages] = useState<Message[]>([]);
  const [loaded, setLoaded] = useState(false);

  const [daysLit, setDaysLit] = useState(0);
  const [todayMessageCount, setTodayMessageCount] = useState(0);
  const [streakCount, setStreakCount] = useState(0);
  const [threshold, setThreshold] = useState(50);
  const [hideFlameStreak, setHideFlameStreak] = useState(false);

  const messageKey = `chat_messages_${chatId}`;
  const lastMessageKey = `chat_last_message_${chatId}`;
  const hideFlameKey = `hide_flame_streak_${chatId}`;

  useEffect(() => {
    const loadData = async () => {
      try {
        const [storedDevices, storedContacts, storedRequests, storedMessages, storedHideFlame] =
          await Promise.all([
            AsyncStorage.getItem(DEVICES_KEY),
            AsyncStorage.getItem(CONTACTS_KEY),
            AsyncStorage.getItem(REQUESTS_KEY),
            AsyncStorage.getItem(messageKey),
            AsyncStorage.getItem(hideFlameKey),
          ]);

        const parsedDevices = storedDevices ? JSON.parse(storedDevices) : [];
        const parsedContacts = storedContacts ? JSON.parse(storedContacts) : [];
        const parsedRequests: ChatRequestsState = storedRequests
          ? JSON.parse(storedRequests)
          : { pending: [], approved: [], denied: [] };

        const foundDevice = Array.isArray(parsedDevices)
          ? parsedDevices.find((d: KoibitoDevice) => d.id === chatId)
          : null;

        if (foundDevice) {
          setCurrentDevice(foundDevice);
          setContactInfo({
            name: typeof name === 'string' && name.trim() ? decodeURIComponent(name) : foundDevice.name || 'Koibito',
            avatar: typeof avatar === 'string' && avatar.trim() ? decodeURIComponent(avatar) : foundDevice.avatar || '💜',
          });
        } else {
          setContactInfo({
            name: typeof name === 'string' && name.trim() ? decodeURIComponent(name) : 'Koibito',
            avatar: typeof avatar === 'string' && avatar.trim() ? decodeURIComponent(avatar) : '💜',
          });
        }

        setFriendsList(Array.isArray(parsedContacts) ? parsedContacts : []);
        setPendingRequests(
          Array.isArray(parsedRequests.pending)
            ? parsedRequests.pending.filter((r) => r.koibitoId === chatId)
            : []
        );
        setHideFlameStreak(storedHideFlame === 'true');

        let usedBackend = false;

        if (hasBackend) {
          try {
            const response = await fetch(`${apiBase}/chat/koibito/${encodeURIComponent(chatId)}/thread`);
            if (response.ok) {
              const payload: BackendThreadPayload = await response.json();

              if (payload.koibito) {
                setCurrentDevice((prev) => ({
                  id: chatId,
                  name: payload.koibito?.name || prev?.name || contactInfo.name || 'Koibito',
                  avatar: payload.koibito?.avatar || prev?.avatar || contactInfo.avatar || '💜',
                  isPrimary: !!payload.koibito?.isPrimary,
                  isConnected: payload.koibito?.isConnected ?? prev?.isConnected,
                }));
                setContactInfo((prev) => ({
                  name: payload.koibito?.name || prev.name,
                  avatar: payload.koibito?.avatar || prev.avatar,
                }));
              }

              setMessages(normalizeMessages(payload.messages));
              setPendingRequests(Array.isArray(payload.pendingRequests) ? payload.pendingRequests : []);
              setDaysLit(Math.max(0, Math.min(7, payload.streak?.daysLit ?? 0)));
              setStreakCount(payload.streak?.streakCount ?? 0);
              setTodayMessageCount(payload.streak?.todayCount ?? 0);
              setThreshold(payload.streak?.threshold ?? 50);
              usedBackend = true;
            }
          } catch (error) {
            console.log('Failed to fetch backend koibito thread:', error);
          }
        }

        if (!usedBackend) {
          const parsedMessages = storedMessages ? JSON.parse(storedMessages) : [];
          setMessages(Array.isArray(parsedMessages) ? parsedMessages : []);
        }
      } catch (error) {
        console.log('Failed to load koibito thread data:', error);
        setMessages([]);
        setPendingRequests([]);
        setFriendsList([]);
      } finally {
        setLoaded(true);
      }
    };

    loadData();
  }, [chatId, name, avatar, messageKey, hideFlameKey, hasBackend, apiBase]);

  useEffect(() => {
    if (!loaded) return;
    AsyncStorage.setItem(hideFlameKey, String(hideFlameStreak)).catch(() => {});
  }, [hideFlameStreak, loaded, hideFlameKey]);

  useEffect(() => {
    if (!loaded) return;
    AsyncStorage.setItem(messageKey, JSON.stringify(messages)).catch(() => {});
    const lastMessage = messages[messages.length - 1];
    if (lastMessage && !lastMessage.isAction) {
      AsyncStorage.setItem(
        lastMessageKey,
        JSON.stringify({ text: lastMessage.text, timestamp: Date.now() })
      ).catch(() => {});
    }
  }, [messages, loaded, messageKey, lastMessageKey]);

  const handleSendMessage = async () => {
    if (!messageText.trim()) return;
    const text = messageText.trim();

    try {
      if (hasBackend) {
        const response = await fetch(`${apiBase}/chat/koibito/${encodeURIComponent(chatId)}/messages`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ text }),
        });

        if (!response.ok) {
          throw new Error(`Send failed with status ${response.status}`);
        }

        const payload: BackendThreadPayload = await response.json();
        if (payload.messages) setMessages(normalizeMessages(payload.messages));
        if (payload.streak) {
          setDaysLit(Math.max(0, Math.min(7, payload.streak.daysLit ?? 0)));
          setStreakCount(payload.streak.streakCount ?? 0);
          setTodayMessageCount(payload.streak.todayCount ?? 0);
          setThreshold(payload.streak.threshold ?? 50);
        }
      } else {
        const newMessage: Message = {
          id: `msg-${Date.now()}`,
          senderId: 'own',
          senderName: 'You',
          senderAvatar: '✨',
          text,
          time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          isOwn: true,
        };
        setMessages((prev) => [...prev, newMessage]);
        setTodayMessageCount((prev) => prev + 1);
      }

      setMessageText('');
    } catch (error) {
      console.log('Failed to send koibito message:', error);
    }
  };

  const handleAction = (action: string) => {
    const recipientName = contactInfo.name.replace(/[^\w\s]/gi, '').trim() || 'Koibito';
    const actionMessage: Message = {
      id: `action-${Date.now()}`,
      senderId: 'system',
      senderName: 'System',
      senderAvatar: '',
      text: `You ${action} ${recipientName}`,
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      isOwn: false,
      isAction: true,
    };
    setMessages((prev) => [...prev, actionMessage]);
    setShowActions(false);
  };

  const handleApproveChatRequest = async (friendId: string, koibitoId: string) => {
    try {
      if (hasBackend) {
        const response = await fetch(`${apiBase}/chat/sessions/approve`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ friendId, koibitoId }),
        });
        if (!response.ok) {
          throw new Error(`Approve failed with status ${response.status}`);
        }
      }

      const saved = await AsyncStorage.getItem(REQUESTS_KEY);
      const chatRequests: ChatRequestsState = saved
        ? JSON.parse(saved)
        : { pending: [], approved: [], denied: [] };

      const sessionExpiry = (await AsyncStorage.getItem(SESSION_EXPIRY_KEY)) || '1hr';
      const expiryMinutes = sessionExpiry === '1hr' ? 60 : sessionExpiry === '3hr' ? 180 : 0;
      const expiresAt = expiryMinutes > 0 ? Date.now() + expiryMinutes * 60 * 1000 : null;

      const updatedRequests = {
        pending: chatRequests.pending.filter(
          (r) => !(r.friendId === friendId && r.koibitoId === koibitoId)
        ),
        approved: [...chatRequests.approved, { friendId, koibitoId, approvedAt: Date.now(), expiresAt }],
        denied: chatRequests.denied,
      };

      await AsyncStorage.setItem(REQUESTS_KEY, JSON.stringify(updatedRequests));
      setPendingRequests((prev) =>
        prev.filter((r) => !(r.friendId === friendId && r.koibitoId === koibitoId))
      );
    } catch (error) {
      console.log('Failed to approve chat request:', error);
    }
  };

  const handleDenyChatRequest = async (friendId: string, koibitoId: string) => {
    try {
      if (hasBackend) {
        const response = await fetch(`${apiBase}/chat/sessions/deny`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ friendId, koibitoId }),
        });
        if (!response.ok) {
          throw new Error(`Deny failed with status ${response.status}`);
        }
      }

      const saved = await AsyncStorage.getItem(REQUESTS_KEY);
      const chatRequests: ChatRequestsState = saved
        ? JSON.parse(saved)
        : { pending: [], approved: [], denied: [] };

      const updatedRequests = {
        pending: chatRequests.pending.filter(
          (r) => !(r.friendId === friendId && r.koibitoId === koibitoId)
        ),
        approved: chatRequests.approved,
        denied: [...chatRequests.denied, { friendId, koibitoId }],
      };

      await AsyncStorage.setItem(REQUESTS_KEY, JSON.stringify(updatedRequests));
      setPendingRequests((prev) =>
        prev.filter((r) => !(r.friendId === friendId && r.koibitoId === koibitoId))
      );
    } catch (error) {
      console.log('Failed to deny chat request:', error);
    }
  };

  const handleGameSquareClick = (index: number) => {
    if (gameBoard[index] || gameWinner) return;
    const newBoard = [...gameBoard];
    const currentPlayer = isXNext ? 'X' : 'O';
    newBoard[index] = currentPlayer;
    setGameBoard(newBoard);
    setIsXNext(!isXNext);
    const result = calculateWinner(newBoard);
    if (result) {
      setGameWinner(result.winner);
      setGameWinningLine(result.line);
    } else if (newBoard.every((square) => square !== null)) {
      setGameWinningLine([]);
    }
  };

  const resetGame = () => {
    setGameBoard(Array(9).fill(null));
    setIsXNext(true);
    setGameWinner(null);
    setGameWinningLine([]);
  };

  const handleBlockContact = async () => {
    try {
      if (hasBackend) {
        const response = await fetch(`${apiBase}/contacts/block`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            id: chatId,
            name: contactInfo.name,
            avatar: contactInfo.avatar,
            source: 'koibito_chat',
          }),
        });

        if (!response.ok) {
          throw new Error(`Block failed with status ${response.status}`);
        }
      }

      const stored = await AsyncStorage.getItem(BLOCKED_USERS_KEY);
      const blockedUsers = stored ? JSON.parse(stored) : [];
      const newBlockedUser = { id: chatId, name: contactInfo.name, avatar: contactInfo.avatar };

      if (!blockedUsers.find((u: any) => u.id === newBlockedUser.id)) {
        blockedUsers.push(newBlockedUser);
        await AsyncStorage.setItem(BLOCKED_USERS_KEY, JSON.stringify(blockedUsers));
      }

      setShowBlockConfirm(false);
      router.replace('/chats');
    } catch (error) {
      console.log('Failed to block contact:', error);
    }
  };

  const handleClearChat = async () => {
    try {
      if (hasBackend) {
        const response = await fetch(`${apiBase}/chat/koibito/${encodeURIComponent(chatId)}/messages`, {
          method: 'DELETE',
        });

        if (!response.ok) {
          throw new Error(`Clear failed with status ${response.status}`);
        }
      }

      setMessages([]);
      await AsyncStorage.removeItem(messageKey);
      await AsyncStorage.removeItem(lastMessageKey);
      setShowClearConfirm(false);
    } catch (error) {
      console.log('Failed to clear chat:', error);
    }
  };

  const isGameDraw = !gameWinner && gameBoard.every((square) => square !== null);
  const flameArray = getFlameData(daysLit);
  const isKoibitoChat = true;

  const friendNameById = (friendId: string) =>
    friendsList.find((f) => f.id === friendId)?.name || 'Friend';
  const friendAvatarById = (friendId: string) =>
    friendsList.find((f) => f.id === friendId)?.avatar || '👤';

  if (!loaded) {
    return (
      <View style={styles.loadingWrap}>
        <Text style={styles.loadingText}>Loading chat...</Text>
      </View>
    );
  }

  return (
    <View style={styles.screen}>
      <View style={styles.header}>
        <View style={styles.headerInner}>
          <View style={styles.headerLeft}>
            <Pressable onPress={() => router.replace('/chats')} style={styles.iconButton}>
              <Ionicons name="arrow-back" size={20} color={theme.colors.foreground} />
            </Pressable>

            <View style={styles.contactWrap}>
              <View
                style={[
                  styles.contactAvatar,
                  currentDevice?.isPrimary ? styles.contactAvatarPrimary : styles.contactAvatarDefault,
                ]}
              >
                <Text style={styles.contactAvatarText}>{contactInfo.avatar}</Text>
              </View>
              <View>
                <View style={styles.contactNameRow}>
                  <Text style={styles.contactName}>{contactInfo.name}</Text>
                  {currentDevice?.isPrimary && <Ionicons name="star" size={14} color={theme.colors.secondary || '#F5B301'} />}
                </View>
                <Text style={styles.contactStatus}>Online</Text>
              </View>
            </View>
          </View>

          <View style={styles.headerRight}>
            <Pressable style={styles.iconButton}>
              <Ionicons name="call-outline" size={20} color={theme.colors.foreground} />
            </Pressable>
            <Pressable style={styles.iconButton}>
              <Ionicons name="videocam-outline" size={20} color={theme.colors.foreground} />
            </Pressable>
            <Pressable onPress={() => setShowMenu((prev) => !prev)} style={styles.iconButton}>
              <Ionicons name="ellipsis-vertical" size={20} color={theme.colors.foreground} />
            </Pressable>
          </View>
        </View>
      </View>

      {showMenu && (
        <View style={styles.menuWrap}>
          <View style={styles.menuCard}>
            <Pressable onPress={() => { setIsMuted((prev) => !prev); setShowMenu(false); }} style={styles.menuItem}>
              <Ionicons name={isMuted ? 'notifications-off-outline' : 'notifications-outline'} size={18} color={theme.colors.primary} />
              <Text style={styles.menuText}>{isMuted ? 'Unmute Notifications' : 'Mute Notifications'}</Text>
            </Pressable>

            <Pressable onPress={() => { router.push(`/home/contacts/${chatId}` as any); setShowMenu(false); }} style={styles.menuItem}>
              <Ionicons name="person-outline" size={18} color={theme.colors.primary} />
              <Text style={styles.menuText}>View Profile</Text>
            </Pressable>

            <View style={styles.menuItemRow}>
              <View style={styles.menuItemLeft}>
                <Ionicons name="document-text-outline" size={18} color={theme.colors.primary} />
                <Text style={styles.menuText}>Chat Log</Text>
              </View>
              <View style={[styles.toggleTrack, chatLogEnabled && styles.toggleTrackOn]}>
                <View style={[styles.toggleThumb, chatLogEnabled && styles.toggleThumbOn]} />
              </View>
            </View>

            {isKoibitoChat && (
              <TouchableOpacity onPress={() => setHideFlameStreak((prev) => !prev)} style={styles.menuItemRow}>
                <View style={styles.menuItemLeft}>
                  <Ionicons name="flame-outline" size={18} color={theme.colors.primary} />
                  <Text style={styles.menuText}>Hide Flame Streak</Text>
                </View>
                <View style={[styles.toggleTrack, hideFlameStreak && styles.toggleTrackOn]}>
                  <View style={[styles.toggleThumb, hideFlameStreak && styles.toggleThumbOn]} />
                </View>
              </TouchableOpacity>
            )}

            <View style={styles.menuDivider} />

            <Pressable onPress={() => { setShowBlockConfirm(true); setShowMenu(false); }} style={styles.menuItem}>
              <Ionicons name="person-remove-outline" size={18} color={theme.colors.destructive || '#EF4444'} />
              <Text style={styles.menuTextDanger}>Block Contact</Text>
            </Pressable>

            <Pressable onPress={() => { setShowClearConfirm(true); setShowMenu(false); }} style={styles.menuItem}>
              <Ionicons name="trash-outline" size={18} color={theme.colors.destructive || '#EF4444'} />
              <Text style={styles.menuTextDanger}>Clear Chat</Text>
            </Pressable>
          </View>
        </View>
      )}

      {isKoibitoChat && !hideFlameStreak && (
        <View style={styles.streakBar}>
          <View style={styles.streakInner}>
            <View style={styles.flameRow}>
              {flameArray.map((lit, index) => (
                <Ionicons key={index} name="flame" size={22} color={lit ? theme.colors.secondary : theme.colors.mutedForeground} style={lit ? styles.litFlame : undefined} />
              ))}
              {streakCount >= 7 && (
                <View style={styles.heartBadgeWrap}>
                  <Ionicons name="heart" size={40} color="#EC4899" />
                  <Text style={styles.heartBadgeText}>{Math.floor(streakCount / 7)}</Text>
                </View>
              )}
            </View>
            <Text style={styles.streakText}>
              {todayMessageCount >= threshold
                ? `🔥 ${streakCount} day streak!`
                : `Keep chatting with your Koibito to light today’s flame (${todayMessageCount}/${threshold})`}
            </Text>
          </View>
        </View>
      )}

      <ScrollView style={styles.messagesArea} contentContainerStyle={styles.messagesContent}>
        {messages.map((message) =>
          message.isAction ? (
            <View key={message.id} style={styles.actionRow}>
              <View style={styles.actionBubble}>
                <Text style={styles.actionText}>{message.text}</Text>
              </View>
            </View>
          ) : (
            <View key={message.id} style={[styles.messageRow, message.isOwn ? styles.messageRowMe : styles.messageRowThem]}>
              <View style={[styles.messageBubble, message.isOwn ? styles.messageBubbleMe : styles.messageBubbleThem]}>
                <Text style={[styles.messageText, message.isOwn && styles.messageTextMe]}>{message.text}</Text>
                <Text style={[styles.messageTime, message.isOwn && styles.messageTimeMe]}>{message.time}</Text>
              </View>
            </View>
          )
        )}

        {pendingRequests.map((request) => (
          <View key={`request-${request.friendId}-${request.timestamp}`} style={styles.requestCard}>
            <View style={styles.requestHeader}>
              <Text style={styles.requestTitle}>Chat Request</Text>
            </View>
            <View style={styles.requestProfile}>
              <View style={styles.requestAvatar}>
                <Text style={styles.requestAvatarText}>{friendAvatarById(request.friendId)}</Text>
              </View>
              <View style={styles.requestInfo}>
                <Text style={styles.requestName}>{friendNameById(request.friendId)}</Text>
                <Text style={styles.requestSub}>wants to chat with {contactInfo.name}</Text>
              </View>
            </View>
            <View style={styles.requestButtons}>
              <Pressable onPress={() => handleApproveChatRequest(request.friendId, request.koibitoId)} style={styles.requestApprove}>
                <Text style={styles.requestApproveText}>Approve</Text>
              </Pressable>
              <Pressable onPress={() => handleDenyChatRequest(request.friendId, request.koibitoId)} style={styles.requestDeny}>
                <Text style={styles.requestDenyText}>Deny</Text>
              </Pressable>
            </View>
          </View>
        ))}

        {messages.length === 0 && pendingRequests.length === 0 && (
          <View style={styles.emptyState}>
            <Text style={styles.emptyStateTitle}>No messages yet</Text>
            <Text style={styles.emptyStateText}>Your real Koibito conversation will show up here.</Text>
          </View>
        )}

        {showGame && (
          <View style={styles.gameCard}>
            <View style={styles.gameHeader}>
              <Text style={styles.gameTitle}>Tic Tac Toe 🎮</Text>
              <Text style={styles.gameSubtitle}>
                {gameWinner ? `${gameWinner === 'X' ? 'You' : contactInfo.name} won!` : isGameDraw ? "It's a draw!" : `${isXNext ? 'Your' : `${contactInfo.name}'s`} turn`}
              </Text>
            </View>

            <View style={styles.gameBoard}>
              {gameBoard.map((square, index) => (
                <Pressable key={index} onPress={() => handleGameSquareClick(index)} style={[styles.gameSquare, gameWinningLine.includes(index) && styles.gameSquareWinning]}>
                  <Text style={[styles.gameSquareText, square === 'X' ? styles.gameSquareX : styles.gameSquareO]}>{square}</Text>
                </Pressable>
              ))}
            </View>

            {(gameWinner || isGameDraw) && (
              <Pressable onPress={resetGame} style={styles.playAgainButton}>
                <Text style={styles.playAgainButtonText}>Play Again 🎮</Text>
              </Pressable>
            )}
          </View>
        )}
      </ScrollView>

      <View style={styles.inputArea}>
        {showAttachments && (
          <View style={styles.popoverCard}>
            <View style={styles.attachmentGrid}>
              {attachmentItems.map((item) => (
                <Pressable key={item.label} style={styles.attachmentItem}>
                  <View style={styles.attachmentIconWrap}>
                    <Ionicons name={item.icon as any} size={22} color={theme.colors.primary} />
                  </View>
                  <Text style={styles.attachmentLabel}>{item.label}</Text>
                </Pressable>
              ))}

              <Pressable
                onPress={() => {
                  setShowGame((prev) => !prev);
                  setShowAttachments(false);
                  if (!showGame) resetGame();
                }}
                style={styles.attachmentItem}
              >
                <View style={styles.attachmentIconWrapGame}>
                  <Ionicons name="game-controller-outline" size={22} color={theme.colors.primary} />
                </View>
                <Text style={styles.attachmentLabelGame}>{showGame ? 'Close' : 'Play Game'}</Text>
              </Pressable>
            </View>
          </View>
        )}

        {showActions && (
          <View style={styles.popoverCard}>
            <View style={styles.actionsGrid}>
              {actionItems.map((item) => (
                <Pressable key={item.label} onPress={() => handleAction(item.value)} style={styles.actionItem}>
                  <Text style={styles.actionEmoji}>{item.emoji}</Text>
                  <Text style={styles.actionLabel}>{item.label}</Text>
                </Pressable>
              ))}
            </View>
          </View>
        )}

        <View style={styles.inputRow}>
          <ActionIconButton
            name="flash-outline"
            onPress={() => {
              setShowActions((prev) => !prev);
              setShowAttachments(false);
            }}
            active={showActions}
          />

          <TextInput
            ref={inputRef}
            value={messageText}
            onChangeText={setMessageText}
            placeholder="Type a message..."
            placeholderTextColor={theme.colors.mutedForeground}
            style={styles.input}
            returnKeyType="send"
            onSubmitEditing={handleSendMessage}
          />

          <TouchableOpacity
            onPress={() => {
              setShowAttachments((prev) => !prev);
              setShowActions(false);
            }}
            activeOpacity={0.85}
          >
            <LinearGradient
              colors={showAttachments ? [theme.colors.primary, theme.colors.accent] : [theme.colors.card, theme.colors.card]}
              style={[styles.headerIconButton, showAttachments && styles.plusButtonActive]}
            >
              <Ionicons name={showAttachments ? 'close' : 'add'} size={18} color={showAttachments ? (theme.colors.primaryForeground || '#FFFFFF') : theme.colors.mutedForeground} />
            </LinearGradient>
          </TouchableOpacity>

          <TouchableOpacity onPress={handleSendMessage} disabled={!messageText.trim()} activeOpacity={0.85}>
            <LinearGradient
              colors={messageText.trim() ? [theme.colors.primary, theme.colors.accent] : [theme.colors.mutedForeground, theme.colors.mutedForeground]}
              style={styles.sendButton}
            >
              <Ionicons name="send" size={18} color={theme.colors.primaryForeground || '#FFFFFF'} />
            </LinearGradient>
          </TouchableOpacity>
        </View>
      </View>

      <Modal visible={showClearConfirm} transparent animationType="fade" onRequestClose={() => setShowClearConfirm(false)}>
        <View style={styles.confirmOverlay}>
          <View style={styles.confirmCard}>
            <View style={styles.confirmCircle}>
              <Ionicons name="trash-outline" size={30} color={theme.colors.destructive || '#EF4444'} />
            </View>
            <Text style={styles.confirmTitle}>Clear Chat?</Text>
            <Text style={styles.confirmMessage}>
              Are you sure you want to clear all messages in this chat with <Text style={styles.confirmName}>{contactInfo.name}</Text>?
            </Text>
            <View style={styles.warningBox}>
              <Text style={styles.warningText}>⚠️ This action cannot be undone</Text>
            </View>
            <View style={styles.confirmButtons}>
              <TouchableOpacity onPress={() => setShowClearConfirm(false)} style={styles.cancelButton}>
                <Text style={styles.cancelButtonText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity onPress={handleClearChat} style={styles.destructiveButton}>
                <Text style={styles.destructiveButtonText}>Clear Chat</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      <Modal visible={showBlockConfirm} transparent animationType="fade" onRequestClose={() => setShowBlockConfirm(false)}>
        <View style={styles.confirmOverlay}>
          <View style={styles.confirmCard}>
            <View style={styles.confirmCircle}>
              <Ionicons name="person-remove-outline" size={30} color={theme.colors.destructive || '#EF4444'} />
            </View>
            <Text style={styles.confirmTitle}>Block Contact?</Text>
            <Text style={styles.confirmMessage}>
              Are you sure you want to block <Text style={styles.confirmName}>{contactInfo.name}</Text>? You will no longer receive messages from them.
            </Text>
            <View style={styles.warningBox}>
              <Text style={styles.warningText}>⚠️ This action cannot be undone</Text>
            </View>
            <View style={styles.confirmButtons}>
              <TouchableOpacity onPress={() => setShowBlockConfirm(false)} style={styles.cancelButton}>
                <Text style={styles.cancelButtonText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity onPress={handleBlockContact} style={styles.destructiveButton}>
                <Text style={styles.destructiveButtonText}>Block Contact</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const createStyles = (theme: any) => StyleSheet.create({
  screen: { flex: 1, backgroundColor: theme.colors.backgroundSolid || theme.colors.background },
  loadingWrap: { flex: 1, backgroundColor: theme.colors.backgroundSolid || theme.colors.background, alignItems: 'center', justifyContent: 'center' },
  loadingText: { fontSize: 18, fontWeight: '700', color: theme.colors.foreground },

  header: { backgroundColor: theme.colors.card, borderBottomWidth: 1, borderBottomColor: theme.colors.border, paddingHorizontal: 16, paddingTop: 12, paddingBottom: 12 },
  headerInner: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  headerLeft: { flexDirection: 'row', alignItems: 'center', gap: 10, flex: 1 },
  headerRight: { flexDirection: 'row', alignItems: 'center', gap: 2 },
  iconButton: { width: 40, height: 40, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  headerIconButton: { width: 38, height: 38, borderRadius: 14, backgroundColor: theme.colors.card, alignItems: 'center', justifyContent: 'center' },
  headerIconButtonActive: { width: 38, height: 38, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },

  contactWrap: { flexDirection: 'row', alignItems: 'center', gap: 10, flex: 1 },
  contactAvatar: { width: 42, height: 42, borderRadius: 21, alignItems: 'center', justifyContent: 'center' },
  contactAvatarDefault: { backgroundColor: theme.colors.softBg || theme.colors.card },
  contactAvatarPrimary: { backgroundColor: theme.colors.accent, borderWidth: 3, borderColor: theme.colors.primary },
  contactAvatarText: { fontSize: 20 },
  contactNameRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  contactName: { fontSize: 16, fontWeight: '700', color: theme.colors.foreground },
  contactStatus: { fontSize: 12, color: theme.colors.mutedForeground, marginTop: 2 },

  menuWrap: { position: 'absolute', top: 64, right: 16, zIndex: 50 },
  menuCard: { width: 240, backgroundColor: theme.colors.card, borderRadius: 20, borderWidth: 1, borderColor: theme.colors.border, padding: 8, shadowColor: theme.colors.shadowColor, shadowOpacity: theme.colors.shadowOpacity, shadowRadius: theme.colors.shadowRadius, shadowOffset: theme.colors.shadowOffset, elevation: theme.colors.elevation },
  menuItem: { minHeight: 48, borderRadius: 14, paddingHorizontal: 12, flexDirection: 'row', alignItems: 'center', gap: 10 },
  menuItemRow: { minHeight: 48, borderRadius: 14, paddingHorizontal: 12, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  menuItemLeft: { flexDirection: 'row', alignItems: 'center', gap: 10, flex: 1 },
  menuText: { fontSize: 14, fontWeight: '600', color: theme.colors.foreground },
  menuTextDanger: { fontSize: 14, fontWeight: '600', color: theme.colors.destructive },
  toggleTrack: { width: 42, height: 24, borderRadius: 12, backgroundColor: theme.colors.muted, justifyContent: 'center', paddingHorizontal: 2 },
  toggleTrackOn: { backgroundColor: theme.colors.primary },
  toggleThumb: { width: 20, height: 20, borderRadius: 10, backgroundColor: theme.colors.card },
  toggleThumbOn: { alignSelf: 'flex-end' },
  menuDivider: { height: 1, backgroundColor: theme.colors.border, marginVertical: 6 },

  streakBar: { backgroundColor: theme.colors.card, borderBottomWidth: 1, borderBottomColor: theme.colors.border, paddingHorizontal: 16, paddingVertical: 12 },
  streakInner: { alignItems: 'center' },
  flameRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  litFlame: { textShadowColor: theme.colors.secondary, textShadowRadius: 8 },
  heartBadgeWrap: { marginLeft: 10, alignItems: 'center', justifyContent: 'center' },
  heartBadgeText: { position: 'absolute', color: theme.colors.primaryForeground, fontWeight: '800', fontSize: 12 },
  streakText: { marginTop: 8, fontSize: 12, color: theme.colors.mutedForeground, textAlign: 'center', fontWeight: '600' },

  messagesArea: { flex: 1 },
  messagesContent: { paddingHorizontal: 16, paddingTop: 16, paddingBottom: 230, gap: 12 },
  actionRow: { alignItems: 'center' },
  actionBubble: { paddingHorizontal: 14, paddingVertical: 8, borderRadius: 999, backgroundColor: theme.colors.softBg || theme.colors.card, borderWidth: 1, borderColor: theme.colors.border },
  actionText: { fontSize: 12, color: theme.colors.foreground, fontWeight: '600' },

  messageRow: { flexDirection: 'row' },
  messageRowMe: { justifyContent: 'flex-end' },
  messageRowThem: { justifyContent: 'flex-start' },
  messageBubble: { maxWidth: '76%', borderRadius: 20, paddingHorizontal: 14, paddingVertical: 12 },
  messageBubbleMe: { backgroundColor: theme.colors.primary, borderBottomRightRadius: 8 },
  messageBubbleThem: { backgroundColor: theme.colors.card, borderWidth: 1, borderColor: theme.colors.border, borderBottomLeftRadius: 8 },
  messageText: { fontSize: 14, lineHeight: 20, color: theme.colors.foreground },
  messageTextMe: { color: theme.colors.primaryForeground },
  messageTime: { fontSize: 11, color: theme.colors.mutedForeground, marginTop: 6 },
  messageTimeMe: { color: theme.colors.primaryForeground },

  requestCard: { backgroundColor: theme.colors.card, borderRadius: 20, borderWidth: 1, borderColor: theme.colors.border, padding: 16 },
  requestHeader: { marginBottom: 10 },
  requestTitle: { fontSize: 14, fontWeight: '800', color: theme.colors.foreground },
  requestProfile: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  requestAvatar: { width: 48, height: 48, borderRadius: 24, backgroundColor: theme.colors.muted, alignItems: 'center', justifyContent: 'center' },
  requestAvatarText: { fontSize: 22 },
  requestInfo: { flex: 1 },
  requestName: { fontSize: 15, fontWeight: '700', color: theme.colors.foreground },
  requestSub: { fontSize: 12, color: theme.colors.mutedForeground, marginTop: 2 },
  requestButtons: { flexDirection: 'row', gap: 10, marginTop: 14 },
  requestApprove: { flex: 1, minHeight: 42, borderRadius: 14, backgroundColor: theme.colors.primary, alignItems: 'center', justifyContent: 'center' },
  requestApproveText: { color: theme.colors.primaryForeground, fontWeight: '700', fontSize: 14 },
  requestDeny: { flex: 1, minHeight: 42, borderRadius: 14, backgroundColor: theme.colors.card, borderWidth: 1.5, borderColor: theme.colors.border, alignItems: 'center', justifyContent: 'center' },
  requestDenyText: { color: theme.colors.destructive, fontWeight: '700', fontSize: 14 },

  emptyState: { alignItems: 'center', justifyContent: 'center', paddingVertical: 56 },
  emptyStateTitle: { fontSize: 18, fontWeight: '700', color: theme.colors.foreground, marginBottom: 8, textAlign: 'center' },
  emptyStateText: { fontSize: 13, color: theme.colors.mutedForeground, lineHeight: 19, textAlign: 'center' },

  gameCard: { backgroundColor: theme.colors.card, borderRadius: 22, borderWidth: 1, borderColor: theme.colors.border, padding: 16 },
  gameHeader: { marginBottom: 14 },
  gameTitle: { fontSize: 18, fontWeight: '800', color: theme.colors.foreground, textAlign: 'center' },
  gameSubtitle: { marginTop: 4, fontSize: 13, color: theme.colors.mutedForeground, textAlign: 'center' },
  gameBoard: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, justifyContent: 'center' },
  gameSquare: { width: 82, height: 82, borderRadius: 18, borderWidth: 2, borderColor: theme.colors.border, backgroundColor: theme.colors.softBg || theme.colors.card, alignItems: 'center', justifyContent: 'center' },
  gameSquareWinning: { backgroundColor: theme.colors.accent, borderColor: theme.colors.primary },
  gameSquareText: { fontSize: 30, fontWeight: '800' },
  gameSquareX: { color: theme.colors.primary },
  gameSquareO: { color: theme.colors.secondary },
  playAgainButton: { marginTop: 16, minHeight: 46, borderRadius: 16, backgroundColor: theme.colors.primary, alignItems: 'center', justifyContent: 'center' },
  playAgainButtonText: { color: theme.colors.primaryForeground, fontSize: 15, fontWeight: '700' },

  inputArea: { position: 'absolute', left: 0, right: 0, bottom: 86, paddingHorizontal: 16, paddingTop: 10, paddingBottom: 18, backgroundColor: theme.colors.card, borderTopWidth: 1, borderTopColor: theme.colors.border },
  popoverCard: { marginBottom: 10, backgroundColor: theme.colors.popover, borderRadius: 20, borderWidth: 1, borderColor: theme.colors.border, padding: 12 },
  attachmentGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  attachmentItem: { width: '30%', alignItems: 'center', paddingVertical: 8 },
  attachmentIconWrap: { width: 48, height: 48, borderRadius: 16, backgroundColor: theme.colors.softBg || theme.colors.card, alignItems: 'center', justifyContent: 'center', marginBottom: 8 },
  attachmentIconWrapGame: { width: 48, height: 48, borderRadius: 16, backgroundColor: theme.colors.accent, borderWidth: 1.5, borderColor: theme.colors.primary, alignItems: 'center', justifyContent: 'center', marginBottom: 8 },
  attachmentLabel: { fontSize: 12, fontWeight: '600', color: theme.colors.foreground },
  attachmentLabelGame: { fontSize: 12, fontWeight: '700', color: theme.colors.foreground },
  actionsGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  actionItem: { width: '48%', minHeight: 52, borderRadius: 16, backgroundColor: theme.colors.softBg || theme.colors.card, borderWidth: 1, borderColor: theme.colors.border, flexDirection: 'row', alignItems: 'center', gap: 10, paddingHorizontal: 12 },
  actionEmoji: { fontSize: 20 },
  actionLabel: { fontSize: 13, fontWeight: '600', color: theme.colors.foreground },

  inputRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  input: { flex: 1, minHeight: 46, maxHeight: 110, backgroundColor: theme.colors.inputBackground, borderWidth: 2, borderColor: theme.colors.border, borderRadius: 20, paddingHorizontal: 14, paddingVertical: 10, fontSize: 14, color: theme.colors.foreground },
  plusButtonActive: { backgroundColor: 'transparent' },
  sendButton: { width: 42, height: 42, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },

  confirmOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', alignItems: 'center', justifyContent: 'center', padding: 16 },
  confirmCard: { width: '100%', maxWidth: 360, backgroundColor: theme.colors.card, borderRadius: 28, padding: 22 },
  confirmCircle: { width: 64, height: 64, borderRadius: 32, backgroundColor: theme.colors.softBg || theme.colors.card, alignSelf: 'center', alignItems: 'center', justifyContent: 'center', marginBottom: 14 },
  confirmTitle: { fontSize: 20, fontWeight: '800', color: theme.colors.foreground, textAlign: 'center', marginBottom: 8 },
  confirmMessage: { fontSize: 14, color: theme.colors.mutedForeground, lineHeight: 21, textAlign: 'center', marginBottom: 12 },
  confirmName: { fontWeight: '800', color: theme.colors.foreground },
  warningBox: { backgroundColor: theme.colors.softBg || theme.colors.card, borderWidth: 1, borderColor: theme.colors.destructive, borderRadius: 14, padding: 12, marginBottom: 16 },
  warningText: { fontSize: 12, color: theme.colors.destructive, textAlign: 'center', fontWeight: '700' },
  confirmButtons: { flexDirection: 'row', gap: 10 },
  cancelButton: { flex: 1, minHeight: 46, borderRadius: 16, backgroundColor: theme.colors.softBg || theme.colors.card, alignItems: 'center', justifyContent: 'center' },
  cancelButtonText: { color: theme.colors.foreground, fontWeight: '700' },
  destructiveButton: { flex: 1, minHeight: 46, borderRadius: 16, backgroundColor: theme.colors.destructive, alignItems: 'center', justifyContent: 'center' },
  destructiveButtonText: { color: theme.colors.destructiveForeground, fontWeight: '700' },

  avatarBubble: { width: 46, height: 46, borderRadius: 18, alignItems: 'center', justifyContent: 'center', shadowColor: theme.colors.shadowColor, shadowOpacity: 0.24, shadowRadius: 10, shadowOffset: { width: 0, height: 5 }, elevation: 3 },
  avatarBubbleSmall: { width: 34, height: 34, borderRadius: 12 },
  avatarEmoji: { fontSize: 22 },
  avatarEmojiSmall: { fontSize: 17 },
});