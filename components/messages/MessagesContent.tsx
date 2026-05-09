import { useTheme } from '@/theme/ThemeContext';
import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import React, { useEffect, useMemo, useState } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';


type MessageType = 'user' | 'system';
type MessageCategory = 'all' | 'user' | 'system';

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

type Props = {
  messages: MessageItem[];
  setMessages: React.Dispatch<React.SetStateAction<MessageItem[]>>;
};

const MESSAGES_STORAGE_KEY = 'koibito_messages';

export function MessagesContent({ messages, setMessages }: Props) {
  const { theme } = useTheme();
  
  const styles = useMemo(() => createStyles(theme), [theme]);

  const [filter, setFilter] = useState<MessageCategory>('all');
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    const loadMessages = async () => {
      try {
        const stored = await AsyncStorage.getItem(MESSAGES_STORAGE_KEY);
        const parsed = stored ? JSON.parse(stored) : [];
        setMessages(Array.isArray(parsed) ? parsed : []);
      } catch (error) {
        console.log('Failed to load messages:', error);
        setMessages([]);
      } finally {
        setLoaded(true);
      }
    };

    loadMessages();
  }, [setMessages]);

  const persistMessages = async (updated: MessageItem[]) => {
    try {
      await AsyncStorage.setItem(MESSAGES_STORAGE_KEY, JSON.stringify(updated));
    } catch (error) {
      console.log('Failed to save messages:', error);
    }
  };

  const getTimeAgo = (timestamp: string) => {
    const date = new Date(timestamp);
    if (isNaN(date.getTime())) return 'Unknown';

    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMins / 60);
    const diffDays = Math.floor(diffHours / 24);

    if (diffMins < 1) return 'Just now';
    if (diffMins < 60) return `${diffMins}m ago`;
    if (diffHours < 24) return `${diffHours}h ago`;
    if (diffDays < 7) return `${diffDays}d ago`;

    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
    });
  };

  const unreadCount = messages.filter((msg) => !msg.read).length;

  const filteredMessages = useMemo(() => {
    if (filter === 'all') return messages;
    return messages.filter((msg) => msg.type === filter);
  }, [messages, filter]);

  const markAsRead = async (id: string) => {
    const updated = messages.map((msg) =>
      msg.id === id ? { ...msg, read: true } : msg
    );
    setMessages(updated);
    await persistMessages(updated);
  };

  const deleteMessage = async (id: string) => {
    const updated = messages.filter((msg) => msg.id !== id);
    setMessages(updated);
    await persistMessages(updated);
  };

  const markAllAsRead = async () => {
    const updated = messages.map((msg) => ({ ...msg, read: true }));
    setMessages(updated);
    await persistMessages(updated);
  };

  return (
    <ScrollView contentContainerStyle={styles.wrap} showsVerticalScrollIndicator={false}
      keyboardShouldPersistTaps="handled">
      <View style={styles.topInfoRow}>
        <Text style={styles.subHeader}>
          {!loaded
            ? 'Loading...'
            : unreadCount > 0
            ? `${unreadCount} unread`
            : 'All caught up!'}
        </Text>

        {loaded && unreadCount > 0 && (
          <Pressable onPress={markAllAsRead} style={styles.markAllButton}>
            <Ionicons name="checkmark" size={16} color={theme.colors.primary} />
            <Text style={styles.markAllText}>Mark all read</Text>
          </Pressable>
        )}
      </View>

      <View style={styles.filterRow}>
        <Pressable
          onPress={() => setFilter('all')}
          style={[styles.filterChip, filter === 'all' && styles.filterChipActive]}
        >
          <Text style={[styles.filterText, filter === 'all' && styles.filterTextActive]}>
            All ({messages.length})
          </Text>
        </Pressable>

        <Pressable
          onPress={() => setFilter('user')}
          style={[styles.filterChip, filter === 'user' && styles.filterChipActive]}
        >
          <Ionicons
            name="heart-outline"
            size={14}
            color={filter === 'user' ? theme.colors.white || theme.colors.primaryForeground : theme.colors.primary}
          />
          <Text style={[styles.filterText, filter === 'user' && styles.filterTextActive]}>
            Koibito ({messages.filter((m) => m.type === 'user').length})
          </Text>
        </Pressable>

        <Pressable
          onPress={() => setFilter('system')}
          style={[styles.filterChip, filter === 'system' && styles.filterChipActive]}
        >
          <Ionicons
            name="notifications-outline"
            size={14}
            color={filter === 'system' ? theme.colors.white || theme.colors.primaryForeground : theme.colors.primary}
          />
          <Text style={[styles.filterText, filter === 'system' && styles.filterTextActive]}>
            System ({messages.filter((m) => m.type === 'system').length})
          </Text>
        </Pressable>
      </View>

      {filteredMessages.length === 0 ? (
        <View style={styles.emptyWrap}>
          <View style={styles.emptyIconWrap}>
            <Ionicons name="mail-outline" size={36} color={theme.colors.primary} />
          </View>
          <Text style={styles.emptyTitle}>No messages yet</Text>
          <Text style={styles.emptyDesc}>
            {filter === 'all'
              ? 'Your system messages and notifications will appear here.'
              : `No ${filter} notifications yet`}
          </Text>
        </View>
      ) : (
        <View style={styles.list}>
          {filteredMessages.map((message) => (
            <Pressable
              key={message.id}
              onPress={() => markAsRead(message.id)}
              style={[styles.card, !message.read && styles.cardUnread]}
            >
              <View style={styles.cardRow}>
                <View
                  style={[
                    styles.iconAvatarWrap,
                    message.type === 'system'
                      ? styles.systemWrap
                      : styles.userWrap,
                  ]}
                >
                  {message.type === 'system' ? (
                    <Text style={styles.emojiIcon}>{message.icon || '🔔'}</Text>
                  ) : (
                    <Text style={styles.emojiIcon}>
                      {message.fromKoibito?.avatar || '💜'}
                    </Text>
                  )}
                </View>

                <View style={styles.cardTextWrap}>
                  <View style={styles.titleRow}>
                    <Text style={[styles.title, !message.read && styles.titleUnread]}>
                      {message.title}
                    </Text>

                    <View style={styles.titleRight}>
                      <Text style={styles.time}>{getTimeAgo(message.timestamp)}</Text>
                      {!message.read && <View style={styles.unreadDot} />}
                    </View>
                  </View>

                  {message.fromKoibito && (
                    <Text style={styles.fromText}>
                      from {message.fromKoibito.name}
                    </Text>
                  )}

                  <Text style={styles.content}>{message.content}</Text>

                  <View style={styles.actionsRow}>
                    {!message.read && (
                      <Pressable
                        onPress={(e) => {
                          e.stopPropagation();
                          markAsRead(message.id);
                        }}
                        style={styles.secondaryButton}
                      >
                        <Ionicons name="checkmark" size={14} color={theme.colors.primary} />
                        <Text style={styles.secondaryButtonText}>Mark read</Text>
                      </Pressable>
                    )}

                    <Pressable
                      onPress={(e) => {
                        e.stopPropagation();
                        deleteMessage(message.id);
                      }}
                      style={styles.deleteButton}
                    >
                      <Ionicons name="trash-outline" size={14} color={theme.colors.danger} />
                      <Text style={styles.deleteButtonText}>Delete</Text>
                    </Pressable>
                  </View>
                </View>
              </View>
            </Pressable>
          ))}
        </View>
      )}
    </ScrollView>
  );
}

const createStyles = (theme: any) => StyleSheet.create({
  wrap: {
    paddingBottom: 190,
  },
  topInfoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 14,
    gap: 10,
  },
  subHeader: {
    fontSize: 14,
    color: theme.colors.muted,
  },
  markAllButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: theme.colors.softBg || theme.colors.card,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 14,
  },
  markAllText: {
    fontSize: 13,
    fontWeight: '700',
    color: theme.colors.primary,
  },
  filterRow: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 16,
    flexWrap: 'wrap',
  },
  filterChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: theme.colors.card,
    borderWidth: 1,
    borderColor: theme.colors.border,
    borderRadius: 14,
    paddingHorizontal: 12,
    paddingVertical: 9,
  },
  filterChipActive: {
    backgroundColor: theme.colors.primary,
    borderColor: theme.colors.primary,
  },
  filterText: {
    fontSize: 13,
    fontWeight: '700',
    color: theme.colors.mutedForeground || theme.colors.muted,
  },
  filterTextActive: {
    color: theme.colors.white || theme.colors.primaryForeground,
  },
  emptyWrap: {
    alignItems: 'center',
    paddingVertical: 48,
  },
  emptyIconWrap: {
    width: 80,
    height: 80,
    borderRadius: 24,
    backgroundColor: theme.colors.softBg || theme.colors.cardBg || theme.colors.card,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 14,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: theme.colors.foreground,
    marginBottom: 6,
  },
  emptyDesc: {
    fontSize: 13,
    color: theme.colors.muted,
    textAlign: 'center',
  },
  list: {
    gap: 12,
  },
  card: {
    backgroundColor: theme.colors.card,
    borderRadius: 22,
    padding: 16,
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  cardUnread: {
    borderColor: theme.colors.primary,
    shadowColor: theme.colors.primary,
    shadowOpacity: 0.05,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 2 },
    elevation: 2,
  },
  cardRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
  },
  iconAvatarWrap: {
    width: 48,
    height: 48,
    borderRadius: 999,
    justifyContent: 'center',
    alignItems: 'center',
  },
  systemWrap: {
    backgroundColor: theme.colors.softBg || theme.colors.card,
  },
  userWrap: {
    backgroundColor: theme.colors.softBg || theme.colors.cardBg || theme.colors.card,
    borderWidth: 3,
    borderColor: theme.colors.border,
  },
  emojiIcon: {
    fontSize: 24,
  },
  cardTextWrap: {
    flex: 1,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: 10,
    marginBottom: 4,
  },
  title: {
    flex: 1,
    fontSize: 15,
    fontWeight: '700',
    color: theme.colors.foreground,
  },
  titleUnread: {
    color: theme.colors.foreground,
  },
  titleRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  time: {
    fontSize: 11,
    color: theme.colors.muted,
  },
  unreadDot: {
    width: 8,
    height: 8,
    borderRadius: 999,
    backgroundColor: theme.colors.primary,
  },
  fromText: {
    fontSize: 12,
    color: theme.colors.muted,
    fontWeight: '600',
    marginBottom: 4,
  },
  content: {
    fontSize: 13,
    lineHeight: 18,
    color: theme.colors.foreground,
    marginBottom: 10,
  },
  actionsRow: {
    flexDirection: 'row',
    gap: 8,
    flexWrap: 'wrap',
  },
  secondaryButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: theme.colors.card,
    borderWidth: 1,
    borderColor: theme.colors.border,
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  secondaryButtonText: {
    fontSize: 12,
    fontWeight: '700',
    color: theme.colors.primary,
  },
  deleteButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: theme.colors.card,
    borderWidth: 1,
    borderColor: theme.colors.danger,
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  deleteButtonText: {
    fontSize: 12,
    fontWeight: '700',
    color: theme.colors.danger,
  },
});
