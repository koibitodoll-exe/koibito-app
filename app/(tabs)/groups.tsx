import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useFocusEffect } from '@react-navigation/native';
import { router } from 'expo-router';
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';

import { GroupsContent } from '../../components/chats/GroupsContent';
import { GroupsEmptyContent } from '../../components/chats/GroupsEmptyContent';

import { useTheme } from '@/theme/ThemeContext';


type Group = {
  id: string;
  name: string;
  avatar?: string;
  members?: string[];
  lastMessage?: string;
  updatedAt?: number;
};

type Contact = {
  id: string;
  name: string;
  avatar: string;
  status: string;
  online: boolean;
  color: string;
  contact_code?: string;
};

const GROUPS_STORAGE_KEY = 'koibito_groups';
const CONTACTS_STORAGE_KEY = 'koibito_contacts';

export default function GroupsScreen() {
  const [groups, setGroups] = useState<Group[] | null>(null);
  const [contacts, setContacts] = useState<Contact[]>([]);

  const [showCreateModal, setShowCreateModal] = useState(false);
  const [groupName, setGroupName] = useState('');
  const [modalStep, setModalStep] = useState<'name' | 'members'>('name');
  const [selectedMembers, setSelectedMembers] = useState<string[]>([]);

  const { theme } = useTheme();
  const styles = useMemo(() => createStyles(theme), [theme]);

  const loadGroups = useCallback(async () => {
    try {
      const stored = await AsyncStorage.getItem(GROUPS_STORAGE_KEY);

      if (!stored) {
        setGroups([]);
        return;
      }

      const parsed = JSON.parse(stored);
      setGroups(Array.isArray(parsed) ? parsed : []);
    } catch (error) {
      console.log('Failed to load groups:', error);
      try {
        await AsyncStorage.removeItem(GROUPS_STORAGE_KEY);
      } catch {}
      setGroups([]);
    }
  }, []);

  const loadContacts = useCallback(async () => {
    try {
      const stored = await AsyncStorage.getItem(CONTACTS_STORAGE_KEY);
      const parsed = stored ? JSON.parse(stored) : [];
      setContacts(Array.isArray(parsed) ? parsed : []);
    } catch (error) {
      console.log('Failed to load contacts:', error);
      setContacts([]);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      loadGroups();
      loadContacts();
    }, [loadGroups, loadContacts])
  );

  useEffect(() => {
    loadContacts();
  }, [loadContacts]);

  const handleOpenCreateGroup = () => {
    setShowCreateModal(true);
  };

  const handleCloseModal = () => {
    setShowCreateModal(false);
    setGroupName('');
    setSelectedMembers([]);
    setModalStep('name');
  };

  const toggleMember = (contactId: string) => {
    setSelectedMembers((prev) =>
      prev.includes(contactId)
        ? prev.filter((id) => id !== contactId)
        : [...prev, contactId]
    );
  };

  const handleCreateGroup = async () => {
    if (!groupName.trim()) return;

    const safeGroups = groups ?? [];

    const newGroup: Group = {
      id: `id_${Date.now()}`,
      name: groupName.trim(),
      avatar: '👥',
      members: selectedMembers,
      lastMessage: '',
      updatedAt: Date.now(),
    };

    const updatedGroups = [newGroup, ...safeGroups];
    setGroups(updatedGroups);

    try {
      await AsyncStorage.setItem(
        GROUPS_STORAGE_KEY,
        JSON.stringify(updatedGroups)
      );
    } catch (error) {
      console.log('Failed to save groups:', error);
    }

    handleCloseModal();
  };

  if (groups === null) return null;

  const hasGroups = groups.length > 0;

  return (
    <>
      <ScrollView
        contentContainerStyle={[
          styles.container,
          { backgroundColor: theme.colors.backgroundSolid || theme.colors.background },
        ]}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        <Text style={[styles.header, { color: theme.colors.foreground }]}>Groups</Text>

        {hasGroups ? (
          <GroupsContent />
        ) : (
          <GroupsEmptyContent
            onGoContacts={() => router.replace('/contacts')}
            onCreateGroup={handleOpenCreateGroup}
            onDiscover={() => router.push('/discover' as any)}
          />
        )}
      </ScrollView>

      <Modal
        visible={showCreateModal}
        transparent
        animationType="fade"
        onRequestClose={handleCloseModal}
      >
        <View style={[styles.modalOverlay, { backgroundColor: 'rgba(0,0,0,0.5)' }]}>
          <View style={[styles.modalCard, { backgroundColor: theme.colors.card }]}>
            <View
              style={[
                styles.modalHeader,
                { borderBottomColor: theme.colors.border },
              ]}
            >
              <Text style={[styles.modalTitle, { color: theme.colors.foreground }]}>
                Create Group
              </Text>
              <Pressable
                onPress={handleCloseModal}
                style={[
                  styles.closeButton,
                  { backgroundColor: theme.colors.softBg || theme.colors.card },
                ]}
              >
                <Ionicons name="close" size={20} color={theme.colors.mutedForeground} />
              </Pressable>
            </View>

            {modalStep === 'name' ? (
              <View style={styles.modalBody}>
                <Text
                  style={[styles.inputLabel, { color: theme.colors.foreground }]}
                >
                  Group Name
                </Text>
                <TextInput
                  value={groupName}
                  onChangeText={setGroupName}
                  placeholder="Enter group name"
                  placeholderTextColor={theme.colors.mutedForeground}
                  style={[
                    styles.modalInput,
                    {
                      borderColor: theme.colors.border,
                      backgroundColor: theme.colors.card,
                      color: theme.colors.foreground,
                    },
                  ]}
                  autoFocus
                />

                <Pressable
                  onPress={() => setModalStep('members')}
                  disabled={!groupName.trim()}
                  style={[
                    styles.primaryButton,
                    !groupName.trim() && { opacity: 0.5 },
                    { backgroundColor: theme.colors.primary },
                  ]}
                >
                  <Text style={styles.primaryButtonText}>Next</Text>
                </Pressable>
              </View>
            ) : (
              <View style={styles.modalBody}>
                <Text
                  style={[styles.inputLabel, { color: theme.colors.foreground }]}
                >
                  Add Members
                </Text>

                <ScrollView style={styles.membersList}>
                  {contacts.length === 0 ? (
                    <Text
                      style={{ color: theme.colors.mutedForeground, fontSize: 13 }}
                    >
                      No contacts available yet.
                    </Text>
                  ) : (
                    contacts.map((contact) => {
                      const selected = selectedMembers.includes(contact.id);

                      return (
                        <Pressable
                          key={contact.id}
                          onPress={() => toggleMember(contact.id)}
                          style={[
                            styles.memberRow,
                            { borderColor: theme.colors.border },
                            selected && {
                              backgroundColor: theme.colors.softBg || theme.colors.card,
                              borderColor: theme.colors.primary,
                            },
                          ]}
                        >
                          <View style={styles.memberLeft}>
                            <View
                              style={[
                                styles.memberAvatar,
                                {
                                  backgroundColor:
                                    contact.color || theme.colors.primary,
                                },
                              ]}
                            >
                              <Text style={styles.memberAvatarText}>
                                {contact.avatar || '👤'}
                              </Text>
                            </View>

                            <View>
                              <Text
                                style={[
                                  styles.memberName,
                                  { color: theme.colors.foreground },
                                ]}
                              >
                                {contact.name}
                              </Text>
                              <Text
                                style={{
                                  color: theme.colors.mutedForeground,
                                  fontSize: 12,
                                }}
                              >
                                {contact.status}
                              </Text>
                            </View>
                          </View>

                          <View
                            style={[
                              styles.checkbox,
                              {
                                borderColor: theme.colors.primary,
                                backgroundColor: selected
                                  ? theme.colors.primary
                                  : theme.colors.card,
                              },
                            ]}
                          >
                            {selected && (
                              <Ionicons
                                name="checkmark"
                                size={16}
                                color={theme.colors.white || theme.colors.primaryForeground}
                              />
                            )}
                          </View>
                        </Pressable>
                      );
                    })
                  )}
                </ScrollView>

                <View style={styles.modalFooter}>
                  <Pressable
                    onPress={() => setModalStep('name')}
                    style={[
                      styles.secondaryButton,
                      { backgroundColor: theme.colors.softBg || theme.colors.card },
                    ]}
                  >
                    <Text style={styles.secondaryButtonText}>Back</Text>
                  </Pressable>

                  <Pressable
                    onPress={handleCreateGroup}
                    style={[
                      styles.primaryButtonFlex,
                      { backgroundColor: theme.colors.primary },
                    ]}
                  >
                    <Text style={styles.primaryButtonText}>
                      Create Group
                    </Text>
                  </Pressable>
                </View>
              </View>
            )}
          </View>
        </View>
      </Modal>
    </>
  );
}

const createStyles = (theme: any) => StyleSheet.create({
  container: { padding: 16, paddingBottom: 190 },
  header: { fontSize: 30, fontWeight: '800', marginBottom: 14 },
  modalOverlay: {
    flex: 1,
    justifyContent: 'center',
    padding: 16,
  },
  modalCard: {
    borderRadius: 28,
    overflow: 'hidden',
    maxHeight: '82%',
  },
  modalHeader: {
    padding: 20,
    borderBottomWidth: 1,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  modalTitle: { fontSize: 24, fontWeight: '800' },
  closeButton: {
    width: 36,
    height: 36,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalBody: { padding: 20 },
  inputLabel: { fontSize: 14, fontWeight: '700', marginBottom: 8 },
  modalInput: {
    width: '100%',
    paddingHorizontal: 14,
    paddingVertical: 13,
    borderRadius: 14,
    borderWidth: 1.5,
    fontSize: 14,
    marginBottom: 16,
  },
  primaryButton: {
    minHeight: 50,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
  },
  primaryButtonFlex: {
    flex: 1,
    minHeight: 50,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
  },
  primaryButtonText: {
    color: theme.colors.white || theme.colors.primaryForeground,
    fontWeight: '700',
    fontSize: 15,
  },
  secondaryButton: {
    flex: 1,
    minHeight: 50,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
  },
  secondaryButtonText: {
    color: theme.colors.foreground,
    fontWeight: '700',
    fontSize: 15,
  },
  membersList: { maxHeight: 320, marginBottom: 16 },
  memberRow: {
    borderWidth: 1,
    borderRadius: 18,
    padding: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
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
  memberAvatarText: { fontSize: 20 },
  memberName: { fontSize: 14, fontWeight: '700' },
  checkbox: {
    width: 24,
    height: 24,
    borderRadius: 999,
    borderWidth: 1.5,
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalFooter: { flexDirection: 'row', gap: 10 },
});