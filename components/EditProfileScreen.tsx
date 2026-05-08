import {
    ArrowLeft,
    Calendar,
    FileText,
    Save,
    Type,
    User,
    X,
} from 'lucide-react-native';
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

export type UserGender =
  | 'Female'
  | 'Male'
  | 'Non-binary'
  | 'Prefer not to say'
  | 'Other'
  | string
  | null;

export interface UserProfileData {
  displayName: string;
  gender?: UserGender;
  birthday?: string | null;
  bio?: string | null;
}

export interface EditUserProfilePayload {
  displayName: string;
  gender: UserGender;
  birthday: string | null;
  bio: string;
}

interface EditProfileScreenProps {
  profile: UserProfileData | null;
  loading?: boolean;
  saving?: boolean;
  onBack: () => void;
  onSave: (payload: EditUserProfilePayload) => Promise<void> | void;
}

const genderOptions: UserGender[] = [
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

export default function EditProfileScreen({
  profile,
  loading = false,
  saving = false,
  onBack,
  onSave,
}: EditProfileScreenProps) {
  const [displayName, setDisplayName] = useState('');
  const [gender, setGender] = useState<UserGender>('Female');
  const [birthday, setBirthday] = useState('');
  const [bio, setBio] = useState('');

  useEffect(() => {
    if (!profile) return;
    setDisplayName(profile.displayName || '');
    setGender(profile.gender ?? 'Female');
    setBirthday(profile.birthday || '');
    setBio(profile.bio || '');
  }, [profile]);

  const formattedBirthday = useMemo(() => formatBirthday(birthday), [birthday]);

  const handleSave = async () => {
    const payload: EditUserProfilePayload = {
      displayName: displayName.trim(),
      gender,
      birthday: birthday || null,
      bio: bio.trim(),
    };

    if (!payload.displayName) {
      Alert.alert('Display name required', 'Please enter your display name.');
      return;
    }

    try {
      await onSave(payload);
    } catch (error) {
      Alert.alert(
        'Save failed',
        error instanceof Error ? error.message : 'Could not save profile.',
      );
    }
  };

  if (loading) {
    return (
      <SafeAreaView style={styles.centeredPage}>
        <Text style={styles.loadingText}>Loading profile...</Text>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <View style={styles.page}>
        <View style={styles.header}>
          <Pressable onPress={onBack} style={styles.iconButton}>
            <ArrowLeft size={20} color="#111827" />
          </Pressable>

          <View style={styles.headerTextWrap}>
            <Text style={styles.headerTitle}>Edit Profile</Text>
            <Text style={styles.headerSubtitle}>
              Update your public profile information
            </Text>
          </View>
        </View>

        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.contentContainer}
        >
          <View style={styles.card}>
            <View style={styles.sectionHeader}>
              <View style={styles.iconWrapPrimary}>
                <Type size={18} color="#8B5CF6" />
              </View>
              <View>
                <Text style={styles.sectionTitle}>Display Name</Text>
                <Text style={styles.sectionSubtitle}>Visible to everyone</Text>
              </View>
            </View>

            <TextInput
              value={displayName}
              onChangeText={setDisplayName}
              placeholder="Enter your display name"
              placeholderTextColor="#9CA3AF"
              style={styles.input}
            />
          </View>

          <View style={styles.card}>
            <View style={styles.sectionHeader}>
              <View style={styles.iconWrapSecondary}>
                <User size={18} color="#A855F7" />
              </View>
              <View>
                <Text style={styles.sectionTitle}>Gender</Text>
                <Text style={styles.sectionSubtitle}>
                  Select your gender identity
                </Text>
              </View>
            </View>

            <View style={styles.optionWrap}>
              {genderOptions.map((option) => {
                const selected = gender === option;
                return (
                  <Pressable
                    key={String(option)}
                    onPress={() => setGender(option)}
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

          <View style={styles.card}>
            <View style={styles.sectionHeader}>
              <View style={styles.iconWrapAccent}>
                <Calendar size={18} color="#DB2777" />
              </View>
              <View>
                <Text style={styles.sectionTitle}>Birthday</Text>
                <Text style={styles.sectionSubtitle}>Your date of birth</Text>
              </View>
            </View>

            <TextInput
              value={birthday}
              onChangeText={setBirthday}
              placeholder="YYYY-MM-DD"
              placeholderTextColor="#9CA3AF"
              style={styles.input}
            />

            {!!formattedBirthday && (
              <Text style={styles.birthdayPreview}>{formattedBirthday}</Text>
            )}
          </View>

          <View style={styles.card}>
            <View style={styles.sectionHeader}>
              <View style={styles.iconWrapPrimary}>
                <FileText size={18} color="#8B5CF6" />
              </View>
              <View>
                <Text style={styles.sectionTitle}>Bio</Text>
                <Text style={styles.sectionSubtitle}>
                  Tell everyone about yourself
                </Text>
              </View>
            </View>

            <TextInput
              value={bio}
              onChangeText={setBio}
              placeholder="Tell us about yourself..."
              placeholderTextColor="#9CA3AF"
              style={styles.textArea}
              multiline
              textAlignVertical="top"
              maxLength={500}
            />

            <View style={styles.bioFooter}>
              <Text style={styles.bioCount}>{bio.length} characters</Text>
            </View>
          </View>

          <View style={styles.bottomSpacer} />
        </ScrollView>

        <View style={styles.bottomBar}>
          <View style={styles.bottomBarInner}>
            <Pressable onPress={onBack} style={styles.cancelButton}>
              <X size={18} color="#374151" />
              <Text style={styles.cancelButtonText}>Cancel</Text>
            </Pressable>

            <Pressable
              onPress={handleSave}
              style={styles.saveButton}
              disabled={saving}
            >
              <Save size={18} color="#FFFFFF" />
              <Text style={styles.saveButtonText}>
                {saving ? 'Saving...' : 'Save Changes'}
              </Text>
            </Pressable>
          </View>
        </View>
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
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 16,
    paddingTop: 8,
    paddingBottom: 14,
    backgroundColor: 'rgba(255,255,255,0.88)',
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: '#E5E7EB',
  },
  iconButton: {
    width: 40,
    height: 40,
    borderRadius: 16,
    backgroundColor: '#F3F4F6',
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTextWrap: {
    flex: 1,
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: '900',
    color: '#7C3AED',
  },
  headerSubtitle: {
    marginTop: 2,
    fontSize: 13,
    color: '#6B7280',
  },
  contentContainer: {
    paddingHorizontal: 16,
    paddingTop: 20,
    paddingBottom: 120,
    gap: 16,
  },
  card: {
    backgroundColor: 'rgba(255,255,255,0.88)',
    borderRadius: 24,
    padding: 20,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    shadowColor: '#000000',
    shadowOpacity: 0.06,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
    elevation: 2,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 14,
  },
  iconWrapPrimary: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#F3E8FF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconWrapSecondary: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#F5F3FF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconWrapAccent: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#FCE7F3',
    alignItems: 'center',
    justifyContent: 'center',
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: '#111827',
  },
  sectionSubtitle: {
    marginTop: 2,
    fontSize: 12,
    color: '#6B7280',
  },
  input: {
    minHeight: 50,
    borderRadius: 14,
    borderWidth: 2,
    borderColor: '#E5E7EB',
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 14,
    fontSize: 15,
    color: '#111827',
    fontWeight: '500',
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
  birthdayPreview: {
    marginTop: 8,
    fontSize: 13,
    color: '#6B7280',
  },
  textArea: {
    minHeight: 140,
    borderRadius: 14,
    borderWidth: 2,
    borderColor: '#E5E7EB',
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 14,
    paddingVertical: 14,
    fontSize: 15,
    color: '#111827',
    fontWeight: '500',
  },
  bioFooter: {
    marginTop: 8,
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  bioCount: {
    fontSize: 12,
    color: '#6B7280',
  },
  bottomBar: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    paddingHorizontal: 16,
    paddingBottom: 16,
    backgroundColor: 'transparent',
  },
  bottomBarInner: {
    flexDirection: 'row',
    gap: 12,
    backgroundColor: 'rgba(255,255,255,0.92)',
    paddingTop: 12,
  },
  cancelButton: {
    flex: 1,
    minHeight: 54,
    borderRadius: 18,
    borderWidth: 2,
    borderColor: '#E5E7EB',
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
    gap: 8,
  },
  cancelButtonText: {
    fontSize: 15,
    fontWeight: '800',
    color: '#374151',
  },
  saveButton: {
    flex: 1,
    minHeight: 54,
    borderRadius: 18,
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