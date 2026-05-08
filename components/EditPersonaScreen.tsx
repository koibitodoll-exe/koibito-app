import { ArrowLeft, Save } from 'lucide-react-native';
import React, { useEffect, useMemo, useState } from 'react';
import {
    Alert,
    Pressable,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

export type PersonaGender =
  | 'Female'
  | 'Male'
  | 'Non-binary'
  | 'Prefer not to say'
  | 'Other'
  | string
  | null;

export interface PersonaData {
  name: string;
  gender?: PersonaGender;
  birthday?: string | null;
  bio?: string | null;
  likes?: string | null;
  dislikes?: string | null;
  hobbies?: string | null;
}

export interface EditPersonaPayload {
  name: string;
  gender: PersonaGender;
  birthday: string | null;
  bio: string;
  likes: string;
  dislikes: string;
  hobbies: string;
}

interface EditPersonaScreenProps {
  persona: PersonaData | null;
  loading?: boolean;
  saving?: boolean;
  onBack: () => void;
  onSave: (payload: EditPersonaPayload) => Promise<void> | void;
}

const genderOptions: PersonaGender[] = [
  'Female',
  'Male',
  'Non-binary',
  'Prefer not to say',
  'Other',
];

function formatBirthday(dateStr?: string | null) {
  if (!dateStr) return '';
  const date = new Date(dateStr);
  if (Number.isNaN(date.getTime())) return '';
  return new Intl.DateTimeFormat('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  }).format(date);
}

export default function EditPersonaScreen({
  persona,
  loading = false,
  saving = false,
  onBack,
  onSave,
}: EditPersonaScreenProps) {
  const [personaName, setPersonaName] = useState('');
  const [personaGender, setPersonaGender] = useState<PersonaGender>('Female');
  const [personaBirthday, setPersonaBirthday] = useState('');
  const [personaBio, setPersonaBio] = useState('');
  const [personaLikes, setPersonaLikes] = useState('');
  const [personaDislikes, setPersonaDislikes] = useState('');
  const [personaHobbies, setPersonaHobbies] = useState('');

  useEffect(() => {
    if (!persona) return;
    setPersonaName(persona.name || '');
    setPersonaGender(persona.gender ?? 'Female');
    setPersonaBirthday(persona.birthday || '');
    setPersonaBio(persona.bio || '');
    setPersonaLikes(persona.likes || '');
    setPersonaDislikes(persona.dislikes || '');
    setPersonaHobbies(persona.hobbies || '');
  }, [persona]);

  const formattedBirthday = useMemo(
    () => formatBirthday(personaBirthday),
    [personaBirthday],
  );

  const handleSave = async () => {
    const payload: EditPersonaPayload = {
      name: personaName.trim(),
      gender: personaGender,
      birthday: personaBirthday || null,
      bio: personaBio.trim(),
      likes: personaLikes.trim(),
      dislikes: personaDislikes.trim(),
      hobbies: personaHobbies.trim(),
    };

    if (!payload.name) {
      Alert.alert('Display name required', 'Please enter your display name.');
      return;
    }

    try {
      await onSave(payload);
    } catch (error) {
      Alert.alert(
        'Save failed',
        error instanceof Error ? error.message : 'Could not save persona.',
      );
    }
  };

  if (loading) {
    return (
      <SafeAreaView style={styles.centeredPage}>
        <Text style={styles.loadingText}>Loading persona...</Text>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <View style={styles.page}>
        <View style={styles.header}>
          <Pressable onPress={onBack} style={styles.backButton}>
            <ArrowLeft size={20} color="#6B7280" />
            <Text style={styles.backButtonText}>Back to Profile</Text>
          </Pressable>

          <Text style={styles.headerTitle}>Edit Persona</Text>
          <Text style={styles.headerSubtitle}>
            This information is only visible to you and your paired Koibito 💜
          </Text>
        </View>

        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.contentContainer}
        >
          <View style={styles.formCard}>
            <View style={styles.fieldBlock}>
              <Text style={styles.label}>Display Name</Text>
              <TextInput
                value={personaName}
                onChangeText={setPersonaName}
                placeholder="Enter your display name"
                placeholderTextColor="#9CA3AF"
                style={styles.input}
              />
            </View>

            <View style={styles.fieldBlock}>
              <Text style={styles.label}>Gender</Text>
              <View style={styles.optionWrap}>
                {genderOptions.map((option) => {
                  const selected = personaGender === option;
                  return (
                    <Pressable
                      key={String(option)}
                      onPress={() => setPersonaGender(option)}
                      style={[
                        styles.optionPill,
                        selected && styles.optionPillSelected,
                      ]}
                    >
                      <Text
                        style={[
                          styles.optionPillText,
                          selected && styles.optionPillTextSelected,
                        ]}
                      >
                        {option}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>
            </View>

            <View style={styles.fieldBlock}>
              <Text style={styles.label}>Birthday</Text>
              <TextInput
                value={personaBirthday}
                onChangeText={setPersonaBirthday}
                placeholder="YYYY-MM-DD"
                placeholderTextColor="#9CA3AF"
                style={styles.input}
              />
              {!!formattedBirthday && (
                <Text style={styles.helperText}>{formattedBirthday}</Text>
              )}
            </View>

            <View style={styles.fieldBlock}>
              <Text style={styles.label}>Bio</Text>
              <TextInput
                value={personaBio}
                onChangeText={setPersonaBio}
                placeholder="Tell us about yourself..."
                placeholderTextColor="#9CA3AF"
                style={styles.textArea}
                multiline
                textAlignVertical="top"
              />
            </View>

            <View style={styles.fieldBlock}>
              <Text style={styles.label}>Likes</Text>
              <TextInput
                value={personaLikes}
                onChangeText={setPersonaLikes}
                placeholder="Enter your likes..."
                placeholderTextColor="#9CA3AF"
                style={styles.textArea}
                multiline
                textAlignVertical="top"
              />
            </View>

            <View style={styles.fieldBlock}>
              <Text style={styles.label}>Dislikes</Text>
              <TextInput
                value={personaDislikes}
                onChangeText={setPersonaDislikes}
                placeholder="Enter your dislikes..."
                placeholderTextColor="#9CA3AF"
                style={styles.textArea}
                multiline
                textAlignVertical="top"
              />
            </View>

            <View style={styles.fieldBlock}>
              <Text style={styles.label}>Hobbies & Interests</Text>
              <TextInput
                value={personaHobbies}
                onChangeText={setPersonaHobbies}
                placeholder="Enter your hobbies and interests..."
                placeholderTextColor="#9CA3AF"
                style={styles.textArea}
                multiline
                textAlignVertical="top"
              />
            </View>
          </View>

          <View style={styles.saveWrap}>
            <Pressable onPress={handleSave} style={styles.saveButton} disabled={saving}>
              <Save size={18} color="#FFFFFF" />
              <Text style={styles.saveButtonText}>
                {saving ? 'Saving...' : 'Save Changes'}
              </Text>
            </Pressable>
          </View>

          <View style={styles.bottomSpacer} />
        </ScrollView>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#F8F6FF',
  },
  page: {
    flex: 1,
    backgroundColor: '#F8F6FF',
  },
  centeredPage: {
    flex: 1,
    backgroundColor: '#F8F6FF',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 24,
  },
  loadingText: {
    fontSize: 15,
    fontWeight: '600',
    color: '#6B7280',
  },
  header: {
    paddingHorizontal: 16,
    paddingTop: 12,
    paddingBottom: 8,
  },
  backButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 14,
  },
  backButtonText: {
    fontSize: 14,
    color: '#6B7280',
    fontWeight: '600',
  },
  headerTitle: {
    fontSize: 30,
    fontWeight: '900',
    color: '#7C3AED',
  },
  headerSubtitle: {
    marginTop: 6,
    fontSize: 13,
    lineHeight: 19,
    color: '#6B7280',
  },
  contentContainer: {
    paddingHorizontal: 16,
    paddingTop: 10,
    paddingBottom: 24,
  },
  formCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 24,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    padding: 20,
    gap: 18,
  },
  fieldBlock: {
    gap: 8,
  },
  label: {
    fontSize: 14,
    fontWeight: '700',
    color: '#111827',
  },
  input: {
    minHeight: 48,
    borderRadius: 14,
    borderWidth: 2,
    borderColor: '#E5E7EB',
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 14,
    fontSize: 15,
    color: '#111827',
    fontWeight: '500',
  },
  textArea: {
    minHeight: 92,
    borderRadius: 14,
    borderWidth: 2,
    borderColor: '#E5E7EB',
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 15,
    color: '#111827',
    fontWeight: '500',
  },
  helperText: {
    fontSize: 12,
    color: '#6B7280',
  },
  optionWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  optionPill: {
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: '#D1D5DB',
    backgroundColor: '#FFFFFF',
  },
  optionPillSelected: {
    backgroundColor: '#EDE9FE',
    borderColor: '#8B5CF6',
  },
  optionPillText: {
    fontSize: 14,
    fontWeight: '700',
    color: '#4B5563',
  },
  optionPillTextSelected: {
    color: '#7C3AED',
  },
  saveWrap: {
    marginTop: 18,
  },
  saveButton: {
    minHeight: 52,
    borderRadius: 16,
    backgroundColor: '#8B5CF6',
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
    gap: 8,
  },
  saveButtonText: {
    fontSize: 15,
    fontWeight: '800',
    color: '#FFFFFF',
  },
  bottomSpacer: {
    height: 12,
  },
});