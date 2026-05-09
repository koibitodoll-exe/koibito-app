/* patched file based on your upload with figma UI priority */

import { useTheme } from '@/theme/ThemeContext';
import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { LinearGradient } from 'expo-linear-gradient';
import { useLocalSearchParams, useRouter } from 'expo-router';
import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  KeyboardAvoidingView,
  Modal,
  Platform,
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

type GroupMember = {
  id: string;
  name: string;
  avatar: string;
  online: boolean;
};

type GroupData = {
  id: string;
  name: string;
  avatar: string;
  members: GroupMember[];
  creatorId?: string;
  memberCount?: number;
  onlineCount?: number;
};

type Contact = {
  id: string;
  name: string;
  avatar: string;
  status?: string;
  online?: boolean;
};

const GROUPS_KEY = 'koibito_groups';
const CONTACTS_KEY = 'koibito_contacts';

export default function GroupThreadScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const inputRef = useRef<TextInput>(null);

  const { theme } = useTheme();
  
  const styles = useMemo(() => createStyles(theme), [theme]);

  function AvatarBubble({ emoji, small = false }: { emoji: string; small?: boolean }) {
    return (
      <LinearGradient
        colors={small ? [theme.colors.secondary, theme.colors.accent] : [theme.colors.secondaryForeground, theme.colors.secondary]}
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
          <LinearGradient colors={[theme.colors.accent, theme.colors.card || theme.colors.primaryForeground]} style={styles.headerIconButtonActive}>
            <Ionicons name={name} size={18} color={theme.colors.card || theme.colors.card || theme.colors.primaryForeground} />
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


  const [group, setGroup] = useState<GroupData | null>(null);
  const [contacts, setContacts] = useState<Contact[]>([]);
  const [message, setMessage] = useState('');
  const [messages, setMessages] = useState<Message[]>([]);
  const [loaded, setLoaded] = useState(false);

  const [showDropdown, setShowDropdown] = useState(false);
  const [showViewMembers, setShowViewMembers] = useState(false);
  const [showInviteModal, setShowInviteModal] = useState(false);
  const [showRemoveMemberModal, setShowRemoveMemberModal] = useState(false);
  const [showDisbandConfirm, setShowDisbandConfirm] = useState(false);
  const [selectedInvites, setSelectedInvites] = useState<string[]>([]);
  const [isMuted, setIsMuted] = useState(false);
  const [showAttachments, setShowAttachments] = useState(false);
  const [showActions, setShowActions] = useState(false);
  const [mentionedUsers, setMentionedUsers] = useState<string[]>([]);
  const [showMentionDropdown, setShowMentionDropdown] = useState(false);
  const [mentionSearch, setMentionSearch] = useState('');

  const messageStorageKey = `group_messages_${id}`;

  useEffect(() => {
    const loadData = async () => {
      try {
        if (!id) return;

        const [storedGroups, storedContacts, storedMessages] = await Promise.all([
          AsyncStorage.getItem(GROUPS_KEY),
          AsyncStorage.getItem(CONTACTS_KEY),
          AsyncStorage.getItem(messageStorageKey),
        ]);

        const parsedGroups = storedGroups ? JSON.parse(storedGroups) : [];
        const parsedContacts = storedContacts ? JSON.parse(storedContacts) : [];
        const parsedMessages = storedMessages ? JSON.parse(storedMessages) : [];

        const foundGroup = Array.isArray(parsedGroups)
          ? parsedGroups.find((g: any) => g.id === id)
          : null;

        if (foundGroup) {
          setGroup({
            id: foundGroup.id,
            name: foundGroup.name || 'Group Chat',
            avatar: foundGroup.avatar || '👥',
            creatorId: foundGroup.creatorId,
            memberCount: foundGroup.memberCount,
            onlineCount: foundGroup.onlineCount,
            members: Array.isArray(foundGroup.members) ? foundGroup.members : [],
          });
        } else {
          setGroup({
            id,
            name: 'Group Chat',
            avatar: '👥',
            creatorId: undefined,
            memberCount: 0,
            onlineCount: 0,
            members: [],
          });
        }

        setContacts(Array.isArray(parsedContacts) ? parsedContacts : []);
        setMessages(Array.isArray(parsedMessages) ? parsedMessages : []);
      } catch (error) {
        console.log('Failed to load group thread data', error);
        if (id) {
          setGroup({
            id,
            name: 'Group Chat',
            avatar: '👥',
            creatorId: undefined,
            memberCount: 0,
            onlineCount: 0,
            members: [],
          });
        }
        setContacts([]);
        setMessages([]);
      } finally {
        setLoaded(true);
      }
    };

    loadData();
  }, [id, messageStorageKey]);

  useEffect(() => {
    const saveMessages = async () => {
      try {
        if (!id || !loaded) return;
        await AsyncStorage.setItem(messageStorageKey, JSON.stringify(messages));
      } catch (error) {
        console.log('Failed to save group messages', error);
      }
    };

    saveMessages();
  }, [messages, id, loaded, messageStorageKey]);

  const isCreator = group?.creatorId === 'you';

  const availableMembers = useMemo(() => {
    return (
      group?.members.filter(
        (m) =>
          m.name !== 'You' &&
          m.name.toLowerCase().includes(mentionSearch.toLowerCase())
      ) ?? []
    );
  }, [group, mentionSearch]);

  const onlineCount =
    group?.onlineCount ?? group?.members.filter((m) => m.online).length ?? 0;

  const memberCount = group?.memberCount ?? group?.members.length ?? 0;

  const handleMuteToggle = () => {
    setIsMuted((prev) => !prev);
    setShowDropdown(false);
  };

  const toggleInvite = (contactId: string) => {
    setSelectedInvites((prev) =>
      prev.includes(contactId)
        ? prev.filter((x) => x !== contactId)
        : [...prev, contactId]
    );
  };

  const handleInviteToGroup = () => {
    setShowInviteModal(false);
    setSelectedInvites([]);
    setShowDropdown(false);
  };

  const handleExitGroup = async () => {
    try {
      const storedGroups = await AsyncStorage.getItem(GROUPS_KEY);
      if (storedGroups && id) {
        const groups = JSON.parse(storedGroups);
        const updatedGroups = groups.filter((g: any) => g.id !== id);
        await AsyncStorage.setItem(GROUPS_KEY, JSON.stringify(updatedGroups));
      }
    } catch (error) {
      console.log('Exit group failed', error);
    }
    router.replace('/groups');
  };

  const handleDisbandGroup = async () => {
    try {
      const storedGroups = await AsyncStorage.getItem(GROUPS_KEY);
      if (storedGroups && id) {
        const groups = JSON.parse(storedGroups);
        const updatedGroups = groups.filter((g: any) => g.id !== id);
        await AsyncStorage.setItem(GROUPS_KEY, JSON.stringify(updatedGroups));
      }
    } catch (error) {
      console.log('Disband group failed', error);
    }
    setShowDisbandConfirm(false);
    router.replace('/groups');
  };

  const handleSend = () => {
    if (!message.trim()) return;

    const cleanMessage = message.trim();

    const newMessage: Message = {
      id: `msg-${Date.now()}`,
      senderId: 'own',
      senderName: 'You',
      senderAvatar: '✨',
      text: cleanMessage,
      time: new Date().toLocaleTimeString([], {
        hour: '2-digit',
        minute: '2-digit',
      }),
      isOwn: true,
    };

    setMessages((prev) => [...prev, newMessage]);
    setMessage('');
    setShowMentionDropdown(false);
    setMentionSearch('');
  };

  const handleAction = (action: string) => {
    let targetText = 'everyone';

    if (mentionedUsers.length > 0) {
      const formattedMentions = mentionedUsers.map((name) => `@${name}`);
      if (formattedMentions.length === 1) {
        targetText = formattedMentions[0];
      } else if (formattedMentions.length === 2) {
        targetText = `${formattedMentions[0]} and ${formattedMentions[1]}`;
      } else {
        const lastMention = formattedMentions[formattedMentions.length - 1];
        const otherMentions = formattedMentions.slice(0, -1).join(', ');
        targetText = `${otherMentions} and ${lastMention}`;
      }
    }

    const actionMessage: Message = {
      id: `action-${Date.now()}`,
      senderId: 'system',
      senderName: 'System',
      senderAvatar: '',
      text: `You ${action} ${targetText}`,
      time: new Date().toLocaleTimeString([], {
        hour: '2-digit',
        minute: '2-digit',
      }),
      isOwn: false,
      isAction: true,
    };

    setMessages((prev) => [...prev, actionMessage]);
    setShowActions(false);
    setMentionedUsers([]);
    setMessage('');
  };

  const handleMessageChange = (value: string) => {
    setMessage(value);
    const lastAtIndex = value.lastIndexOf('@');

    if (lastAtIndex !== -1) {
      const textAfterAt = value.substring(lastAtIndex + 1);
      const charBeforeAt = lastAtIndex > 0 ? value[lastAtIndex - 1] : ' ';
      if ((charBeforeAt === ' ' || lastAtIndex === 0) && !textAfterAt.includes(' ')) {
        setShowMentionDropdown(true);
        setMentionSearch(textAfterAt.toLowerCase());
        return;
      }
    }

    setShowMentionDropdown(false);
    setMentionSearch('');
  };

  const handleMemberSelect = (memberName: string) => {
    const lastAtIndex = message.lastIndexOf('@');
    const beforeAt = message.substring(0, lastAtIndex);
    const newMessage = `${beforeAt}@${memberName} `;
    setMessage(newMessage);
    setShowMentionDropdown(false);
    setMentionSearch('');
    setMentionedUsers((prev) =>
      prev.includes(memberName) ? prev : [...prev, memberName]
    );
    inputRef.current?.focus();
  };

  const removeMention = (memberName: string) => {
    setMentionedUsers((prev) => prev.filter((name) => name !== memberName));
    const regex = new RegExp(`@${memberName}\\s*`, 'g');
    setMessage((prev) => prev.replace(regex, ''));
  };

  if (!loaded) {
    return (
      <View style={styles.notFoundWrap}>
        <Text style={styles.notFoundTitle}>Loading group...</Text>
      </View>
    );
  }

  if (!group) {
    return (
      <View style={styles.notFoundWrap}>
        <Text style={styles.notFoundTitle}>Group not found</Text>
        <TouchableOpacity onPress={() => router.replace('/groups')}>
          <Text style={styles.notFoundLink}>Back to Groups</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View style={styles.page}>
      <KeyboardAvoidingView
        style={styles.page}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 88 : 0}
      >
        <LinearGradient colors={[theme.colors.backgroundSolid || theme.colors.background, theme.colors.background || theme.colors.backgroundSolid]} style={styles.page}>
          <View style={styles.headerCard}>
            <View style={styles.headerRow}>
              <TouchableOpacity style={styles.headerIconButton} onPress={() => router.back()}>
                <Ionicons name="arrow-back" size={18} color={theme.colors.foreground} />
              </TouchableOpacity>

              <AvatarBubble emoji={group.avatar || '👥'} />

              <View style={styles.headerTextBlock}>
                <Text style={styles.headerTitle} numberOfLines={1}>
                  {group.name}
                </Text>
                <Text style={styles.headerSubtitle} numberOfLines={1}>
                  {memberCount} members, {onlineCount} online
                </Text>
              </View>

              <ActionIconButton name="call-outline" />
              <ActionIconButton name="videocam-outline" />
              <ActionIconButton
                name="ellipsis-vertical"
                onPress={() => setShowDropdown((prev) => !prev)}
                active={showDropdown}
              />
            </View>
          </View>

          <ScrollView
            style={styles.messagesScroll}
            contentContainerStyle={styles.messagesContent}
            keyboardShouldPersistTaps="handled"
          >
            {messages.length === 0 ? (
              <View style={styles.emptyStateWrap}>
                <LinearGradient colors={[theme.colors.softBg || theme.colors.card, theme.colors.softBg || theme.colors.card]} style={styles.emptyStateIconWrap}>
                  <Ionicons name="chatbubbles-outline" size={28} color={theme.colors.primary} />
                </LinearGradient>
                <Text style={styles.emptyStateTitle}>No messages yet</Text>
                <Text style={styles.emptyStateText}>
                  This is where the real group conversation will appear later.
                </Text>
              </View>
            ) : (
              messages.map((msg) => {
                if (msg.isAction) {
                  return (
                    <View key={msg.id} style={styles.actionMessageWrap}>
                      <View style={styles.actionPill}>
                        <Text style={styles.actionText}>{msg.text}</Text>
                      </View>
                    </View>
                  );
                }

                return (
                  <View
                    key={msg.id}
                    style={[
                      styles.messageRow,
                      msg.isOwn ? styles.messageRowOwn : styles.messageRowOther,
                    ]}
                  >
                    {!msg.isOwn && <AvatarBubble emoji={msg.senderAvatar || '👤'} small />}

                    <View style={[styles.messageColumn, msg.isOwn && styles.messageColumnOwn]}>
                      {!msg.isOwn && <Text style={styles.senderName}>{msg.senderName}</Text>}
                      <View style={[styles.bubble, msg.isOwn ? styles.ownBubble : styles.otherBubble]}>
                        {msg.isOwn ? (
                          <LinearGradient
                            colors={[theme.colors.primary, theme.colors.card || theme.colors.primaryForeground]}
                            start={{ x: 0, y: 0 }}
                            end={{ x: 1, y: 0 }}
                            style={styles.ownBubbleGradient}
                          >
                            <Text style={styles.ownMessageText}>{msg.text}</Text>
                          </LinearGradient>
                        ) : (
                          <Text style={styles.otherMessageText}>{msg.text}</Text>
                        )}
                      </View>
                      <Text style={styles.timeText}>{msg.time}</Text>
                    </View>

                    {msg.isOwn && <AvatarBubble emoji={msg.senderAvatar || '✨'} small />}
                  </View>
                );
              })
            )}
          </ScrollView>

          <View style={styles.bottomWrap}>
            {showMentionDropdown && availableMembers.length > 0 && (
              <View style={styles.mentionDropdown}>
                <Text style={styles.dropdownLabel}>Mention a member</Text>
                {availableMembers.map((member) => (
                  <TouchableOpacity
                    key={member.id}
                    style={styles.dropdownItem}
                    onPress={() => handleMemberSelect(member.name)}
                  >
                    <View style={styles.dropdownAvatarWrap}>
                      <AvatarBubble emoji={member.avatar || '👤'} small />
                      {member.online && <View style={styles.onlineDotSmall} />}
                    </View>
                    <View style={styles.dropdownTextWrap}>
                      <Text style={styles.dropdownTitle}>{member.name}</Text>
                      <Text style={styles.dropdownSubtitle}>
                        {member.online ? 'Online' : 'Offline'}
                      </Text>
                    </View>
                  </TouchableOpacity>
                ))}
              </View>
            )}

            {mentionedUsers.length > 0 && (
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.mentionChipRow}
              >
                {mentionedUsers.map((userName) => (
                  <View key={userName} style={styles.mentionChip}>
                    <Text style={styles.mentionChipText}>@{userName}</Text>
                    <TouchableOpacity onPress={() => removeMention(userName)}>
                      <Ionicons name="close" size={14} color={theme.colors.primary} />
                    </TouchableOpacity>
                  </View>
                ))}
              </ScrollView>
            )}

            {showAttachments && (
              <View style={styles.panelCard}>
                <View style={styles.panelGrid}>
                  {[
                    { icon: 'camera-outline', label: 'Camera' },
                    { icon: 'image-outline', label: 'Pictures' },
                    { icon: 'document-outline', label: 'Files' },
                    { icon: 'happy-outline', label: 'Emoji' },
                    { icon: 'pricetags-outline', label: 'Stickers' },
                    { icon: 'mic-outline', label: 'Voice' },
                    { icon: 'location-outline', label: 'Location' },
                  ].map((item) => (
                    <TouchableOpacity key={item.label} style={styles.panelItem}>
                      <LinearGradient colors={[theme.colors.softBg || theme.colors.card, theme.colors.softBg || theme.colors.card]} style={styles.panelIconWrap}>
                        <Ionicons name={item.icon as any} size={22} color={theme.colors.primary} />
                      </LinearGradient>
                      <Text style={styles.panelItemText}>{item.label}</Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </View>
            )}

            {showActions && (
              <View style={styles.panelCard}>
                <View style={styles.actionButtonsRow}>
                  {[
                    { label: 'Poke', icon: 'hand-left-outline', value: 'poked' },
                    { label: 'Pat', icon: 'sparkles-outline', value: 'patted' },
                    { label: 'Tickle', icon: 'flash-outline', value: 'tickled' },
                  ].map((item) => (
                    <TouchableOpacity
                      key={item.label}
                      style={styles.quickActionBtn}
                      onPress={() => handleAction(item.value)}
                    >
                      <LinearGradient colors={[theme.colors.softBg || theme.colors.card, theme.colors.softBg || theme.colors.card]} style={styles.quickActionIcon}>
                        <Ionicons name={item.icon as any} size={18} color={theme.colors.primary} />
                      </LinearGradient>
                      <Text style={styles.quickActionText}>{item.label}</Text>
                    </TouchableOpacity>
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
                style={styles.input}
                placeholder="Type a message..."
                placeholderTextColor={theme.colors.mutedForeground || theme.colors.muted}
                value={message}
                onChangeText={handleMessageChange}
                returnKeyType="send"
                onSubmitEditing={handleSend}
              />

              <TouchableOpacity
                onPress={() => {
                  setShowAttachments((prev) => !prev);
                  setShowActions(false);
                }}
                activeOpacity={0.85}
              >
                <LinearGradient
                  colors={showAttachments ? [theme.colors.primary, theme.colors.card || theme.colors.primaryForeground] : [theme.colors.primary, theme.colors.card || theme.colors.primaryForeground]}
                  style={[styles.headerIconButton, showAttachments && styles.plusButtonActive]}
                >
                  <Ionicons
                    name={showAttachments ? 'close' : 'add'}
                    size={18}
                    color={showAttachments ? theme.colors.card || theme.colors.primaryForeground : theme.colors.mutedForeground}
                  />
                </LinearGradient>
              </TouchableOpacity>

              <TouchableOpacity onPress={handleSend} disabled={!message.trim()} activeOpacity={0.85}>
                <LinearGradient
                  colors={message.trim() ? [theme.colors.primary, theme.colors.card || theme.colors.primaryForeground] : [theme.colors.mutedForeground, theme.colors.mutedForeground]}
                  style={styles.sendButton}
                >
                  <Ionicons name="send" size={18} color={theme.colors.white || theme.colors.primaryForeground} />
                </LinearGradient>
              </TouchableOpacity>
            </View>
          </View>
        </LinearGradient>
      </KeyboardAvoidingView>

      <Modal transparent visible={showDropdown} animationType="fade" onRequestClose={() => setShowDropdown(false)}>
        <Pressable style={styles.modalOverlay} onPress={() => setShowDropdown(false)}>
          <View style={styles.dropdownMenuCard}>
            <TouchableOpacity style={styles.menuItem} onPress={handleMuteToggle}>
              <Ionicons
                name={isMuted ? 'notifications-outline' : 'notifications-off-outline'}
                size={18}
                color={theme.colors.primary}
              />
              <Text style={styles.menuItemText}>{isMuted ? 'Unmute Group' : 'Mute Group'}</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.menuItem}
              onPress={() => {
                setShowDropdown(false);
                setShowViewMembers(true);
              }}
            >
              <Ionicons name="people-outline" size={18} color={theme.colors.primary} />
              <Text style={styles.menuItemText}>View Members</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.menuItem}
              onPress={() => {
                setShowDropdown(false);
                setShowInviteModal(true);
              }}
            >
              <Ionicons name="person-add-outline" size={18} color={theme.colors.primary} />
              <Text style={styles.menuItemText}>Invite to Group</Text>
            </TouchableOpacity>

            {isCreator && (
              <TouchableOpacity
                style={styles.menuItem}
                onPress={() => {
                  setShowDropdown(false);
                  setShowRemoveMemberModal(true);
                }}
              >
                <Ionicons name="person-remove-outline" size={18} color={theme.colors.primary} />
                <Text style={styles.menuItemText}>Remove Member</Text>
              </TouchableOpacity>
            )}

            <View style={styles.menuDivider} />

            <TouchableOpacity style={styles.menuItem} onPress={handleExitGroup}>
              <Ionicons name="log-out-outline" size={18} color={theme.colors.danger} />
              <Text style={styles.menuDangerText}>Exit Group</Text>
            </TouchableOpacity>

            {isCreator && (
              <TouchableOpacity
                style={styles.menuItem}
                onPress={() => {
                  setShowDropdown(false);
                  setShowDisbandConfirm(true);
                }}
              >
                <Ionicons name="trash-outline" size={18} color={theme.colors.danger} />
                <Text style={styles.menuDangerText}>Disband Group</Text>
              </TouchableOpacity>
            )}
          </View>
        </Pressable>
      </Modal>

      <Modal
        transparent
        visible={showViewMembers}
        animationType="fade"
        onRequestClose={() => setShowViewMembers(false)}
      >
        <View style={styles.modalOverlayCenter}>
          <View style={styles.modalCard}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Group Members</Text>
              <TouchableOpacity onPress={() => setShowViewMembers(false)}>
                <Ionicons name="close" size={20} color={theme.colors.mutedForeground || theme.colors.muted} />
              </TouchableOpacity>
            </View>

            <ScrollView showsVerticalScrollIndicator={false}>
              {group.members.length > 0 ? (
                group.members.map((member) => (
                  <View key={member.id} style={styles.memberRow}>
                    <View style={styles.dropdownAvatarWrap}>
                      <AvatarBubble emoji={member.avatar || '👤'} small />
                      {member.online && <View style={styles.onlineDotSmall} />}
                    </View>
                    <View>
                      <Text style={styles.dropdownTitle}>{member.name}</Text>
                      <Text style={styles.dropdownSubtitle}>
                        {member.online ? 'Online' : 'Offline'}
                      </Text>
                    </View>
                  </View>
                ))
              ) : (
                <View style={styles.emptyModalState}>
                  <Text style={styles.emptyStateTitle}>No members yet</Text>
                  <Text style={styles.emptyStateText}>
                    Real group member data will appear here later.
                  </Text>
                </View>
              )}
            </ScrollView>
          </View>
        </View>
      </Modal>

      <Modal
        transparent
        visible={showInviteModal}
        animationType="fade"
        onRequestClose={() => setShowInviteModal(false)}
      >
        <View style={styles.modalOverlayCenter}>
          <View style={styles.modalCard}>
            <View style={styles.modalHeader}>
              <View>
                <Text style={styles.modalTitle}>Invite to Group</Text>
                <Text style={styles.modalSubtitle}>{selectedInvites.length} selected</Text>
              </View>
              <TouchableOpacity
                onPress={() => {
                  setShowInviteModal(false);
                  setSelectedInvites([]);
                }}
              >
                <Ionicons name="close" size={20} color={theme.colors.mutedForeground || theme.colors.muted} />
              </TouchableOpacity>
            </View>

            <ScrollView style={{ maxHeight: 360 }} showsVerticalScrollIndicator={false}>
              {contacts.length > 0 ? (
                contacts.map((contact) => {
                  const selected = selectedInvites.includes(contact.id);
                  return (
                    <TouchableOpacity
                      key={contact.id}
                      style={styles.inviteRow}
                      onPress={() => toggleInvite(contact.id)}
                    >
                      <AvatarBubble emoji={contact.avatar || '👤'} small />
                      <View style={styles.inviteTextBlock}>
                        <Text style={styles.dropdownTitle}>{contact.name}</Text>
                        <Text style={styles.dropdownSubtitle}>
                          {contact.status || (contact.online ? 'Online' : 'Offline')}
                        </Text>
                      </View>
                      <View style={[styles.checkbox, selected && styles.checkboxSelected]}>
                        {selected && <Ionicons name="checkmark" size={14} color={theme.colors.card || theme.colors.card || theme.colors.primaryForeground} />}
                      </View>
                    </TouchableOpacity>
                  );
                })
              ) : (
                <View style={styles.emptyModalState}>
                  <Text style={styles.emptyStateTitle}>No contacts available</Text>
                  <Text style={styles.emptyStateText}>
                    Real contacts will appear here when connected.
                  </Text>
                </View>
              )}
            </ScrollView>

            <TouchableOpacity
              style={[styles.primaryCta, !selectedInvites.length && styles.primaryCtaDisabled]}
              disabled={!selectedInvites.length}
              onPress={handleInviteToGroup}
            >
              <LinearGradient colors={[theme.colors.primary, theme.colors.card || theme.colors.primaryForeground]} style={styles.primaryCtaGradient}>
                <Text style={styles.primaryCtaText}>Invite to Group ({selectedInvites.length})</Text>
              </LinearGradient>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      <Modal
        transparent
        visible={showRemoveMemberModal}
        animationType="fade"
        onRequestClose={() => setShowRemoveMemberModal(false)}
      >
        <View style={styles.modalOverlayCenter}>
          <View style={styles.modalCard}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Remove Member</Text>
              <TouchableOpacity onPress={() => setShowRemoveMemberModal(false)}>
                <Ionicons name="close" size={20} color={theme.colors.mutedForeground || theme.colors.muted} />
              </TouchableOpacity>
            </View>

            <ScrollView showsVerticalScrollIndicator={false}>
              {group.members.filter((m) => m.name !== 'You').length > 0 ? (
                group.members
                  .filter((m) => m.name !== 'You')
                  .map((member) => (
                    <View key={member.id} style={styles.removeRow}>
                      <AvatarBubble emoji={member.avatar || '👤'} small />
                      <View style={styles.inviteTextBlock}>
                        <Text style={styles.dropdownTitle}>{member.name}</Text>
                        <Text style={styles.dropdownSubtitle}>
                          {member.online ? 'Online' : 'Offline'}
                        </Text>
                      </View>
                      <Ionicons name="person-remove-outline" size={18} color={theme.colors.danger} />
                    </View>
                  ))
              ) : (
                <View style={styles.emptyModalState}>
                  <Text style={styles.emptyStateTitle}>No removable members</Text>
                  <Text style={styles.emptyStateText}>
                    Removable member data will appear here later.
                  </Text>
                </View>
              )}
            </ScrollView>
          </View>
        </View>
      </Modal>

      <Modal
        transparent
        visible={showDisbandConfirm}
        animationType="fade"
        onRequestClose={() => setShowDisbandConfirm(false)}
      >
        <View style={styles.modalOverlayCenter}>
          <View style={styles.confirmCard}>
            <View style={styles.confirmIconWrap}>
              <Ionicons name="trash-outline" size={28} color={theme.colors.danger} />
            </View>
            <Text style={styles.confirmTitle}>Disband Group?</Text>
            <Text style={styles.confirmText}>
              This will permanently delete "{group.name}" for all members. This action cannot be undone.
            </Text>
            <View style={styles.confirmButtonsRow}>
              <TouchableOpacity style={styles.secondaryBtn} onPress={() => setShowDisbandConfirm(false)}>
                <Text style={styles.secondaryBtnText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.dangerBtn} onPress={handleDisbandGroup}>
                <Text style={styles.dangerBtnText}>Disband</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const createStyles = (theme: any) => StyleSheet.create({
 
  page: {
    flex: 1,
    backgroundColor: theme.colors.backgroundSolid,
  },
  headerCard: {
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 12,
    backgroundColor: theme.colors.card,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.border,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  headerTextBlock: {
    flex: 1,
    minWidth: 0,
  },
  headerTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: theme.colors.foreground,
  },
  headerSubtitle: {
    marginTop: 2,
    fontSize: 12,
    color: theme.colors.mutedForeground || theme.colors.muted,
  },
  headerIconButton: {
    width: 38,
    height: 38,
    borderRadius: 14,
    backgroundColor: theme.colors.card,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerIconButtonActive: {
    width: 38,
    height: 38,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarBubble: {
    width: 46,
    height: 46,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: theme.colors.shadowColor || theme.colors.primaryColor || theme.colors.primary,
    shadowOpacity: 0.24,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 5 },
    elevation: 3,
  },
  avatarBubbleSmall: {
    width: 34,
    height: 34,
    borderRadius: 12,
  },
  avatarEmoji: {
    fontSize: 22,
  },
  avatarEmojiSmall: {
    fontSize: 17,
  },
  messagesScroll: {
    flex: 1,
  },
  messagesContent: {
    paddingHorizontal: 16,
    paddingTop: 14,
    paddingBottom: 230,
    gap: 14,
  },
  emptyStateWrap: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 24,
    paddingVertical: 48,
  },
  emptyStateIconWrap: {
    width: 72,
    height: 72,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 14,
  },
  emptyStateTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: theme.colors.foreground,
    marginBottom: 8,
    textAlign: 'center',
  },
  emptyStateText: {
    fontSize: 14,
    lineHeight: 21,
    color: theme.colors.mutedForeground || theme.colors.muted,
    textAlign: 'center',
    maxWidth: 260,
  },
  actionMessageWrap: {
    alignItems: 'center',
  },
  actionPill: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 999,
    backgroundColor: theme.colors.softBg || theme.colors.card,
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  actionText: {
    fontSize: 12,
    fontWeight: '700',
    color: theme.colors.foreground,
  },
  messageRow: {
    flexDirection: 'row',
    gap: 8,
    alignItems: 'flex-end',
  },
  messageRowOwn: {
    justifyContent: 'flex-end',
  },
  messageRowOther: {
    justifyContent: 'flex-start',
  },
  messageColumn: {
    maxWidth: '72%',
  },
  messageColumnOwn: {
    alignItems: 'flex-end',
  },
  senderName: {
    fontSize: 12,
    fontWeight: '700',
    color: theme.colors.foreground,
    marginBottom: 4,
    marginLeft: 6,
  },
  bubble: {
    overflow: 'hidden',
    borderRadius: 20,
  },
  ownBubble: {
    borderBottomRightRadius: 8,
  },
  otherBubble: {
    borderBottomLeftRadius: 8,
    backgroundColor: theme.colors.card,
    borderWidth: 1,
    borderColor: theme.colors.border,
    paddingHorizontal: 14,
    paddingVertical: 11,
  },
  ownBubbleGradient: {
    paddingHorizontal: 14,
    paddingVertical: 11,
  },
  ownMessageText: {
    color: theme.colors.card || theme.colors.card || theme.colors.primaryForeground,
    fontSize: 14,
    lineHeight: 20,
  },
  otherMessageText: {
    color: theme.colors.foreground,
    fontSize: 14,
    lineHeight: 20,
  },
  timeText: {
    fontSize: 11,
    color: theme.colors.mutedForeground || theme.colors.muted,
    marginTop: 5,
    marginHorizontal: 6,
  },
  bottomWrap: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 86,
    paddingHorizontal: 16,
    paddingTop: 12,
    paddingBottom: Platform.OS === 'ios' ? 26 : 14,
    backgroundColor: theme.colors.card,
    borderTopWidth: 1,
    borderTopColor: theme.colors.border,
  },
  mentionDropdown: {
    backgroundColor: theme.colors.card,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: theme.colors.border,
    padding: 10,
    marginBottom: 10,
    maxHeight: 240,
  },
  dropdownLabel: {
    fontSize: 12,
    fontWeight: '700',
    color: theme.colors.mutedForeground || theme.colors.muted,
    paddingHorizontal: 6,
    paddingVertical: 6,
  },
  dropdownItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    padding: 8,
    borderRadius: 14,
  },
  dropdownAvatarWrap: {
    position: 'relative',
  },
  onlineDotSmall: {
    position: 'absolute',
    right: -1,
    bottom: -1,
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: theme.colors.success,
    borderWidth: 2,
    borderColor: theme.colors.border,
  },
  dropdownTextWrap: {
    flex: 1,
  },
  dropdownTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: theme.colors.foreground,
  },
  dropdownSubtitle: {
    marginTop: 2,
    fontSize: 12,
    color: theme.colors.mutedForeground || theme.colors.muted,
  },
  mentionChipRow: {
    gap: 8,
    paddingBottom: 10,
  },
  mentionChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 999,
    backgroundColor: theme.colors.softBg || theme.colors.card,
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  mentionChipText: {
    fontSize: 13,
    fontWeight: '700',
    color: theme.colors.foreground,
  },
  panelCard: {
    backgroundColor: theme.colors.card,
    borderRadius: 22,
    borderWidth: 1,
    borderColor: theme.colors.border,
    padding: 12,
    marginBottom: 10,
  },
  panelGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  panelItem: {
    width: '30%',
    alignItems: 'center',
    paddingVertical: 8,
  },
  panelIconWrap: {
    width: 48,
    height: 48,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8,
  },
  panelItemText: {
    fontSize: 12,
    fontWeight: '600',
    color: theme.colors.foreground,
  },
  actionButtonsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 10,
  },
  quickActionBtn: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 8,
  },
  quickActionIcon: {
    width: 42,
    height: 42,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 6,
  },
  quickActionText: {
    fontSize: 12,
    fontWeight: '600',
    color: theme.colors.foreground,
  },
  inputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  input: {
    flex: 1,
    minHeight: 46,
    maxHeight: 110,
    backgroundColor: theme.colors.card,
    borderWidth: 2,
    borderColor: theme.colors.border,
    borderRadius: 20,
    paddingHorizontal: 14,
    paddingVertical: 10,
    fontSize: 14,
    color: theme.colors.foreground,
  },
  plusButtonActive: {
    backgroundColor: 'transparent',
  },
  sendButton: {
    width: 42,
    height: 42,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'flex-start',
    alignItems: 'flex-end',
    paddingTop: 90,
    paddingRight: 16,
  },
  dropdownMenuCard: {
    width: 230,
    backgroundColor: theme.colors.card,
    borderRadius: 22,
    paddingVertical: 8,
    borderWidth: 1,
    borderColor: theme.colors.border,
    shadowColor: theme.colors.shadowColor || theme.colors.primary,
    shadowOpacity: 0.1,
    shadowRadius: 14,
    shadowOffset: { width: 0, height: 8 },
    elevation: 10,
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 16,
    paddingVertical: 14,
  },
  menuItemText: {
    fontSize: 14,
    color: theme.colors.foreground,
    fontWeight: '600',
  },
  menuDangerText: {
    fontSize: 14,
    color: theme.colors.danger,
    fontWeight: '600',
  },
  menuDivider: {
    height: 1,
    backgroundColor: theme.colors.border,
    marginVertical: 6,
  },
  modalOverlayCenter: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 18,
  },
  modalCard: {
    width: '100%',
    maxWidth: 390,
    maxHeight: '82%',
    backgroundColor: theme.colors.card,
    borderRadius: 26,
    padding: 18,
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 14,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: '800',
    color: theme.colors.foreground,
  },
  modalSubtitle: {
    marginTop: 2,
    fontSize: 13,
    color: theme.colors.mutedForeground || theme.colors.muted,
  },
  memberRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 10,
  },
  inviteRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 10,
  },
  inviteTextBlock: {
    flex: 1,
  },
  checkbox: {
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: theme.colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkboxSelected: {
    backgroundColor: theme.colors.foreground,
    borderColor: theme.colors.foreground,
  },
  primaryCta: {
    marginTop: 14,
    borderRadius: 18,
    overflow: 'hidden',
  },
  primaryCtaDisabled: {
    opacity: 0.45,
  },
  primaryCtaGradient: {
    paddingVertical: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  primaryCtaText: {
    color: theme.colors.card || theme.colors.card || theme.colors.primaryForeground,
    fontSize: 15,
    fontWeight: '800',
  },
  removeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 10,
  },
  confirmCard: {
    width: '100%',
    maxWidth: 360,
    backgroundColor: theme.colors.card,
    borderRadius: 28,
    padding: 22,
    alignItems: 'center',
  },
  confirmIconWrap: {
    width: 66,
    height: 66,
    borderRadius: 22,
    backgroundColor: theme.colors.softBg || theme.colors.card,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 14,
  },
  confirmTitle: {
    fontSize: 21,
    fontWeight: '800',
    color: theme.colors.foreground,
    marginBottom: 8,
  },
  confirmText: {
    fontSize: 14,
    lineHeight: 21,
    color: theme.colors.mutedForeground || theme.colors.muted,
    textAlign: 'center',
    marginBottom: 18,
  },
  confirmButtonsRow: {
    flexDirection: 'row',
    gap: 10,
    width: '100%',
  },
  secondaryBtn: {
    flex: 1,
    backgroundColor: theme.colors.softBg || theme.colors.card,
    borderRadius: 16,
    paddingVertical: 14,
    alignItems: 'center',
  },
  secondaryBtnText: {
    color: theme.colors.foreground,
    fontWeight: '700',
    fontSize: 14,
  },
  dangerBtn: {
    flex: 1,
    backgroundColor: theme.colors.danger,
    borderRadius: 16,
    paddingVertical: 14,
    alignItems: 'center',
  },
  dangerBtnText: {
    color: theme.colors.card || theme.colors.card || theme.colors.primaryForeground,
    fontWeight: '700',
    fontSize: 14,
  },
  notFoundWrap: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: theme.colors.backgroundSolid || theme.colors.background,
    paddingHorizontal: 24,
  },
  notFoundTitle: {
    fontSize: 22,
    fontWeight: '800',
    color: theme.colors.foreground,
    marginBottom: 10,
  },
  notFoundLink: {
    color: theme.colors.foreground,
    fontSize: 15,
    fontWeight: '700',
  },
  emptyModalState: {
    paddingVertical: 24,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
