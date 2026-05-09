import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { router, useLocalSearchParams } from 'expo-router';
import React, { useEffect, useMemo, useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';

import { useTheme } from '@/theme/ThemeContext';


type Message = {
  id: number;
  text: string;
  sender: 'me' | 'them';
  timestamp: string;
  isAction?: boolean;
};

export default function ChatThreadScreen() {
  const { id, name, avatar } = useLocalSearchParams<{
    id: string;
    name?: string;
    avatar?: string;
  }>();

  const { theme } = useTheme();
  const styles = useMemo(() => createStyles(theme), [theme]);
  

  const [messageText, setMessageText] = useState('');
  const [messages, setMessages] = useState<Message[]>([]);
  const [loaded, setLoaded] = useState(false);

  const contactName = useMemo(() => {
    return typeof name === 'string' && name.trim() ? name : 'Chat';
  }, [name]);

  const contactAvatar = useMemo(() => {
    return typeof avatar === 'string' && avatar.trim() ? avatar : '💜';
  }, [avatar]);

  const storageKey = `chat_messages_${id}`;
  const lastMessageKey = `chat_last_message_${id}`;

  useEffect(() => {
    const loadMessages = async () => {
      try {
        if (!id) return;

        const saved = await AsyncStorage.getItem(storageKey);

        if (saved) {
          const parsed = JSON.parse(saved);
          setMessages(Array.isArray(parsed) ? parsed : []);
        } else {
          setMessages([]);
        }
      } catch (error) {
        console.log('Failed to load chat messages:', error);
        setMessages([]);
      } finally {
        setLoaded(true);
      }
    };

    loadMessages();
  }, [id, storageKey]);

  useEffect(() => {
    const saveMessages = async () => {
      try {
        if (!id || !loaded) return;

        await AsyncStorage.setItem(storageKey, JSON.stringify(messages));

        const lastMessage = messages[messages.length - 1];
        if (lastMessage && !lastMessage.isAction) {
          await AsyncStorage.setItem(
            lastMessageKey,
            JSON.stringify({
              text: lastMessage.text,
              timestamp: Date.now(),
            })
          );
        }
      } catch (error) {
        console.log('Failed to save chat messages:', error);
      }
    };

    saveMessages();
  }, [messages, id, loaded, storageKey, lastMessageKey]);

  const handleSendMessage = () => {
    if (!messageText.trim()) return;

    const newMessage: Message = {
      id: Date.now(),
      text: messageText.trim(),
      sender: 'me',
      timestamp: new Date().toLocaleTimeString('en-US', {
        hour: '2-digit',
        minute: '2-digit',
      }),
    };

    setMessages((prev) => [...prev, newMessage]);
    setMessageText('');
  };

  const showEmptyState = loaded && messages.length === 0;

  return (
    <KeyboardAvoidingView
      style={styles.screen}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <View style={styles.header}>
        <Pressable onPress={() => router.back()} style={styles.iconButton}>
          <Ionicons name="arrow-back" size={22} color={theme.colors.foreground} />
        </Pressable>

        <View style={styles.headerCenter}>
          <View style={styles.avatarWrap}>
            <Text style={styles.avatarText}>{contactAvatar}</Text>
          </View>

          <View>
            <Text style={styles.contactName}>{contactName}</Text>
            <Text style={styles.contactStatus}>Online</Text>
          </View>
        </View>

        <View style={styles.headerRight}>
          <Pressable style={styles.iconButton}>
            <Ionicons name="call-outline" size={20} color={theme.colors.foreground} />
          </Pressable>
          <Pressable style={styles.iconButton}>
            <Ionicons name="videocam-outline" size={20} color={theme.colors.foreground} />
          </Pressable>
        </View>
      </View>

      <ScrollView
        style={styles.messagesArea}
        contentContainerStyle={[
          styles.messagesContent,
          showEmptyState && styles.messagesContentEmpty,
        ]}
      >
        {showEmptyState ? (
          <View style={styles.emptyStateWrap}>
            <View style={styles.emptyIconWrap}>
              <Ionicons
                name="chatbubble-ellipses-outline"
                size={28}
                color={theme.colors.primary}
              />
            </View>
            <Text style={styles.emptyTitle}>No messages yet</Text>
            <Text style={styles.emptySubtitle}>
              This is where your real chat messages will show up later.
            </Text>
          </View>
        ) : (
          messages.map((message) =>
            message.isAction ? (
              <View key={message.id} style={styles.actionRow}>
                <View style={styles.actionBubble}>
                  <Text style={styles.actionText}>{message.text}</Text>
                </View>
              </View>
            ) : (
              <View
                key={message.id}
                style={[
                  styles.messageRow,
                  message.sender === 'me'
                    ? styles.messageRowMe
                    : styles.messageRowThem,
                ]}
              >
                <View
                  style={[
                    styles.messageBubble,
                    message.sender === 'me'
                      ? styles.messageBubbleMe
                      : styles.messageBubbleThem,
                  ]}
                >
                  <Text
                    style={[
                      styles.messageText,
                      message.sender === 'me' && styles.messageTextMe,
                    ]}
                  >
                    {message.text}
                  </Text>
                  <Text
                    style={[
                      styles.messageTime,
                      message.sender === 'me' && styles.messageTimeMe,
                    ]}
                  >
                    {message.timestamp}
                  </Text>
                </View>
              </View>
            )
          )
        )}
      </ScrollView>

      <View style={styles.inputWrap}>
        <Pressable style={styles.sideButton}>
          <Ionicons name="add" size={22} color={theme.colors.foreground} />
        </Pressable>

        <TextInput
          style={styles.input}
          value={messageText}
          onChangeText={setMessageText}
          placeholder="Type a message..."
          placeholderTextColor={theme.colors.mutedForeground}
          multiline={false}
          returnKeyType="send"
          onSubmitEditing={handleSendMessage}
        />

        <Pressable style={styles.sendButton} onPress={handleSendMessage}>
          <Ionicons name="send" size={18} color={theme.colors.white || theme.colors.primaryForeground} />
        </Pressable>
      </View>
    </KeyboardAvoidingView>
  );
}

const createStyles = (theme: any) => StyleSheet.create({
  
    screen: {
      flex: 1,
      backgroundColor: theme.colors.backgroundSolid || theme.colors.background,
    },

    header: {
      paddingTop: 54,
      paddingHorizontal: 16,
      paddingBottom: 12,
      backgroundColor: theme.colors.card,
      borderBottomWidth: 1,
      borderBottomColor: theme.colors.border,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
    },

    iconButton: {
      width: 40,
      height: 40,
      borderRadius: 14,
      justifyContent: 'center',
      alignItems: 'center',
    },

    headerCenter: {
      flex: 1,
      flexDirection: 'row',
      alignItems: 'center',
      gap: 10,
      marginHorizontal: 10,
    },

    headerRight: {
      flexDirection: 'row',
      alignItems: 'center',
    },

    avatarWrap: {
      width: 42,
      height: 42,
      borderRadius: 999,
      justifyContent: 'center',
      alignItems: 'center',
      backgroundColor: theme.colors.softBg || theme.colors.card,
    },

    avatarText: {
      fontSize: 20,
    },

    contactName: {
      fontSize: 16,
      fontWeight: '700',
      color: theme.colors.foreground,
    },

    contactStatus: {
      fontSize: 12,
      color: theme.colors.mutedForeground,
      marginTop: 2,
    },

    messagesArea: {
      flex: 1,
    },

    messagesContent: {
      paddingHorizontal: 16,
      paddingTop: 18,
      paddingBottom: 230,
    },

    messagesContentEmpty: {
      flexGrow: 1,
      justifyContent: 'center',
    },

    emptyStateWrap: {
      alignItems: 'center',
      justifyContent: 'center',
      paddingHorizontal: 24,
    },

    emptyIconWrap: {
      width: 64,
      height: 64,
      borderRadius: 20,
      justifyContent: 'center',
      alignItems: 'center',
      backgroundColor: theme.colors.softBg || theme.colors.card,
      borderWidth: 1,
      borderColor: theme.colors.border,
      marginBottom: 14,
    },

    emptyTitle: {
      fontSize: 16,
      fontWeight: '700',
      color: theme.colors.foreground,
      marginBottom: 6,
    },

    emptySubtitle: {
      fontSize: 13,
      lineHeight: 19,
      color: theme.colors.mutedForeground,
      textAlign: 'center',
    },

    messageRow: {
      marginBottom: 12,
      flexDirection: 'row',
    },

    messageRowMe: {
      justifyContent: 'flex-end',
    },

    messageRowThem: {
      justifyContent: 'flex-start',
    },

    messageBubble: {
      maxWidth: '78%',
      borderRadius: 20,
      paddingHorizontal: 14,
      paddingVertical: 12,
    },

    messageBubbleMe: {
      backgroundColor: theme.colors.primary,
      borderBottomRightRadius: 8,
    },

    messageBubbleThem: {
      backgroundColor: theme.colors.card,
      borderWidth: 1,
      borderColor: theme.colors.border,
      borderBottomLeftRadius: 8,
    },

    messageText: {
      fontSize: 14,
      lineHeight: 20,
      color: theme.colors.foreground,
    },

    messageTextMe: {
      color: theme.colors.white || theme.colors.primaryForeground,
    },

    messageTime: {
      fontSize: 11,
      color: theme.colors.mutedForeground,
      marginTop: 6,
    },

    messageTimeMe: {
      color: theme.colors.white || theme.colors.primaryForeground,
    },

    actionRow: {
      alignItems: 'center',
      marginBottom: 12,
    },

    actionBubble: {
      paddingHorizontal: 12,
      paddingVertical: 8,
      borderRadius: 999,
      backgroundColor: theme.colors.softBg || theme.colors.card,
      borderWidth: 1,
      borderColor: theme.colors.border,
    },

    actionText: {
      fontSize: 12,
      color: theme.colors.foreground,
      fontWeight: '600',
    },

    inputWrap: {
      position: 'absolute',
      left: 0,
      right: 0,
      bottom: 86,
      paddingHorizontal: 16,
      paddingTop: 10,
      paddingBottom: 18,
      backgroundColor: theme.colors.card,
      borderTopWidth: 1,
      borderTopColor: theme.colors.border,
      flexDirection: 'row',
      alignItems: 'center',
      gap: 10,
    },

    sideButton: {
      width: 42,
      height: 42,
      borderRadius: 14,
      justifyContent: 'center',
      alignItems: 'center',
      backgroundColor: theme.colors.softBg || theme.colors.card,
    },

    input: {
      flex: 1,
      minHeight: 44,
      maxHeight: 44,
      borderRadius: 22,
      backgroundColor: theme.colors.card,
      borderWidth: 1.5,
      borderColor: theme.colors.border,
      paddingHorizontal: 16,
      fontSize: 14,
      color: theme.colors.foreground,
    },

    sendButton: {
      width: 42,
      height: 42,
      borderRadius: 14,
      justifyContent: 'center',
      alignItems: 'center',
      backgroundColor: theme.colors.primary,
    },
  });