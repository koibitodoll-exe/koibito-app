import { useTheme } from '@/theme/ThemeContext';
import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { router } from 'expo-router';
import React, { useEffect, useMemo, useState } from 'react';

import {
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';

type Group = {
  id: string;
  name: string;
  avatar?: string;
  members?: number;
  lastMessage?: string;
  time?: string;
  unread?: number;
  color?: string;
  creatorId?: string;
  memberIds?: string[];
};

type Contact = {
  id: string;
  name: string;
  avatar?: string;
  status?: string;
  online?: boolean;
  color?: string;
};

const GROUPS_KEY = 'koibito_groups';
const CONTACTS_KEY = 'koibito_contacts';

const SETTINGS_KEYS = {
  sendWithEnter: 'groups_sendWithEnter',
  showTimestamps: 'groups_showTimestamps',
  voicenoteAutoplay: 'groups_voicenoteAutoplay',
  mediaAutoDownload: 'groups_mediaAutoDownload',
  chatFontSize: 'groups_chatFontSize',
  chatMode: 'groups_chatMode',
  activeSpeakerMode: 'groups_activeSpeakerMode',
  mentionRequired: 'groups_mentionRequired',
  replyFrequency: 'groups_replyFrequency',
  timerLimit: 'groups_timerLimit',
};

const groupAvatars = ['🎉', '💼', '📚', '🎮', '❤️', '🌟', '🎨', '⚡', '🌺', '🌸'];

const safeParseBoolean = (value: string | null, fallback: boolean) => {
  if (value === null) return fallback;

  try {
    return Boolean(JSON.parse(value));
  } catch {
    return fallback;
  }
};

export function GroupsContent() {
  const { theme } = useTheme();
  const styles = useMemo(() => createStyles(theme), [theme]);

  const colors = theme.colors || {};
  const groupColors = [
    (colors as any).buttonPrimary || colors.primary || '#8B5CF6',
    colors.secondary || '#EC4899',
    colors.accent || '#6366F1',
    colors.primary || '#8B5CF6',
    (colors as any).lavender || colors.secondary || '#C4B5FD',
  ];

  const [searchQuery, setSearchQuery] = useState('');
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [groupName, setGroupName] = useState('');
  const [modalStep, setModalStep] = useState<'name' | 'members'>('name');
  const [selectedMembers, setSelectedMembers] = useState<string[]>([]);

  const [groups, setGroups] = useState<Group[]>([]);
  const [contacts, setContacts] = useState<Contact[]>([]);

  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isChatSettingExpanded, setIsChatSettingExpanded] = useState(false);
  const [isGroupSettingExpanded, setIsGroupSettingExpanded] = useState(false);
  const [isFontSizeOpen, setIsFontSizeOpen] = useState(false);
  const [isChatModeOpen, setIsChatModeOpen] = useState(false);
  const [isActiveSpeakerModeOpen, setIsActiveSpeakerModeOpen] = useState(false);
  const [isReplyFrequencyOpen, setIsReplyFrequencyOpen] = useState(false);
  const [isTimerLimitOpen, setIsTimerLimitOpen] = useState(false);

  const [sendWithEnter, setSendWithEnter] = useState(true);
  const [showTimestamps, setShowTimestamps] = useState(true);
  const [voicenoteAutoplay, setVoicenoteAutoplay] = useState(false);
  const [mediaAutoDownload, setMediaAutoDownload] = useState(true);
  const [chatFontSize, setChatFontSize] = useState<'small' | 'medium' | 'big'>('medium');

  const [chatMode, setChatMode] = useState<'text' | 'voice' | 'dynamic'>('dynamic');
  const [activeSpeakerMode, setActiveSpeakerMode] = useState<'everyone' | 'turn-based'>('everyone');
  const [mentionRequired, setMentionRequired] = useState(false);
  const [replyFrequency, setReplyFrequency] = useState<'low' | 'normal' | 'high'>('normal');
  const [timerLimit, setTimerLimit] = useState<'15' | '30' | '60'>('30');

  useEffect(() => {
    const loadData = async () => {
      try {
        const [
          storedGroups,
          storedContacts,
          savedSendWithEnter,
          savedShowTimestamps,
          savedVoicenoteAutoplay,
          savedMediaAutoDownload,
          savedChatFontSize,
          savedChatMode,
          savedActiveSpeakerMode,
          savedMentionRequired,
          savedReplyFrequency,
          savedTimerLimit,
        ] = await Promise.all([
          AsyncStorage.getItem(GROUPS_KEY),
          AsyncStorage.getItem(CONTACTS_KEY),
          AsyncStorage.getItem(SETTINGS_KEYS.sendWithEnter),
          AsyncStorage.getItem(SETTINGS_KEYS.showTimestamps),
          AsyncStorage.getItem(SETTINGS_KEYS.voicenoteAutoplay),
          AsyncStorage.getItem(SETTINGS_KEYS.mediaAutoDownload),
          AsyncStorage.getItem(SETTINGS_KEYS.chatFontSize),
          AsyncStorage.getItem(SETTINGS_KEYS.chatMode),
          AsyncStorage.getItem(SETTINGS_KEYS.activeSpeakerMode),
          AsyncStorage.getItem(SETTINGS_KEYS.mentionRequired),
          AsyncStorage.getItem(SETTINGS_KEYS.replyFrequency),
          AsyncStorage.getItem(SETTINGS_KEYS.timerLimit),
        ]);

        const parsedGroups = storedGroups ? JSON.parse(storedGroups) : [];
        const parsedContacts = storedContacts ? JSON.parse(storedContacts) : [];

        setGroups(Array.isArray(parsedGroups) ? parsedGroups : []);
        setContacts(Array.isArray(parsedContacts) ? parsedContacts : []);

        setSendWithEnter(safeParseBoolean(savedSendWithEnter, true));
        setShowTimestamps(safeParseBoolean(savedShowTimestamps, true));
        setVoicenoteAutoplay(safeParseBoolean(savedVoicenoteAutoplay, false));
        setMediaAutoDownload(safeParseBoolean(savedMediaAutoDownload, true));
        setMentionRequired(safeParseBoolean(savedMentionRequired, false));

        if (savedChatFontSize === 'small' || savedChatFontSize === 'medium' || savedChatFontSize === 'big') {
          setChatFontSize(savedChatFontSize);
        }

        if (savedChatMode === 'text' || savedChatMode === 'voice' || savedChatMode === 'dynamic') {
          setChatMode(savedChatMode);
        }

        if (savedActiveSpeakerMode === 'everyone' || savedActiveSpeakerMode === 'turn-based') {
          setActiveSpeakerMode(savedActiveSpeakerMode);
        }

        if (savedReplyFrequency === 'low' || savedReplyFrequency === 'normal' || savedReplyFrequency === 'high') {
          setReplyFrequency(savedReplyFrequency);
        }

        if (savedTimerLimit === '15' || savedTimerLimit === '30' || savedTimerLimit === '60') {
          setTimerLimit(savedTimerLimit);
        }
      } catch (error) {
        console.log('Failed to load groups data:', error);
        setGroups([]);
        setContacts([]);
      }
    };

    loadData();
  }, []);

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
    AsyncStorage.setItem(SETTINGS_KEYS.chatMode, chatMode).catch(() => {});
  }, [chatMode]);

  useEffect(() => {
    AsyncStorage.setItem(SETTINGS_KEYS.activeSpeakerMode, activeSpeakerMode).catch(() => {});
  }, [activeSpeakerMode]);

  useEffect(() => {
    AsyncStorage.setItem(SETTINGS_KEYS.mentionRequired, JSON.stringify(mentionRequired)).catch(() => {});
  }, [mentionRequired]);

  useEffect(() => {
    AsyncStorage.setItem(SETTINGS_KEYS.replyFrequency, replyFrequency).catch(() => {});
  }, [replyFrequency]);

  useEffect(() => {
    AsyncStorage.setItem(SETTINGS_KEYS.timerLimit, timerLimit).catch(() => {});
  }, [timerLimit]);

  const closeMenu = () => {
    setIsMenuOpen(false);
    setIsChatSettingExpanded(false);
    setIsFontSizeOpen(false);
    setIsGroupSettingExpanded(false);
    setIsChatModeOpen(false);
    setIsActiveSpeakerModeOpen(false);
    setIsReplyFrequencyOpen(false);
    setIsTimerLimitOpen(false);
  };

  const toggleMember = (contactId: string) => {
    setSelectedMembers((prev) =>
      prev.includes(contactId) ? prev.filter((id) => id !== contactId) : [...prev, contactId]
    );
  };

  const handleCreateGroup = async () => {
    if (!groupName.trim()) return;

    const newGroup: Group = {
      id: `group-${Date.now()}`,
      name: groupName.trim(),
      avatar: groupAvatars[Math.floor(Math.random() * groupAvatars.length)],
      members: selectedMembers.length + 1,
      lastMessage: 'Group created',
      time: 'Just now',
      unread: 0,
      color: groupColors[Math.floor(Math.random() * groupColors.length)],
      creatorId: 'you',
      memberIds: selectedMembers,
    };

    const updatedGroups = [newGroup, ...groups];
    setGroups(updatedGroups);

    try {
      await AsyncStorage.setItem(GROUPS_KEY, JSON.stringify(updatedGroups));
    } catch (error) {
      console.log('Failed to save new group:', error);
    }

    setShowCreateModal(false);
    setGroupName('');
    setSelectedMembers([]);
    setModalStep('name');
  };

  const handleCloseModal = () => {
    setShowCreateModal(false);
    setGroupName('');
    setSelectedMembers([]);
    setModalStep('name');
  };

  const filteredGroups = useMemo(() => {
    const keyword = searchQuery.toLowerCase().trim();
    return groups.filter((group) => (group.name || '').toLowerCase().includes(keyword));
  }, [groups, searchQuery]);

  const renderCheck = (enabled: boolean) => (
    <View style={[styles.checkCircle, enabled ? styles.checkCircleOn : styles.checkCircleOff]}>
      {enabled && <Ionicons name="checkmark" size={12} color={theme.colors.white || '#FFFFFF'} />}
    </View>
  );

  const renderOptionRow = (
    icon: React.ComponentProps<typeof Ionicons>['name'],
    label: string,
    onPress: () => void,
    trailing?: React.ReactNode
  ) => (
    <Pressable style={({ pressed }) => [styles.menuItem, pressed && styles.menuItemPressed]} onPress={onPress}>
      <View style={styles.menuItemLeft}>
        <Ionicons name={icon} size={16} color={theme.colors.primary} />
        <Text style={styles.menuItemText}>{label}</Text>
      </View>
      {trailing}
    </Pressable>
  );

  return (
    <View style={styles.screen}>
      <View style={styles.header}>
        <View style={styles.headerInner}>
          <View style={styles.headerTop}>
            <Text style={styles.headerTitle}>Groups</Text>

            <Pressable
              onPress={() => setIsMenuOpen((prev) => !prev)}
              style={({ pressed }) => [styles.menuButton, pressed && styles.menuButtonPressed]}
            >
              <Ionicons name="ellipsis-vertical" size={20} color={theme.colors.primary} />
            </Pressable>
          </View>

          <View style={styles.searchWrap}>
            <Ionicons
              name="search-outline"
              size={16}
              color={theme.colors.iconMuted || theme.colors.mutedForeground || '#8A8294'}
              style={styles.searchIcon}
            />

            <TextInput
              value={searchQuery}
              onChangeText={setSearchQuery}
              placeholder="Search groups..."
              placeholderTextColor={theme.colors.mutedForeground || '#9A90A8'}
              style={styles.searchInput}
            />
          </View>
        </View>
      </View>

      {isMenuOpen && (
        <>
          <Pressable style={styles.menuBackdrop} onPress={closeMenu} />

          <View style={styles.menuDropdown}>
            <View style={styles.menuSection}>
              <Pressable
                style={({ pressed }) => [styles.menuMainItem, pressed && styles.menuItemPressed]}
                onPress={() => setIsChatSettingExpanded((prev) => !prev)}
              >
                <View style={styles.menuItemLeft}>
                  <Ionicons name="chatbox-ellipses-outline" size={18} color={theme.colors.primary} />
                  <Text style={styles.menuMainText}>Chat Setting</Text>
                </View>

                <Ionicons
                  name={isChatSettingExpanded ? 'chevron-up' : 'chevron-down'}
                  size={18}
                  color={theme.colors.primary}
                />
              </Pressable>

              {isChatSettingExpanded && (
                <View style={styles.submenuWrap}>
                  {renderOptionRow('send-outline', 'Send with Enter', () => setSendWithEnter((prev) => !prev), renderCheck(sendWithEnter))}
                  {renderOptionRow('time-outline', 'Show Timestamps', () => setShowTimestamps((prev) => !prev), renderCheck(showTimestamps))}
                  {renderOptionRow('volume-high-outline', 'Voicenote Autoplay', () => setVoicenoteAutoplay((prev) => !prev), renderCheck(voicenoteAutoplay))}
                  {renderOptionRow('download-outline', 'Media Auto Download', () => setMediaAutoDownload((prev) => !prev), renderCheck(mediaAutoDownload))}

                  <Pressable
                    style={({ pressed }) => [styles.menuItem, pressed && styles.menuItemPressed]}
                    onPress={() => setIsFontSizeOpen((prev) => !prev)}
                  >
                    <View style={styles.menuItemLeft}>
                      <Ionicons name="text-outline" size={16} color={theme.colors.primary} />
                      <Text style={styles.menuItemText}>Chat Font Size</Text>
                    </View>

                    <Ionicons
                      name={isFontSizeOpen ? 'chevron-up' : 'chevron-down'}
                      size={16}
                      color={theme.colors.primary}
                    />
                  </Pressable>

                  {isFontSizeOpen && (
                    <View style={styles.nestedWrap}>
                      {(['small', 'medium', 'big'] as const).map((size) => (
                        <Pressable
                          key={size}
                          style={({ pressed }) => [
                            styles.nestedItem,
                            chatFontSize === size && styles.nestedItemActive,
                            pressed && styles.menuItemPressed,
                          ]}
                          onPress={() => {
                            setChatFontSize(size);
                            setIsFontSizeOpen(false);
                          }}
                        >
                          <Text
                            style={[
                              styles.nestedText,
                              size === 'medium' && styles.nestedTextMedium,
                              size === 'big' && styles.nestedTextBig,
                            ]}
                          >
                            {size === 'small' ? 'Small' : size === 'medium' ? 'Medium' : 'Big'}
                          </Text>

                          {chatFontSize === size && (
                            <Ionicons name="checkmark" size={14} color={theme.colors.primary} />
                          )}
                        </Pressable>
                      ))}
                    </View>
                  )}
                </View>
              )}
            </View>

            <View style={styles.menuSection}>
              <Pressable
                style={({ pressed }) => [styles.menuMainItem, pressed && styles.menuItemPressed]}
                onPress={() => setIsGroupSettingExpanded((prev) => !prev)}
              >
                <View style={styles.menuItemLeft}>
                  <Ionicons name="settings-outline" size={18} color={theme.colors.primary} />
                  <Text style={styles.menuMainText}>Group Setting</Text>
                </View>

                <Ionicons
                  name={isGroupSettingExpanded ? 'chevron-up' : 'chevron-down'}
                  size={18}
                  color={theme.colors.primary}
                />
              </Pressable>

              {isGroupSettingExpanded && (
                <View style={styles.submenuWrap}>
                  <Text style={styles.helperText}>
                    This setting defines how Koibito interacts in group chat, affects Koibito only.
                  </Text>

                  <Pressable
                    style={({ pressed }) => [styles.menuItem, pressed && styles.menuItemPressed]}
                    onPress={() => setIsChatModeOpen((prev) => !prev)}
                  >
                    <View style={styles.menuItemLeft}>
                      <Ionicons name="chatbubble-outline" size={16} color={theme.colors.primary} />
                      <Text style={styles.menuItemText}>Chat Mode</Text>
                    </View>

                    <Ionicons
                      name={isChatModeOpen ? 'chevron-up' : 'chevron-down'}
                      size={16}
                      color={theme.colors.primary}
                    />
                  </Pressable>

                  {isChatModeOpen && (
                    <View style={styles.nestedWrap}>
                      {(['text', 'voice', 'dynamic'] as const).map((mode) => (
                        <Pressable
                          key={mode}
                          style={({ pressed }) => [
                            styles.nestedItem,
                            chatMode === mode && styles.nestedItemActive,
                            pressed && styles.menuItemPressed,
                          ]}
                          onPress={() => {
                            setChatMode(mode);
                            setIsChatModeOpen(false);
                          }}
                        >
                          <Text style={styles.nestedText}>
                            {mode === 'text' ? 'Text Only' : mode === 'voice' ? 'Voice Only' : 'Dynamic (Both)'}
                          </Text>

                          {chatMode === mode && <Ionicons name="checkmark" size={14} color={theme.colors.primary} />}
                        </Pressable>
                      ))}
                    </View>
                  )}

                  <Pressable
                    style={({ pressed }) => [styles.menuItem, pressed && styles.menuItemPressed]}
                    onPress={() => setIsActiveSpeakerModeOpen((prev) => !prev)}
                  >
                    <View style={styles.menuItemLeft}>
                      <Ionicons name="mic-outline" size={16} color={theme.colors.primary} />
                      <Text style={styles.menuItemText}>Active Speaker Mode</Text>
                    </View>

                    <Ionicons
                      name={isActiveSpeakerModeOpen ? 'chevron-up' : 'chevron-down'}
                      size={16}
                      color={theme.colors.primary}
                    />
                  </Pressable>

                  {isActiveSpeakerModeOpen && (
                    <View style={styles.nestedWrap}>
                      {(['everyone', 'turn-based'] as const).map((mode) => (
                        <Pressable
                          key={mode}
                          style={({ pressed }) => [
                            styles.nestedItem,
                            activeSpeakerMode === mode && styles.nestedItemActive,
                            pressed && styles.menuItemPressed,
                          ]}
                          onPress={() => {
                            setActiveSpeakerMode(mode);
                            setIsActiveSpeakerModeOpen(false);
                          }}
                        >
                          <Text style={styles.nestedText}>
                            {mode === 'everyone' ? 'Everyone' : 'Turn-Based'}
                          </Text>

                          {activeSpeakerMode === mode && (
                            <Ionicons name="checkmark" size={14} color={theme.colors.primary} />
                          )}
                        </Pressable>
                      ))}
                    </View>
                  )}

                  {renderOptionRow('person-outline', 'Mention Required', () => setMentionRequired((prev) => !prev), renderCheck(mentionRequired))}

                  <Pressable
                    style={({ pressed }) => [styles.menuItem, pressed && styles.menuItemPressed]}
                    onPress={() => setIsReplyFrequencyOpen((prev) => !prev)}
                  >
                    <View style={styles.menuItemLeft}>
                      <Ionicons name="stats-chart-outline" size={16} color={theme.colors.primary} />
                      <Text style={styles.menuItemText}>Reply Frequency</Text>
                    </View>

                    <Ionicons
                      name={isReplyFrequencyOpen ? 'chevron-up' : 'chevron-down'}
                      size={16}
                      color={theme.colors.primary}
                    />
                  </Pressable>

                  {isReplyFrequencyOpen && (
                    <View style={styles.nestedWrap}>
                      {(['low', 'normal', 'high'] as const).map((value) => (
                        <Pressable
                          key={value}
                          style={({ pressed }) => [
                            styles.nestedItem,
                            replyFrequency === value && styles.nestedItemActive,
                            pressed && styles.menuItemPressed,
                          ]}
                          onPress={() => {
                            setReplyFrequency(value);
                            setIsReplyFrequencyOpen(false);
                          }}
                        >
                          <Text style={styles.nestedText}>
                            {value === 'low' ? 'Low' : value === 'normal' ? 'Normal' : 'High'}
                          </Text>

                          {replyFrequency === value && (
                            <Ionicons name="checkmark" size={14} color={theme.colors.primary} />
                          )}
                        </Pressable>
                      ))}
                    </View>
                  )}

                  <Pressable
                    style={({ pressed }) => [styles.menuItem, pressed && styles.menuItemPressed]}
                    onPress={() => setIsTimerLimitOpen((prev) => !prev)}
                  >
                    <View style={styles.menuItemLeft}>
                      <Ionicons name="timer-outline" size={16} color={theme.colors.primary} />
                      <Text style={styles.menuItemText}>Timer Limit</Text>
                    </View>

                    <Ionicons
                      name={isTimerLimitOpen ? 'chevron-up' : 'chevron-down'}
                      size={16}
                      color={theme.colors.primary}
                    />
                  </Pressable>

                  {isTimerLimitOpen && (
                    <View style={styles.nestedWrap}>
                      {(['15', '30', '60'] as const).map((value) => (
                        <Pressable
                          key={value}
                          style={({ pressed }) => [
                            styles.nestedItem,
                            timerLimit === value && styles.nestedItemActive,
                            pressed && styles.menuItemPressed,
                          ]}
                          onPress={() => {
                            setTimerLimit(value);
                            setIsTimerLimitOpen(false);
                          }}
                        >
                          <Text style={styles.nestedText}>{value} seconds</Text>

                          {timerLimit === value && (
                            <Ionicons name="checkmark" size={14} color={theme.colors.primary} />
                          )}
                        </Pressable>
                      ))}
                    </View>
                  )}
                </View>
              )}
            </View>
          </View>
        </>
      )}

      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.countRow}>
          <Ionicons name="people-outline" size={14} color={theme.colors.primary} />
          <Text style={styles.countText}>
            {filteredGroups.length} {filteredGroups.length === 1 ? 'group' : 'groups'}
          </Text>
        </View>

        <View style={styles.list}>
          {filteredGroups.map((group) => (
            <Pressable
              key={group.id}
              onPress={() => router.push(`/groups/${group.id}` as any)}
              style={({ pressed }) => [styles.groupCard, pressed && styles.groupCardPressed]}
            >
              <View style={styles.groupRow}>
                <View style={[styles.groupAvatar, { backgroundColor: group.color || (theme.colors as any).buttonPrimary || (theme.colors as any).primary }]}>
                  <Text style={styles.groupAvatarText}>{group.avatar || '👥'}</Text>
                </View>

                <View style={styles.groupInfo}>
                  <View style={styles.groupTopRow}>
                    <Text style={styles.groupName} numberOfLines={1}>
                      {group.name}
                    </Text>

                    <Text style={styles.groupTime}>{group.time || ''}</Text>
                  </View>

                  <View style={styles.groupBottomRow}>
                    <Ionicons
                      name="people-outline"
                      size={12}
                      color={theme.colors.iconMuted || theme.colors.mutedForeground || '#8A8294'}
                    />
                    <Text style={styles.groupMetaText}>{group.members || 0} members</Text>
                    <Text style={styles.groupMetaDot}>•</Text>
                    <Text style={styles.groupMessage} numberOfLines={1}>
                      {group.lastMessage || 'No messages yet'}
                    </Text>
                  </View>
                </View>

                {group.unread && group.unread > 0 ? (
                  <View style={styles.unreadBadge}>
                    <Text style={styles.unreadText}>{group.unread}</Text>
                  </View>
                ) : (
                  <Ionicons
                    name="chevron-forward"
                    size={18}
                    color={theme.colors.iconMuted || theme.colors.mutedForeground || '#8A8294'}
                  />
                )}
              </View>
            </Pressable>
          ))}
        </View>

        {filteredGroups.length === 0 && (
          <View style={styles.emptyWrap}>
            <View style={styles.emptyIconCircle}>
              <Ionicons name="people-outline" size={34} color={theme.colors.primary} />
            </View>

            <Text style={styles.emptyTitle}>No groups found</Text>

            <Text style={styles.emptySubtitle}>
              {groups.length === 0
                ? 'Your real groups will appear here once they exist.'
                : 'Try searching with a different keyword.'}
            </Text>
          </View>
        )}
      </ScrollView>

      <Pressable
        style={({ pressed }) => [styles.fab, pressed && styles.fabPressed]}
        onPress={() => {
          closeMenu();
          setShowCreateModal(true);
        }}
      >
        <Ionicons name="add" size={26} color={theme.colors.white || '#FFFFFF'} />
      </Pressable>

      <Modal visible={showCreateModal} transparent animationType="fade" onRequestClose={handleCloseModal}>
        <Pressable style={styles.modalOverlay} onPress={handleCloseModal}>
          <Pressable style={styles.modalCard} onPress={(event) => event.stopPropagation()}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Create Group</Text>

              <Pressable style={styles.closeButton} onPress={handleCloseModal}>
                <Ionicons
                  name="close"
                  size={20}
                  color={theme.colors.mutedForeground || theme.colors.muted || '#8A8294'}
                />
              </Pressable>
            </View>

            {modalStep === 'name' ? (
              <View>
                <Text style={styles.modalLabel}>Group Name</Text>

                <TextInput
                  value={groupName}
                  onChangeText={setGroupName}
                  placeholder="Enter group name..."
                  placeholderTextColor={theme.colors.mutedForeground || '#9A90A8'}
                  style={styles.modalInput}
                  autoFocus
                />
              </View>
            ) : (
              <View>
                <View style={styles.membersHeader}>
                  <View>
                    <Text style={styles.membersTitle}>Add Members</Text>
                    <Text style={styles.membersSub}>{selectedMembers.length} selected</Text>
                  </View>

                  <Pressable onPress={() => setModalStep('name')}>
                    <Text style={styles.backText}>Back</Text>
                  </Pressable>
                </View>

                <ScrollView
                  style={styles.membersList}
                  contentContainerStyle={styles.membersListContent}
                  nestedScrollEnabled
                  showsVerticalScrollIndicator={false}
                >
                  {contacts.length > 0 ? (
                    contacts.map((contact) => {
                      const selected = selectedMembers.includes(contact.id);

                      return (
                        <Pressable
                          key={contact.id}
                          onPress={() => toggleMember(contact.id)}
                          style={({ pressed }) => [styles.memberRow, pressed && styles.memberRowPressed]}
                        >
                          <View style={styles.memberLeft}>
                            <View
                              style={[
                                styles.memberAvatar,
                                { backgroundColor: contact.color || (theme.colors as any).buttonPrimary || (theme.colors as any).primary },
                              ]}
                            >
                              <Text style={styles.memberAvatarText}>{contact.avatar || '👤'}</Text>
                            </View>

                            <View style={styles.memberInfo}>
                              <Text style={styles.memberName} numberOfLines={1}>
                                {contact.name}
                              </Text>

                              <Text style={styles.memberStatus} numberOfLines={1}>
                                {contact.status || (contact.online ? 'Online' : 'Offline')}
                              </Text>
                            </View>
                          </View>

                          <View style={[styles.checkbox, selected ? styles.checkboxOn : styles.checkboxOff]}>
                            {selected && (
                              <Ionicons name="checkmark" size={14} color={theme.colors.white || '#FFFFFF'} />
                            )}
                          </View>
                        </Pressable>
                      );
                    })
                  ) : (
                    <View style={styles.emptyMembersWrap}>
                      <Text style={styles.emptyTitle}>No contacts available</Text>
                      <Text style={styles.emptySubtitle}>Real contacts will appear here when connected.</Text>
                    </View>
                  )}
                </ScrollView>
              </View>
            )}

            <Pressable
              disabled={modalStep === 'name' && !groupName.trim()}
              style={({ pressed }) => [
                styles.primaryButton,
                pressed && !(modalStep === 'name' && !groupName.trim()) && styles.primaryButtonPressed,
                modalStep === 'name' && !groupName.trim() && styles.primaryButtonDisabled,
              ]}
              onPress={() => {
                if (modalStep === 'name') {
                  setModalStep('members');
                } else {
                  handleCreateGroup();
                }
              }}
            >
              <Text style={styles.primaryButtonText}>
                {modalStep === 'name'
                  ? 'Continue'
                  : `Create Group (${selectedMembers.length + 1} members)`}
              </Text>
            </Pressable>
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
      zIndex: 20,
    },

    headerInner: {
      width: '100%',
      maxWidth: 672,
      alignSelf: 'center',
    },

    headerTop: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      marginBottom: 12,
    },

    headerTitle: {
      fontSize: 26,
      fontWeight: '800',
      color: foreground,
    },

    menuButton: {
      width: 42,
      height: 42,
      borderRadius: 999,
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: `${primary}14`,
    },

    menuButtonPressed: {
      opacity: 0.75,
      transform: [{ scale: 0.98 }],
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

    menuBackdrop: {
      ...StyleSheet.absoluteFillObject,
      zIndex: 30,
      backgroundColor: 'transparent',
    },

    menuDropdown: {
      position: 'absolute',
      top: 76,
      right: 16,
      width: 270,
      maxHeight: '78%',
      backgroundColor: card,
      borderRadius: 22,
      borderWidth: 1,
      borderColor: border,
      padding: 8,
      zIndex: 50,
      shadowColor: primary,
      shadowOpacity: 0.25,
      shadowRadius: 18,
      shadowOffset: { width: 0, height: 10 },
      elevation: 12,
    },

    menuSection: {
      paddingVertical: 2,
    },

    menuMainItem: {
      minHeight: 42,
      borderRadius: 16,
      paddingHorizontal: 12,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      gap: 10,
    },

    menuItem: {
      minHeight: 38,
      borderRadius: 14,
      paddingHorizontal: 10,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      gap: 10,
    },

    menuItemPressed: {
      backgroundColor: colors.softBg || `${primary}10`,
    },

    menuItemLeft: {
      flex: 1,
      flexDirection: 'row',
      alignItems: 'center',
      gap: 10,
    },

    menuMainText: {
      flex: 1,
      fontSize: 14,
      color: foreground,
      fontWeight: '700',
    },

    menuItemText: {
      flex: 1,
      fontSize: 12,
      color: foreground,
      fontWeight: '600',
    },

    submenuWrap: {
      marginLeft: 8,
      marginTop: 4,
      gap: 4,
      paddingLeft: 6,
    },

    helperText: {
      fontSize: 10,
      lineHeight: 14,
      color: muted,
      paddingHorizontal: 10,
      paddingVertical: 4,
    },

    checkCircle: {
      width: 22,
      height: 22,
      borderRadius: 999,
      alignItems: 'center',
      justifyContent: 'center',
    },

    checkCircleOn: {
      backgroundColor: secondary || primary,
    },

    checkCircleOff: {
      backgroundColor: '#D1D5DB',
    },

    nestedWrap: {
      marginLeft: 22,
      marginTop: 2,
      gap: 2,
    },

    nestedItem: {
      minHeight: 34,
      borderRadius: 12,
      paddingHorizontal: 10,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      gap: 8,
    },

    nestedItemActive: {
      backgroundColor: `${primary}12`,
    },

    nestedText: {
      flex: 1,
      fontSize: 12,
      color: foreground,
      fontWeight: '600',
    },

    nestedTextMedium: {
      fontSize: 14,
    },

    nestedTextBig: {
      fontSize: 16,
    },

    content: {
      width: '100%',
      maxWidth: 672,
      alignSelf: 'center',
      paddingHorizontal: 16,
      paddingTop: 16,
      paddingBottom: 190,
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

    groupCard: {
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

    groupCardPressed: {
      transform: [{ translateY: -1 }, { scale: 0.99 }],
      borderColor: primary,
    },

    groupRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 12,
    },

    groupAvatar: {
      width: 56,
      height: 56,
      borderRadius: 999,
      alignItems: 'center',
      justifyContent: 'center',
      shadowColor: shadow,
      shadowOpacity: 0.16,
      shadowRadius: 10,
      shadowOffset: { width: 0, height: 5 },
      elevation: 4,
    },

    groupAvatarText: {
      fontSize: 24,
    },

    groupInfo: {
      flex: 1,
      minWidth: 0,
    },

    groupTopRow: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      gap: 8,
      marginBottom: 4,
    },

    groupName: {
      flex: 1,
      fontSize: 15,
      fontWeight: '800',
      color: foreground,
    },

    groupTime: {
      fontSize: 12,
      color: muted,
    },

    groupBottomRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 6,
    },

    groupMetaText: {
      fontSize: 12,
      color: muted,
    },

    groupMetaDot: {
      fontSize: 12,
      color: muted,
    },

    groupMessage: {
      flex: 1,
      fontSize: 13,
      color: muted,
    },

    unreadBadge: {
      width: 26,
      height: 26,
      borderRadius: 999,
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: secondary || primary,
    },

    unreadText: {
      fontSize: 12,
      fontWeight: '800',
      color: white,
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
      fontWeight: '800',
      color: foreground,
      marginBottom: 8,
      textAlign: 'center',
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
      bottom: 118,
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
      zIndex: 30,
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
      maxHeight: '88%',
      borderRadius: 24,
      backgroundColor: card,
      padding: 22,
      shadowColor: shadow,
      shadowOpacity: 0.24,
      shadowRadius: 22,
      shadowOffset: { width: 0, height: 10 },
      elevation: 12,
    },

    modalHeader: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      marginBottom: 18,
    },

    modalTitle: {
      fontSize: 22,
      fontWeight: '800',
      color: foreground,
    },

    closeButton: {
      width: 34,
      height: 34,
      borderRadius: 999,
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: `${foreground}0D`,
    },

    modalLabel: {
      fontSize: 14,
      fontWeight: '700',
      color: muted,
      marginBottom: 8,
    },

    modalInput: {
      minHeight: 50,
      borderRadius: 14,
      borderWidth: 2,
      borderColor: border,
      backgroundColor: inputBg,
      color: foreground,
      paddingHorizontal: 14,
      fontSize: 15,
    },

    membersHeader: {
      flexDirection: 'row',
      alignItems: 'flex-start',
      justifyContent: 'space-between',
      marginBottom: 12,
    },

    membersTitle: {
      fontSize: 14,
      fontWeight: '800',
      color: foreground,
    },

    membersSub: {
      fontSize: 12,
      color: muted,
      marginTop: 2,
    },

    backText: {
      fontSize: 14,
      color: foreground,
      fontWeight: '700',
    },

    membersList: {
      maxHeight: 330,
      borderWidth: 1,
      borderColor: border,
      borderRadius: 16,
    },

    membersListContent: {
      padding: 8,
    },

    memberRow: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      gap: 10,
      padding: 8,
      borderRadius: 14,
    },

    memberRowPressed: {
      backgroundColor: colors.softBg || `${primary}10`,
    },

    memberLeft: {
      flex: 1,
      minWidth: 0,
      flexDirection: 'row',
      alignItems: 'center',
      gap: 10,
    },

    memberAvatar: {
      width: 42,
      height: 42,
      borderRadius: 14,
      alignItems: 'center',
      justifyContent: 'center',
    },

    memberAvatarText: {
      fontSize: 18,
    },

    memberInfo: {
      flex: 1,
      minWidth: 0,
    },

    memberName: {
      fontSize: 14,
      fontWeight: '800',
      color: foreground,
    },

    memberStatus: {
      fontSize: 12,
      color: muted,
      marginTop: 2,
    },

    checkbox: {
      width: 26,
      height: 26,
      borderRadius: 999,
      borderWidth: 2,
      alignItems: 'center',
      justifyContent: 'center',
    },

    checkboxOn: {
      borderColor: primary,
      backgroundColor: secondary || primary,
    },

    checkboxOff: {
      borderColor: border,
      backgroundColor: card,
    },

    emptyMembersWrap: {
      alignItems: 'center',
      paddingVertical: 24,
      paddingHorizontal: 12,
    },

    primaryButton: {
      minHeight: 52,
      borderRadius: 14,
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: secondary || primary,
      marginTop: 18,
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

    primaryButtonText: {
      fontSize: 15,
      fontWeight: '800',
      color: white,
    },
  });
};

export default GroupsContent;
