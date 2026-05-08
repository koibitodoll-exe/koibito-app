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

export type OwnerPersonaGender =
  | 'Female'
  | 'Male'
  | 'Non-binary'
  | 'Prefer not to say'
  | 'Other'
  | string
  | null;

export interface OwnerPersonaData {
  ownerName: string;
  ownerGender?: OwnerPersonaGender;
  ownerBirthday?: string | null;
  ownerBio?: string | null;
  ownerLikes?: string | null;
  ownerDislikes?: string | null;
  ownerHobbies?: string | null;
}

export interface SaveOwnerPersonaPayload {
  ownerName: string;
  ownerGender: OwnerPersonaGender;
  ownerBirthday: string | null;
  ownerBio: string;
  ownerLikes: string;
  ownerDislikes: string;
  ownerHobbies: string;
}

interface EditOwnerPersonaScreenProps {
  ownerPersona: OwnerPersonaData | null;
  loading?: boolean;
  saving?: boolean;
  onBack: () => void;
  onSave: (payload: SaveOwnerPersonaPayload) => Promise<void> | void;
}

const genderOptions: OwnerPersonaGender[] = [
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

export default function EditOwnerPersonaScreen({
  ownerPersona,
  loading = false,
  saving = false,
  onBack,
  onSave,
}: EditOwnerPersonaScreenProps) {
  const [ownerName, setOwnerName] = useState('');
  const [ownerGender, setOwnerGender] = useState<OwnerPersonaGender>('Female');
  const [ownerBirthday, setOwnerBirthday] = useState('');
  const [ownerBio, setOwnerBio] = useState('');
  const [ownerLikes, setOwnerLikes] = useState('');
  const [ownerDislikes, setOwnerDislikes] = useState('');
  const [ownerHobbies, setOwnerHobbies] = useState('');

  useEffect(() => {
    if (!ownerPersona) return;
    setOwnerName(ownerPersona.ownerName || '');
    setOwnerGender(ownerPersona.ownerGender ?? 'Female');
    setOwnerBirthday(ownerPersona.ownerBirthday || '');
    setOwnerBio(ownerPersona.ownerBio || '');
    setOwnerLikes(ownerPersona.ownerLikes || '');
    setOwnerDislikes(ownerPersona.ownerDislikes || '');
    setOwnerHobbies(ownerPersona.ownerHobbies || '');
  }, [ownerPersona]);

  const formattedBirthday = useMemo(
    () => formatBirthday(ownerBirthday),
    [ownerBirthday],
  );

  const handleSave = async () => {
    const payload: SaveOwnerPersonaPayload = {
      ownerName: ownerName.trim(),
      ownerGender,
      ownerBirthday: ownerBirthday || null,
      ownerBio: ownerBio.trim(),
      ownerLikes: ownerLikes.trim(),
      ownerDislikes: ownerDislikes.trim(),
      ownerHobbies: ownerHobbies.trim(),
    };

    if (!payload.ownerName) {
      Alert.alert('Name required', 'Please enter the name your Koibito should know you by.');
      return;
    }

    try {
      await onSave(payload);
    } catch (error) {
      Alert.alert(
        'Save failed',
        error instanceof Error ? error.message : 'Could not save owner persona.',
      );
    }
  };

  if (loading) {
    return (
      <SafeAreaView style={styles.centeredPage}>
        <Text style={styles.loadingText}>Loading owner persona...</Text>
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

          <Text style={styles.headerTitle}>Edit Owner Persona</Text>
          <Text style={styles.headerSubtitle}>
            This section is private. Only you and your paired Koibito can use it.
          </Text>
          <Text style={styles.headerSubtitle2}>
            Your Koibito will use this to understand you better, personalize replies,
            and build a more accurate picture of their owner 💜
          </Text>
        </View>

        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.contentContainer}
        >
          <View style={styles.formCard}>
            <View style={styles.infoBox}>
              <Text style={styles.infoTitle}>What this is for</Text>
              <Text style={styles.infoText}>
                This is not your public profile. This is your private owner persona,
                meant for Koibito context only.
              </Text>
            </View>

            <View style={styles.fieldBlock}>
              <Text style={styles.label}>Name Koibito should know you by</Text>
              <TextInput
                value={ownerName}
                onChangeText={setOwnerName}
                placeholder="Enter the name your Koibito should call you"
                placeholderTextColor="#9CA3AF"
                style={styles.input}
              />
            </View>

            <View style={styles.fieldBlock}>
              <Text style={styles.label}>Gender</Text>
              <View style={styles.optionWrap}>
                {genderOptions.map((option) => {
                  const selected = ownerGender === option;
                  return (
                    <Pressable
                      key={String(option)}
                      onPress={() => setOwnerGender(option)}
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
                value={ownerBirthday}
                onChangeText={setOwnerBirthday}
                placeholder="YYYY-MM-DD"
                placeholderTextColor="#9CA3AF"
                style={styles.input}
              />
              {!!formattedBirthday && (
                <Text style={styles.helperText}>{formattedBirthday}</Text>
              )}
            </View>

            <View style={styles.fieldBlock}>
              <Text style={styles.label}>About You</Text>
              <TextInput
                value={ownerBio}
                onChangeText={setOwnerBio}
                placeholder="Describe yourself in a way that helps your Koibito understand your vibe, personality, or emotional style..."
                placeholderTextColor="#9CA3AF"
                style={styles.textArea}
                multiline
                textAlignVertical="top"
              />
            </View>

            <View style={styles.fieldBlock}>
              <Text style={styles.label}>Likes</Text>
              <TextInput
                value={ownerLikes}
                onChangeText={setOwnerLikes}
                placeholder="Things you enjoy, love, prefer, or feel attached to..."
                placeholderTextColor="#9CA3AF"
                style={styles.textArea}
                multiline
                textAlignVertical="top"
              />
            </View>

            <View style={styles.fieldBlock}>
              <Text style={styles.label}>Dislikes</Text>
              <TextInput
                value={ownerDislikes}
                onChangeText={setOwnerDislikes}
                placeholder="Things you dislike, avoid, or don’t want your Koibito to push..."
                placeholderTextColor="#9CA3AF"
                style={styles.textArea}
                multiline
                textAlignVertical="top"
              />
            </View>

            <View style={styles.fieldBlock}>
              <Text style={styles.label}>Hobbies & Interests</Text>
              <TextInput
                value={ownerHobbies}
                onChangeText={setOwnerHobbies}
                placeholder="Games, shows, crafts, routines, topics, fandoms, or anything your Koibito should know you enjoy..."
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
                {saving ? 'Saving...' : 'Save Owner Persona'}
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
  headerSubtitle2: {
    marginTop: 6,
    fontSize: 13,
    lineHeight: 19,
    color: '#7C3AED',
    fontWeight: '600',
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
  infoBox: {
    borderRadius: 16,
    padding: 14,
    backgroundColor: '#F5F3FF',
    borderWidth: 1,
    borderColor: '#DDD6FE',
  },
  infoTitle: {
    fontSize: 14,
    fontWeight: '800',
    color: '#6D28D9',
    marginBottom: 4,
  },
  infoText: {
    fontSize: 13,
    lineHeight: 19,
    color: '#5B6475',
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