import * as ImagePicker from 'expo-image-picker';
import {
    ArrowLeft,
    Camera,
    ChevronDown,
    ChevronRight,
    Edit2,
    ExternalLink,
    Image as ImageIcon,
    Play,
    Save,
    Sparkles,
    Volume2,
    X,
} from 'lucide-react-native';
import React, { useEffect, useMemo, useState } from 'react';
import {
    ActivityIndicator,
    Alert,
    Image,
    Modal,
    Pressable,
    ScrollView,
    StyleSheet,
    Switch,
    Text,
    TextInput,
    View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

export type KoibitoGender = 'male' | 'female' | 'non-binary' | null;

export interface KoibitoProfileData {
  id: string;
  avatar?: string | null;
  name: string;
  gender?: KoibitoGender;
  wakeWordAliases?: string[];
  profanityAllowed?: boolean;
  personalityTraits?: string[];
  characterRule?: string;
  voiceName?: string;
  voiceProvider?: string | null;
  voiceProfileId?: string | null;
}

export interface VoiceOption {
  id: string;
  name: string;
  description: string;
  provider?: string | null;
}

export interface CustomVoiceProvider {
  id: 'elevenlabs' | 'humeai' | 'fishaudio' | 'openai';
  title: string;
  subtitle: string;
  docsUrl: string;
}

export interface EditKoibitoProfilePayload {
  avatar: string | null;
  name: string;
  gender: KoibitoGender;
  wakeWordAliases: string[];
  profanityAllowed: boolean;
  personalityTraits: string[];
  characterRule: string;
  voiceName: string;
  voiceProvider: string | null;
  voiceProfileId?: string | null;
}

interface EditKoibitoProfileScreenProps {
  koibitoId: string;
  profile: KoibitoProfileData | null;
  loading?: boolean;
  saving?: boolean;
  freeVoices?: VoiceOption[];
  providerVoices?: VoiceOption[];
  loadingProviderVoices?: boolean;
  selectedProviderId?: CustomVoiceProvider['id'] | null;
  onBack: () => void;
  onSave: (payload: EditKoibitoProfilePayload) => Promise<void> | void;
  onOpenCustomVoiceGuide: () => void;
  onPreviewVoice?: (voice: VoiceOption) => Promise<void> | void;
  onSaveProviderApiKey?: (
    providerId: CustomVoiceProvider['id'],
    apiKey: string,
  ) => Promise<void> | void;
  onSelectProvider?: (providerId: CustomVoiceProvider['id']) => Promise<void> | void;
  onSelectVoice?: (voice: VoiceOption) => Promise<void> | void;
  onOpenExternalLink?: (url: string) => Promise<void> | void;
}

interface PresetTrait {
  name: string;
  textColor: string;
  backgroundColor: string;
  borderColor: string;
}

const presetTraits: PresetTrait[] = [
  { name: 'Cheerful', textColor: '#C2410C', backgroundColor: '#FED7AA', borderColor: '#FDBA74' },
  { name: 'Friendly', textColor: '#1D4ED8', backgroundColor: '#BFDBFE', borderColor: '#93C5FD' },
  { name: 'Playful', textColor: '#BE185D', backgroundColor: '#FBCFE8', borderColor: '#F9A8D4' },
  { name: 'Caring', textColor: '#15803D', backgroundColor: '#BBF7D0', borderColor: '#86EFAC' },
  { name: 'Energetic', textColor: '#A16207', backgroundColor: '#FEF08A', borderColor: '#FDE047' },
  { name: 'Loyal', textColor: '#7E22CE', backgroundColor: '#E9D5FF', borderColor: '#D8B4FE' },
  { name: 'Creative', textColor: '#4338CA', backgroundColor: '#C7D2FE', borderColor: '#A5B4FC' },
  { name: 'Adventurous', textColor: '#B91C1C', backgroundColor: '#FECACA', borderColor: '#FCA5A5' },
  { name: 'Warm', textColor: '#BE123C', backgroundColor: '#FFE4E6', borderColor: '#FDA4AF' },
  { name: 'Kind', textColor: '#0F766E', backgroundColor: '#CCFBF1', borderColor: '#99F6E4' },
  { name: 'Gentle', textColor: '#0E7490', backgroundColor: '#CFFAFE', borderColor: '#A5F3FC' },
  { name: 'Passionate', textColor: '#A21CAF', backgroundColor: '#FAE8FF', borderColor: '#F5D0FE' },
  { name: 'Thoughtful', textColor: '#6D28D9', backgroundColor: '#EDE9FE', borderColor: '#DDD6FE' },
  { name: 'Funny', textColor: '#B45309', backgroundColor: '#FDE68A', borderColor: '#FCD34D' },
  { name: 'Smart', textColor: '#0369A1', backgroundColor: '#BAE6FD', borderColor: '#7DD3FC' },
  { name: 'Witty', textColor: '#4D7C0F', backgroundColor: '#D9F99D', borderColor: '#BEF264' },
  { name: 'Curious', textColor: '#059669', backgroundColor: '#A7F3D0', borderColor: '#6EE7B7' },
  { name: 'Brave', textColor: '#EA580C', backgroundColor: '#FDBA74', borderColor: '#FB923C' },
  { name: 'Calm', textColor: '#2563EB', backgroundColor: '#93C5FD', borderColor: '#60A5FA' },
  { name: 'Patient', textColor: '#16A34A', backgroundColor: '#86EFAC', borderColor: '#4ADE80' },
  { name: 'Optimistic', textColor: '#CA8A04', backgroundColor: '#FDE047', borderColor: '#FACC15' },
  { name: 'Supportive', textColor: '#9333EA', backgroundColor: '#D8B4FE', borderColor: '#C084FC' },
  { name: 'Confident', textColor: '#DB2777', backgroundColor: '#F9A8D4', borderColor: '#F472B6' },
  { name: 'Spontaneous', textColor: '#DC2626', backgroundColor: '#FCA5A5', borderColor: '#F87171' },
  { name: 'Romantic', textColor: '#E11D48', backgroundColor: '#FDA4AF', borderColor: '#FB7185' },
  { name: 'Honest', textColor: '#0F766E', backgroundColor: '#99F6E4', borderColor: '#5EEAD4' },
  { name: 'Empathetic', textColor: '#0891B2', backgroundColor: '#A5F3FC', borderColor: '#67E8F9' },
  { name: 'Intelligent', textColor: '#4F46E5', backgroundColor: '#A5B4FC', borderColor: '#818CF8' },
  { name: 'Humorous', textColor: '#D97706', backgroundColor: '#FCD34D', borderColor: '#FBBF24' },
  { name: 'Ambitious', textColor: '#7C3AED', backgroundColor: '#DDD6FE', borderColor: '#C4B5FD' },
  { name: 'Charming', textColor: '#C026D3', backgroundColor: '#F5D0FE', borderColor: '#F0ABFC' },
  { name: 'Artistic', textColor: '#0284C7', backgroundColor: '#7DD3FC', borderColor: '#38BDF8' },
  { name: 'Athletic', textColor: '#65A30D', backgroundColor: '#BEF264', borderColor: '#A3E635' },
  { name: 'Bookish', textColor: '#059669', backgroundColor: '#6EE7B7', borderColor: '#34D399' },
  { name: 'Musical', textColor: '#F97316', backgroundColor: '#FFEDD5', borderColor: '#FDBA74' },
  { name: 'Mysterious', textColor: '#A855F7', backgroundColor: '#F3E8FF', borderColor: '#D8B4FE' },
  { name: 'Quirky', textColor: '#EC4899', backgroundColor: '#FCE7F3', borderColor: '#F9A8D4' },
  { name: 'Reliable', textColor: '#3B82F6', backgroundColor: '#DBEAFE', borderColor: '#93C5FD' },
  { name: 'Sensitive', textColor: '#F43F5E', backgroundColor: '#FFF1F2', borderColor: '#FDA4AF' },
  { name: 'Sophisticated', textColor: '#6366F1', backgroundColor: '#EEF2FF', borderColor: '#A5B4FC' },
  { name: 'Sweet', textColor: '#EC4899', backgroundColor: '#FCE7F3', borderColor: '#F9A8D4' },
  { name: 'Wise', textColor: '#14B8A6', backgroundColor: '#F0FDFA', borderColor: '#99F6E4' },
  { name: 'Youthful', textColor: '#EAB308', backgroundColor: '#FEFCE8', borderColor: '#FDE047' },
  { name: 'Zen', textColor: '#22C55E', backgroundColor: '#F0FDF4', borderColor: '#86EFAC' },
  { name: 'Bold', textColor: '#EF4444', backgroundColor: '#FEF2F2', borderColor: '#FCA5A5' },
  { name: 'Dreamy', textColor: '#8B5CF6', backgroundColor: '#F5F3FF', borderColor: '#C4B5FD' },
  { name: 'Fierce', textColor: '#F97316', backgroundColor: '#FFF7ED', borderColor: '#FDBA74' },
  { name: 'Graceful', textColor: '#06B6D4', backgroundColor: '#ECFEFF', borderColor: '#A5F3FC' },
  { name: 'Inspiring', textColor: '#F59E0B', backgroundColor: '#FFFBEB', borderColor: '#FCD34D' },
  { name: 'Radiant', textColor: '#EAB308', backgroundColor: '#FEFCE8', borderColor: '#FDE047' },
];

const emojiOptions = [
  '💜', '💕', '💖', '💗', '💓', '💝', '💘', '❤️', '🧡', '💛',
  '💚', '💙', '🩵', '🩷', '🤍', '🖤', '🩶', '🤎', '❤️‍🔥', '❤️‍🩹',
  '💐', '🌸', '🌺', '🌻', '🌷', '🌹', '🥀', '🌼', '🌵', '🍀',
  '🐶', '🐱', '🐭', '🐹', '🐰', '🦊', '🐻', '🐼', '🐨', '🐯',
  '🦁', '🐮', '🐷', '🐸', '🐵', '🙈', '🙉', '🙊', '🐔', '🐧',
  '🦄', '🐝', '🦋', '🐌', '🐛', '🐞', '🐜', '🦗', '🕷️', '🦂',
  '⭐', '✨', '💫', '🌟', '🌈', '☀️', '🌙', '☁️', '⚡', '🔥',
];

const customVoiceProviders: CustomVoiceProvider[] = [
  { id: 'elevenlabs', title: 'ElevenLabs', subtitle: 'AI voice generation', docsUrl: 'https://elevenlabs.io' },
  { id: 'humeai', title: 'Hume.ai', subtitle: 'Empathic voice AI', docsUrl: 'https://hume.ai' },
  { id: 'fishaudio', title: 'Fish Audio', subtitle: 'Voice cloning & synthesis', docsUrl: 'https://fish.audio' },
  { id: 'openai', title: 'OpenAI TTS', subtitle: 'Text-to-speech API', docsUrl: 'https://platform.openai.com/docs/guides/text-to-speech' },
];

function normalizeAliases(value?: string[] | null): string[] {
  return (value ?? []).map(item => item.trim()).filter(Boolean);
}

function isImageUri(value?: string | null): boolean {
  if (!value) return false;
  return (
    value.startsWith('data:') ||
    value.startsWith('file:') ||
    value.startsWith('content:') ||
    value.startsWith('http://') ||
    value.startsWith('https://')
  );
}

export default function EditKoibitoProfileScreen({
  koibitoId,
  profile,
  loading = false,
  saving = false,
  freeVoices = [],
  providerVoices = [],
  loadingProviderVoices = false,
  selectedProviderId = null,
  onBack,
  onSave,
  onOpenCustomVoiceGuide,
  onPreviewVoice,
  onSaveProviderApiKey,
  onSelectProvider,
  onSelectVoice,
  onOpenExternalLink,
}: EditKoibitoProfileScreenProps) {
  const [avatar, setAvatar] = useState<string>(profile?.avatar || '💜');
  const [name, setName] = useState(profile?.name || '');
  const [gender, setGender] = useState<KoibitoGender>(profile?.gender ?? null);
  const [wakeWordAliases, setWakeWordAliases] = useState(
    normalizeAliases(profile?.wakeWordAliases).join(', '),
  );
  const [profanityAllowed, setProfanityAllowed] = useState(Boolean(profile?.profanityAllowed));
  const [selectedTraits, setSelectedTraits] = useState<string[]>(profile?.personalityTraits ?? []);
  const [customTrait, setCustomTrait] = useState('');
  const [characterRule, setCharacterRule] = useState(profile?.characterRule || '');
  const [isEditingRule, setIsEditingRule] = useState(!profile?.characterRule);
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);
  const [showFreeVoices, setShowFreeVoices] = useState(false);
  const [showCustomVoices, setShowCustomVoices] = useState(false);
  const [selectedVoice, setSelectedVoice] = useState(profile?.voiceName || 'Default Voice');
  const [selectedVoiceProvider, setSelectedVoiceProvider] = useState<string | null>(
    profile?.voiceProvider ?? null,
  );
  const [selectedVoiceProfileId, setSelectedVoiceProfileId] = useState<string | null>(
    profile?.voiceProfileId ?? null,
  );
  const [connectingService, setConnectingService] = useState<CustomVoiceProvider['id'] | null>(null);
  const [apiKeys, setApiKeys] = useState<Record<CustomVoiceProvider['id'], string>>({
    elevenlabs: '',
    humeai: '',
    fishaudio: '',
    openai: '',
  });
  const [expandedPersonality, setExpandedPersonality] = useState(false);
  const [expandedCharacterRule, setExpandedCharacterRule] = useState(false);
  const [expandedVoice, setExpandedVoice] = useState(false);
  const [submittingKeyFor, setSubmittingKeyFor] = useState<CustomVoiceProvider['id'] | null>(null);

  useEffect(() => {
    if (!profile) return;
    setAvatar(profile.avatar || '💜');
    setName(profile.name || '');
    setGender(profile.gender ?? null);
    setWakeWordAliases(normalizeAliases(profile.wakeWordAliases).join(', '));
    setProfanityAllowed(Boolean(profile.profanityAllowed));
    setSelectedTraits(profile.personalityTraits ?? []);
    setCharacterRule(profile.characterRule || '');
    setIsEditingRule(!profile.characterRule);
    setSelectedVoice(profile.voiceName || 'Default Voice');
    setSelectedVoiceProvider(profile.voiceProvider ?? null);
    setSelectedVoiceProfileId(profile.voiceProfileId ?? null);
  }, [profile]);

  const selectedTraitSet = useMemo(() => new Set(selectedTraits), [selectedTraits]);

  const toggleTrait = (traitName: string) => {
    setSelectedTraits(current =>
      current.includes(traitName)
        ? current.filter(t => t !== traitName)
        : [...current, traitName],
    );
  };

  const addCustomTrait = () => {
    const trimmed = customTrait.trim();
    if (!trimmed) return;
    if (selectedTraitSet.has(trimmed)) {
      setCustomTrait('');
      return;
    }
    setSelectedTraits(current => [...current, trimmed]);
    setCustomTrait('');
  };

  const removeTrait = (trait: string) => {
    setSelectedTraits(current => current.filter(t => t !== trait));
  };

  const getTraitStyle = (traitName: string) => {
    const presetTrait = presetTraits.find(t => t.name === traitName);
    if (presetTrait) return presetTrait;
    return {
      name: traitName,
      textColor: '#374151',
      backgroundColor: '#E5E7EB',
      borderColor: '#D1D5DB',
    };
  };

  const handlePickImage = async () => {
    const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permission.granted) {
      Alert.alert('Permission needed', 'Please allow gallery access to choose an avatar.');
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.85,
      base64: false,
    });

    if (!result.canceled && result.assets?.[0]?.uri) {
      setAvatar(result.assets[0].uri);
      setShowEmojiPicker(false);
    }
  };

  const handleSaveRule = () => {
    setIsEditingRule(false);
  };

  const handleOpenExternalLink = async (url: string) => {
    if (onOpenExternalLink) {
      await onOpenExternalLink(url);
      return;
    }
    Alert.alert('Open link', url);
  };

  const handleSaveProviderKey = async (providerId: CustomVoiceProvider['id']) => {
    const key = apiKeys[providerId]?.trim();
    if (!key) {
      Alert.alert('Missing API key', 'Paste the API key first.');
      return;
    }

    try {
      setSubmittingKeyFor(providerId);
      await onSaveProviderApiKey?.(providerId, key);
      setSelectedVoiceProvider(providerId);
      setConnectingService(null);
      await onSelectProvider?.(providerId);
      Alert.alert('Saved', 'API key saved.');
    } catch (error) {
      Alert.alert('Save failed', error instanceof Error ? error.message : 'Could not save API key.');
    } finally {
      setSubmittingKeyFor(null);
    }
  };

  const handleSelectVoice = async (voice: VoiceOption, provider: string | null) => {
    setSelectedVoice(voice.name);
    setSelectedVoiceProvider(provider);
    setSelectedVoiceProfileId(voice.id);
    await onSelectVoice?.(voice);
  };

  const handleSave = async () => {
    const payload: EditKoibitoProfilePayload = {
      avatar: avatar || null,
      name: name.trim(),
      gender,
      wakeWordAliases: wakeWordAliases
        .split(',')
        .map(item => item.trim())
        .filter(Boolean),
      profanityAllowed,
      personalityTraits: selectedTraits,
      characterRule: characterRule.trim(),
      voiceName: selectedVoice,
      voiceProvider: selectedVoiceProvider,
      voiceProfileId: selectedVoiceProfileId,
    };

    if (!payload.name) {
      Alert.alert('Name required', 'Please enter your Koibito name.');
      return;
    }

    try {
      await onSave(payload);
    } catch (error) {
      Alert.alert('Save failed', error instanceof Error ? error.message : 'Could not save profile.');
    }
  };

  if (loading) {
    return (
      <SafeAreaView style={styles.centeredPage}>
        <ActivityIndicator size="large" color="#8B5CF6" />
        <Text style={styles.loadingText}>Loading profile...</Text>
      </SafeAreaView>
    );
  }

  if (!profile) {
    return (
      <SafeAreaView style={styles.centeredPage}>
        <Text style={styles.notFoundTitle}>Device Not Found</Text>
        <Pressable onPress={onBack}>
          <Text style={styles.goBackText}>Go Back</Text>
        </Pressable>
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

          <View style={styles.headerTitleWrap}>
            <Text style={styles.headerTitle}>Edit Profile</Text>
          </View>

          <Pressable onPress={handleSave} style={styles.saveButton} disabled={saving}>
            <Save size={16} color="#FFFFFF" />
            <Text style={styles.saveButtonText}>{saving ? 'Saving...' : 'Save'}</Text>
          </Pressable>
        </View>

        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.contentContainer}>
          <View style={styles.card}>
            <View style={styles.sectionTitleRow}>
              <Camera size={20} color="#8B5CF6" />
              <Text style={styles.sectionTitle}>Avatar</Text>
            </View>

            <View style={styles.avatarRow}>
              <View style={styles.avatarCircle}>
                {isImageUri(avatar) ? (
                  <Image source={{ uri: avatar }} style={styles.avatarImage} />
                ) : (
                  <Text style={styles.avatarEmoji}>{avatar}</Text>
                )}
              </View>

              <View style={styles.avatarActionsColumn}>
                <Pressable onPress={handlePickImage} style={styles.secondaryButton}>
                  <ImageIcon size={16} color="#8B5CF6" />
                  <Text style={styles.secondaryButtonText}>Choose from Gallery</Text>
                </Pressable>

                <Pressable onPress={() => setShowEmojiPicker(prev => !prev)} style={styles.accentButton}>
                  <Text style={styles.accentButtonText}>Choose Emoji</Text>
                </Pressable>
              </View>
            </View>

            {showEmojiPicker ? (
              <View style={styles.emojiPanel}>
                <View style={styles.emojiGrid}>
                  {emojiOptions.map(emoji => (
                    <Pressable
                      key={emoji}
                      onPress={() => {
                        setAvatar(emoji);
                        setShowEmojiPicker(false);
                      }}
                      style={styles.emojiItem}
                    >
                      <Text style={styles.emojiItemText}>{emoji}</Text>
                    </Pressable>
                  ))}
                </View>
              </View>
            ) : null}
          </View>

          <View style={styles.card}>
            <View style={styles.sectionTitleRow}>
              <Edit2 size={20} color="#8B5CF6" />
              <Text style={styles.sectionTitle}>Name</Text>
            </View>
            <TextInput
              value={name}
              onChangeText={setName}
              placeholder="Enter Koibito name"
              placeholderTextColor="#9CA3AF"
              style={styles.input}
            />
          </View>

          <View style={styles.card}>
            <View style={styles.sectionTitleRow}>
              <Sparkles size={20} color="#8B5CF6" />
              <Text style={styles.sectionTitle}>Gender</Text>
            </View>

            <View style={styles.genderRow}>
              {[
                { label: 'Male', value: 'male' as KoibitoGender },
                { label: 'Female', value: 'female' as KoibitoGender },
                { label: 'Non-binary', value: 'non-binary' as KoibitoGender },
              ].map(option => {
                const selected = gender === option.value;
                return (
                  <Pressable
                    key={option.value}
                    onPress={() => setGender(option.value)}
                    style={[styles.genderPill, selected && styles.genderPillSelected]}
                  >
                    <Text style={[styles.genderPillText, selected && styles.genderPillTextSelected]}>
                      {option.label}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
          </View>

          <View style={styles.card}>
            <View style={styles.sectionTitleRow}>
              <Volume2 size={20} color="#8B5CF6" />
              <Text style={styles.sectionTitle}>Wake Word / Aliases</Text>
            </View>
            <TextInput
              value={wakeWordAliases}
              onChangeText={setWakeWordAliases}
              placeholder="Enter wake word or aliases (e.g., Hey Luna, Luna)"
              placeholderTextColor="#9CA3AF"
              style={styles.input}
            />
            <Text style={styles.helperText}>
              Set custom wake words or aliases for your Koibito. Separate multiple aliases with commas.
            </Text>
          </View>

          <View style={styles.card}>
            <View style={styles.toggleRow}>
              <View style={styles.toggleLabelRow}>
                <View style={styles.toggleIconWrap}>
                  <Text style={styles.toggleEmoji}>🔞</Text>
                </View>
                <View>
                  <Text style={styles.toggleTitle}>Profanity Allowed</Text>
                  <Text style={styles.toggleSubtitle}>Allow your Koibito to use profanity</Text>
                </View>
              </View>
              <Switch
                value={profanityAllowed}
                onValueChange={setProfanityAllowed}
                trackColor={{ false: '#D1D5DB', true: '#C4B5FD' }}
                thumbColor={profanityAllowed ? '#8B5CF6' : '#FFFFFF'}
              />
            </View>
          </View>

          <View style={styles.cardNoPadding}>
            <Pressable onPress={() => setExpandedPersonality(prev => !prev)} style={styles.expandHeader}>
              <View style={styles.sectionTitleRow}>
                <Sparkles size={20} color="#8B5CF6" />
                <Text style={styles.sectionTitle}>Personality Traits</Text>
                <Text style={styles.selectedCount}>{selectedTraits.length} selected</Text>
              </View>
              <View style={styles.chevronCircle}>
                {expandedPersonality ? (
                  <ChevronDown size={16} color="#FFFFFF" />
                ) : (
                  <ChevronRight size={16} color="#FFFFFF" />
                )}
              </View>
            </Pressable>

            {expandedPersonality ? (
              <View style={styles.expandContent}>
                {selectedTraits.length > 0 ? (
                  <View style={styles.selectedTraitsPanel}>
                    <Text style={styles.smallSectionLabel}>Selected Traits</Text>
                    <View style={styles.tagWrap}>
                      {selectedTraits.map(trait => {
                        const style = getTraitStyle(trait);
                        return (
                          <View
                            key={trait}
                            style={[
                              styles.traitTag,
                              {
                                backgroundColor: style.backgroundColor,
                                borderColor: style.borderColor,
                              },
                            ]}
                          >
                            <Text style={[styles.traitTagText, { color: style.textColor }]}>{trait}</Text>
                            <Pressable onPress={() => removeTrait(trait)} hitSlop={8}>
                              <X size={14} color={style.textColor} />
                            </Pressable>
                          </View>
                        );
                      })}
                    </View>
                  </View>
                ) : null}

                <View>
                  <View style={styles.rowBetween}>
                    <Text style={styles.smallSectionLabel}>Choose from presets</Text>
                    <Text style={styles.smallHint}>You can add up to 10-12 traits (recommended)</Text>
                  </View>
                  <View style={styles.tagWrap}>
                    {presetTraits.map(trait => {
                      const selected = selectedTraitSet.has(trait.name);
                      return (
                        <Pressable
                          key={trait.name}
                          onPress={() => toggleTrait(trait.name)}
                          style={[
                            styles.presetTag,
                            {
                              backgroundColor: trait.backgroundColor,
                              borderColor: selected ? '#8B5CF6' : trait.borderColor,
                              borderWidth: selected ? 2 : 1,
                            },
                          ]}
                        >
                          <Text style={[styles.presetTagText, { color: trait.textColor }]}>
                            {trait.name}
                          </Text>
                        </Pressable>
                      );
                    })}
                  </View>
                </View>

                <View>
                  <Text style={styles.smallSectionLabel}>Add custom trait</Text>
                  <View style={styles.customTraitRow}>
                    <TextInput
                      value={customTrait}
                      onChangeText={setCustomTrait}
                      placeholder="Type a custom trait..."
                      placeholderTextColor="#9CA3AF"
                      style={[styles.input, styles.customTraitInput]}
                      onSubmitEditing={addCustomTrait}
                      returnKeyType="done"
                    />
                    <Pressable onPress={addCustomTrait} style={styles.smallPrimaryButton}>
                      <Text style={styles.smallPrimaryButtonText}>Add</Text>
                    </Pressable>
                  </View>
                </View>
              </View>
            ) : null}
          </View>

          <View style={styles.cardNoPadding}>
            <Pressable onPress={() => setExpandedCharacterRule(prev => !prev)} style={styles.expandHeader}>
              <View style={styles.sectionTitleRow}>
                <Sparkles size={20} color="#8B5CF6" />
                <Text style={styles.sectionTitle}>Character Rule</Text>
                {!isEditingRule && characterRule ? (
                  <Pressable
                    onPress={event => {
                      event.stopPropagation();
                      setIsEditingRule(true);
                    }}
                    style={styles.editMiniButton}
                  >
                    <Edit2 size={14} color="#8B5CF6" />
                    <Text style={styles.editMiniButtonText}>Edit</Text>
                  </Pressable>
                ) : null}
              </View>
              <View style={styles.chevronCircle}>
                {expandedCharacterRule ? (
                  <ChevronDown size={16} color="#FFFFFF" />
                ) : (
                  <ChevronRight size={16} color="#FFFFFF" />
                )}
              </View>
            </Pressable>

            {expandedCharacterRule ? (
              <View style={styles.expandContent}>
                {isEditingRule ? (
                  <View style={styles.ruleEditorWrap}>
                    <TextInput
                      value={characterRule}
                      onChangeText={setCharacterRule}
                      placeholder="Write a description about how your Koibito should behave, add likes, dislikes, always, never. Your Koibito will use this as its personality contract and obeys it."
                      placeholderTextColor="#9CA3AF"
                      style={styles.textArea}
                      multiline
                      textAlignVertical="top"
                    />
                    <View style={styles.rightRow}>
                      <Pressable onPress={handleSaveRule} style={styles.smallPrimaryButton}>
                        <Save size={14} color="#FFFFFF" />
                        <Text style={styles.smallPrimaryButtonText}>Save</Text>
                      </Pressable>
                    </View>
                  </View>
                ) : (
                  <View style={styles.rulePreviewBox}>
                    <Text style={styles.rulePreviewText}>
                      {characterRule || 'No character rule set yet.'}
                    </Text>
                  </View>
                )}
              </View>
            ) : null}
          </View>

          <View style={styles.cardNoPadding}>
            <Pressable onPress={() => setExpandedVoice(prev => !prev)} style={styles.expandHeader}>
              <View style={styles.sectionTitleRow}>
                <Volume2 size={20} color="#8B5CF6" />
                <Text style={styles.sectionTitle}>Voice</Text>
              </View>
              <View style={styles.chevronCircle}>
                {expandedVoice ? (
                  <ChevronDown size={16} color="#FFFFFF" />
                ) : (
                  <ChevronRight size={16} color="#FFFFFF" />
                )}
              </View>
            </Pressable>

            {expandedVoice ? (
              <View style={styles.expandContent}>
                <Text style={styles.voiceIntroText}>Select a voice for your Koibito</Text>

                <View style={styles.currentVoiceCard}>
                  <Text style={styles.smallSectionLabel}>Current Voice</Text>
                  <Text style={styles.currentVoiceText}>
                    {selectedVoiceProvider ? `${selectedVoice} • ${selectedVoiceProvider}` : selectedVoice}
                  </Text>
                </View>

                <View style={styles.voiceButtonsColumn}>
                  <Pressable
                    onPress={() => {
                      setShowFreeVoices(prev => !prev);
                      setShowCustomVoices(false);
                    }}
                    style={styles.secondaryWideButton}
                  >
                    <Text style={styles.secondaryWideButtonText}>Free Voice</Text>
                    <View style={styles.chevronCircleSmall}>
                      {showFreeVoices ? (
                        <ChevronDown size={14} color="#FFFFFF" />
                      ) : (
                        <ChevronRight size={14} color="#FFFFFF" />
                      )}
                    </View>
                  </Pressable>

                  {showFreeVoices ? (
                    <View style={styles.innerListWrap}>
                      {freeVoices.map(voice => {
                        const isSelected = selectedVoiceProfileId === voice.id;
                        return (
                          <View key={voice.id} style={styles.voiceCard}>
                            <View style={styles.voiceCardTop}>
                              <View style={styles.voiceInfoWrap}>
                                <Text style={styles.voiceName}>{voice.name}</Text>
                                <Text style={styles.voiceDescription}>{voice.description}</Text>
                              </View>
                              <View style={styles.voiceActionRow}>
                                <Pressable onPress={() => onPreviewVoice?.(voice)} style={styles.previewButton}>
                                  <Play size={14} color="#FFFFFF" />
                                  <Text style={styles.previewButtonText}>Preview</Text>
                                </Pressable>
                                <Pressable
                                  onPress={() => handleSelectVoice(voice, 'free')}
                                  style={[styles.selectButton, isSelected && styles.selectButtonSelected]}
                                >
                                  <Text
                                    style={[
                                      styles.selectButtonText,
                                      isSelected && styles.selectButtonTextSelected,
                                    ]}
                                  >
                                    {isSelected ? 'Selected' : 'Select'}
                                  </Text>
                                </Pressable>
                              </View>
                            </View>
                          </View>
                        );
                      })}
                    </View>
                  ) : null}

                  <Pressable
                    onPress={() => {
                      setShowCustomVoices(prev => !prev);
                      setShowFreeVoices(false);
                    }}
                    style={styles.customVoiceButton}
                  >
                    <Text style={styles.customVoiceButtonText}>Custom Voice</Text>
                    <View style={styles.chevronCircleSmall}>
                      {showCustomVoices ? (
                        <ChevronDown size={14} color="#FFFFFF" />
                      ) : (
                        <ChevronRight size={14} color="#FFFFFF" />
                      )}
                    </View>
                  </Pressable>

                  {showCustomVoices ? (
                    <View style={styles.innerListWrap}>
                      <View style={styles.warningCard}>
                        <Text style={styles.warningText}>
                          You can add a custom voice for your Koibito. Note: there may be monthly charges if you use these services.
                        </Text>
                      </View>

                      <Pressable onPress={onOpenCustomVoiceGuide} style={styles.guideButton}>
                        <View style={styles.guideButtonLeft}>
                          <Volume2 size={18} color="#8B5CF6" />
                          <Text style={styles.guideButtonText}>
                            How to set custom voice for your Koibito
                          </Text>
                        </View>
                        <ChevronRight size={18} color="#8B5CF6" />
                      </Pressable>

                      {customVoiceProviders.map(provider => {
                        const open = connectingService === provider.id;
                        const providerSelected = selectedProviderId === provider.id;

                        return (
                          <View key={provider.id} style={styles.providerCard}>
                            <View style={styles.providerTopRow}>
                              <View style={styles.providerInfoLeft}>
                                <View style={styles.providerIconWrap}>
                                  <Volume2 size={18} color="#8B5CF6" />
                                </View>
                                <View>
                                  <Text style={styles.providerTitle}>{provider.title}</Text>
                                  <Text style={styles.providerSubtitle}>{provider.subtitle}</Text>
                                </View>
                              </View>

                              <View style={styles.providerActionWrap}>
                                <Pressable
                                  onPress={() =>
                                    setConnectingService(current =>
                                      current === provider.id ? null : provider.id,
                                    )
                                  }
                                  style={styles.connectButton}
                                >
                                  <Text style={styles.connectButtonText}>
                                    {open ? 'Cancel' : providerSelected ? 'Manage' : 'Connect'}
                                  </Text>
                                </Pressable>

                                <Pressable
                                  onPress={() => handleOpenExternalLink(provider.docsUrl)}
                                  style={styles.linkIconButton}
                                >
                                  <ExternalLink size={18} color="#6B7280" />
                                </Pressable>
                              </View>
                            </View>

                            {open ? (
                              <View style={styles.providerInputArea}>
                                <Text style={styles.providerInputLabel}>
                                  Enter your {provider.title} API Key
                                </Text>
                                <View style={styles.providerInputRow}>
                                  <TextInput
                                    value={apiKeys[provider.id]}
                                    onChangeText={text =>
                                      setApiKeys(current => ({ ...current, [provider.id]: text }))
                                    }
                                    placeholder="Paste your API key here..."
                                    placeholderTextColor="#9CA3AF"
                                    style={styles.providerInput}
                                    secureTextEntry
                                  />
                                  <Pressable
                                    onPress={() => handleSaveProviderKey(provider.id)}
                                    style={styles.providerSaveButton}
                                    disabled={submittingKeyFor === provider.id}
                                  >
                                    <Save size={14} color="#FFFFFF" />
                                    <Text style={styles.providerSaveButtonText}>
                                      {submittingKeyFor === provider.id ? 'Saving' : 'Save'}
                                    </Text>
                                  </Pressable>
                                </View>

                                {providerSelected ? (
                                  <>
                                    <Text style={styles.providerInputLabel}>Available Voices</Text>
                                    {loadingProviderVoices ? (
                                      <ActivityIndicator size="small" color="#8B5CF6" />
                                    ) : providerVoices.length > 0 ? (
                                      <View style={styles.innerListWrap}>
                                        {providerVoices.map(voice => {
                                          const isSelected = selectedVoiceProfileId === voice.id;
                                          return (
                                            <View key={voice.id} style={styles.voiceCard}>
                                              <View style={styles.voiceCardTop}>
                                                <View style={styles.voiceInfoWrap}>
                                                  <Text style={styles.voiceName}>{voice.name}</Text>
                                                  <Text style={styles.voiceDescription}>{voice.description}</Text>
                                                </View>
                                                <View style={styles.voiceActionRow}>
                                                  <Pressable onPress={() => onPreviewVoice?.(voice)} style={styles.previewButton}>
                                                    <Play size={14} color="#FFFFFF" />
                                                    <Text style={styles.previewButtonText}>Preview</Text>
                                                  </Pressable>
                                                  <Pressable
                                                    onPress={() => handleSelectVoice(voice, provider.id)}
                                                    style={[styles.selectButton, isSelected && styles.selectButtonSelected]}
                                                  >
                                                    <Text
                                                      style={[
                                                        styles.selectButtonText,
                                                        isSelected && styles.selectButtonTextSelected,
                                                      ]}
                                                    >
                                                      {isSelected ? 'Selected' : 'Select'}
                                                    </Text>
                                                  </Pressable>
                                                </View>
                                              </View>
                                            </View>
                                          );
                                        })}
                                      </View>
                                    ) : (
                                      <Text style={styles.helperText}>No voices found yet for this provider.</Text>
                                    )}
                                  </>
                                ) : null}
                              </View>
                            ) : null}
                          </View>
                        );
                      })}
                    </View>
                  ) : null}
                </View>
              </View>
            ) : null}
          </View>

          <View style={styles.bottomSpacer} />
        </ScrollView>
      </View>

      <Modal visible={false} transparent animationType="fade" />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: '#F8F6FF' },
  page: { flex: 1, backgroundColor: '#F8F6FF' },
  centeredPage: { flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: '#F8F6FF', paddingHorizontal: 24 },
  loadingText: { marginTop: 12, fontSize: 15, color: '#6B7280', fontWeight: '600' },
  notFoundTitle: { fontSize: 24, fontWeight: '800', color: '#111827', marginBottom: 8 },
  goBackText: { fontSize: 15, fontWeight: '700', color: '#8B5CF6' },
  header: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 16, paddingTop: 8, paddingBottom: 14, backgroundColor: 'rgba(255,255,255,0.88)', borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: '#E5E7EB' },
  iconButton: { width: 40, height: 40, borderRadius: 16, alignItems: 'center', justifyContent: 'center', backgroundColor: '#F3F4F6' },
  headerTitleWrap: { flex: 1 },
  headerTitle: { fontSize: 24, fontWeight: '900', color: '#7C3AED' },
  saveButton: { minHeight: 40, borderRadius: 14, paddingHorizontal: 14, flexDirection: 'row', alignItems: 'center', gap: 8, justifyContent: 'center', backgroundColor: '#8B5CF6' },
  saveButtonText: { color: '#FFFFFF', fontSize: 14, fontWeight: '800' },
  contentContainer: { paddingHorizontal: 16, paddingTop: 20, paddingBottom: 32, gap: 16 },
  card: { backgroundColor: 'rgba(255,255,255,0.88)', borderRadius: 24, padding: 20, borderWidth: 1, borderColor: '#E5E7EB', shadowColor: '#000000', shadowOpacity: 0.06, shadowRadius: 10, shadowOffset: { width: 0, height: 4 }, elevation: 2 },
  cardNoPadding: { backgroundColor: 'rgba(255,255,255,0.88)', borderRadius: 24, borderWidth: 1, borderColor: '#E5E7EB', overflow: 'hidden', shadowColor: '#000000', shadowOpacity: 0.06, shadowRadius: 10, shadowOffset: { width: 0, height: 4 }, elevation: 2 },
  sectionTitleRow: { flexDirection: 'row', alignItems: 'center', gap: 8, flexShrink: 1 },
  sectionTitle: { fontSize: 20, fontWeight: '800', color: '#111827' },
  avatarRow: { marginTop: 16, flexDirection: 'row', alignItems: 'center', gap: 16 },
  avatarCircle: { width: 96, height: 96, borderRadius: 48, alignItems: 'center', justifyContent: 'center', overflow: 'hidden', borderWidth: 3, borderColor: 'rgba(139,92,246,0.45)', backgroundColor: '#EDE9FE' },
  avatarImage: { width: '100%', height: '100%' },
  avatarEmoji: { fontSize: 44 },
  avatarActionsColumn: { flex: 1, gap: 8 },
  secondaryButton: { minHeight: 44, borderRadius: 14, borderWidth: 1, borderColor: 'rgba(139,92,246,0.3)', backgroundColor: '#F5F3FF', paddingHorizontal: 14, flexDirection: 'row', alignItems: 'center', gap: 8 },
  secondaryButtonText: { color: '#8B5CF6', fontSize: 14, fontWeight: '700' },
  accentButton: { minHeight: 44, borderRadius: 14, borderWidth: 1, borderColor: 'rgba(244,114,182,0.3)', backgroundColor: '#FDF2F8', alignItems: 'center', justifyContent: 'center', paddingHorizontal: 14 },
  accentButtonText: { color: '#DB2777', fontSize: 14, fontWeight: '700' },
  emojiPanel: { marginTop: 16, borderRadius: 18, padding: 12, backgroundColor: '#F5F3FF', borderWidth: 1, borderColor: '#E5E7EB' },
  emojiGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  emojiItem: { width: 40, height: 40, borderRadius: 12, alignItems: 'center', justifyContent: 'center', backgroundColor: '#FFFFFF' },
  emojiItemText: { fontSize: 22 },
  input: { width: '100%', minHeight: 50, borderRadius: 14, borderWidth: 2, borderColor: '#E5E7EB', backgroundColor: '#FFFFFF', paddingHorizontal: 14, fontSize: 15, color: '#111827', fontWeight: '500' },
  helperText: { marginTop: 8, fontSize: 12, lineHeight: 18, color: '#6B7280', fontStyle: 'italic' },
  genderRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginTop: 14 },
  genderPill: { paddingHorizontal: 14, paddingVertical: 10, borderRadius: 999, backgroundColor: '#FFFFFF', borderWidth: 1, borderColor: '#D1D5DB' },
  genderPillSelected: { backgroundColor: '#EDE9FE', borderColor: '#8B5CF6' },
  genderPillText: { fontSize: 14, fontWeight: '700', color: '#4B5563' },
  genderPillTextSelected: { color: '#7C3AED' },
  toggleRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 12 },
  toggleLabelRow: { flexDirection: 'row', alignItems: 'center', gap: 12, flex: 1 },
  toggleIconWrap: { width: 40, height: 40, borderRadius: 14, backgroundColor: '#F5F3FF', alignItems: 'center', justifyContent: 'center' },
  toggleEmoji: { fontSize: 18 },
  toggleTitle: { fontSize: 17, fontWeight: '800', color: '#111827' },
  toggleSubtitle: { fontSize: 12, color: '#6B7280', marginTop: 2 },
  expandHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 20, paddingVertical: 20 },
  selectedCount: { fontSize: 13, fontWeight: '700', color: '#6B7280', marginLeft: 4 },
  chevronCircle: { width: 32, height: 32, borderRadius: 16, alignItems: 'center', justifyContent: 'center', backgroundColor: '#8B5CF6', marginLeft: 12 },
  chevronCircleSmall: { width: 28, height: 28, borderRadius: 14, alignItems: 'center', justifyContent: 'center', backgroundColor: '#8B5CF6' },
  expandContent: { paddingHorizontal: 20, paddingBottom: 20, gap: 16 },
  selectedTraitsPanel: { borderRadius: 18, padding: 14, backgroundColor: '#F5F3FF', borderWidth: 1, borderColor: '#DDD6FE' },
  smallSectionLabel: { fontSize: 13, fontWeight: '700', color: '#6B7280', marginBottom: 10 },
  tagWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  traitTag: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 14, paddingVertical: 9, borderRadius: 999, borderWidth: 1 },
  traitTagText: { fontSize: 13, fontWeight: '800' },
  rowBetween: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 8, marginBottom: 10 },
  smallHint: { fontSize: 11, color: '#6B7280', fontStyle: 'italic', flexShrink: 1, textAlign: 'right' },
  presetTag: { paddingHorizontal: 14, paddingVertical: 9, borderRadius: 999 },
  presetTagText: { fontSize: 13, fontWeight: '800' },
  customTraitRow: { flexDirection: 'row', gap: 8, alignItems: 'center' },
  customTraitInput: { flex: 1 },
  smallPrimaryButton: { minHeight: 44, borderRadius: 14, paddingHorizontal: 14, backgroundColor: '#8B5CF6', flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8 },
  smallPrimaryButtonText: { color: '#FFFFFF', fontSize: 14, fontWeight: '800' },
  editMiniButton: { marginLeft: 8, flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 10, paddingVertical: 7, borderRadius: 10, borderWidth: 1, borderColor: 'rgba(139,92,246,0.3)', backgroundColor: '#F5F3FF' },
  editMiniButtonText: { fontSize: 12, fontWeight: '800', color: '#8B5CF6' },
  ruleEditorWrap: { gap: 12 },
  textArea: { minHeight: 150, borderRadius: 14, borderWidth: 2, borderColor: '#E5E7EB', backgroundColor: '#FFFFFF', paddingHorizontal: 14, paddingVertical: 14, fontSize: 15, color: '#111827', fontWeight: '500' },
  rightRow: { flexDirection: 'row', justifyContent: 'flex-end' },
  rulePreviewBox: { borderRadius: 18, padding: 14, backgroundColor: '#F5F3FF', borderWidth: 1, borderColor: '#DDD6FE' },
  rulePreviewText: { fontSize: 14, lineHeight: 22, color: '#111827' },
  voiceIntroText: { fontSize: 14, color: '#6B7280', marginBottom: 2 },
  currentVoiceCard: { borderRadius: 18, padding: 14, backgroundColor: '#F5F3FF', borderWidth: 1, borderColor: '#DDD6FE' },
  currentVoiceText: { fontSize: 16, fontWeight: '800', color: '#111827' },
  voiceButtonsColumn: { gap: 12 },
  secondaryWideButton: { minHeight: 48, borderRadius: 14, borderWidth: 1, borderColor: 'rgba(139,92,246,0.3)', backgroundColor: '#F5F3FF', paddingHorizontal: 14, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  secondaryWideButtonText: { fontSize: 15, fontWeight: '800', color: '#8B5CF6' },
  customVoiceButton: { minHeight: 48, borderRadius: 14, borderWidth: 2, borderColor: '#D8B4FE', backgroundColor: '#FDF4FF', paddingHorizontal: 14, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  customVoiceButtonText: { fontSize: 15, fontWeight: '800', color: '#A855F7' },
  innerListWrap: { gap: 10, paddingLeft: 10 },
  voiceCard: { borderRadius: 16, borderWidth: 1, borderColor: '#E5E7EB', backgroundColor: '#FFFFFF', padding: 14 },
  voiceCardTop: { flexDirection: 'row', gap: 12, justifyContent: 'space-between' },
  voiceInfoWrap: { flex: 1 },
  voiceName: { fontSize: 15, fontWeight: '800', color: '#111827', marginBottom: 4 },
  voiceDescription: { fontSize: 12, color: '#6B7280', lineHeight: 18 },
  voiceActionRow: { gap: 8, alignItems: 'flex-end' },
  previewButton: { minHeight: 36, borderRadius: 10, paddingHorizontal: 12, backgroundColor: '#A855F7', flexDirection: 'row', alignItems: 'center', gap: 6, justifyContent: 'center' },
  previewButtonText: { color: '#FFFFFF', fontSize: 12, fontWeight: '800' },
  selectButton: { minHeight: 36, borderRadius: 10, paddingHorizontal: 12, backgroundColor: '#F3F4F6', alignItems: 'center', justifyContent: 'center' },
  selectButtonSelected: { backgroundColor: '#8B5CF6' },
  selectButtonText: { fontSize: 12, fontWeight: '800', color: '#374151' },
  selectButtonTextSelected: { color: '#FFFFFF' },
  warningCard: { borderRadius: 14, padding: 14, borderWidth: 1, borderColor: '#FDE68A', backgroundColor: '#FFFBEB' },
  warningText: { fontSize: 13, lineHeight: 20, color: '#92400E' },
  guideButton: { minHeight: 52, borderRadius: 14, borderWidth: 1, borderColor: 'rgba(139,92,246,0.2)', backgroundColor: '#F8F5FF', paddingHorizontal: 14, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 10 },
  guideButtonLeft: { flexDirection: 'row', alignItems: 'center', gap: 10, flex: 1 },
  guideButtonText: { flex: 1, fontSize: 14, fontWeight: '700', color: '#8B5CF6' },
  providerCard: { borderRadius: 16, borderWidth: 1, borderColor: '#E5E7EB', backgroundColor: '#FFFFFF', overflow: 'hidden' },
  providerTopRow: { padding: 14, flexDirection: 'row', justifyContent: 'space-between', gap: 12 },
  providerInfoLeft: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 12 },
  providerIconWrap: { width: 40, height: 40, borderRadius: 12, alignItems: 'center', justifyContent: 'center', backgroundColor: '#F5F3FF' },
  providerTitle: { fontSize: 15, fontWeight: '800', color: '#111827', marginBottom: 2 },
  providerSubtitle: { fontSize: 12, color: '#6B7280' },
  providerActionWrap: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  connectButton: { minHeight: 36, borderRadius: 10, paddingHorizontal: 14, backgroundColor: '#8B5CF6', alignItems: 'center', justifyContent: 'center' },
  connectButtonText: { color: '#FFFFFF', fontSize: 12, fontWeight: '800' },
  linkIconButton: { width: 36, height: 36, borderRadius: 10, backgroundColor: '#F3F4F6', alignItems: 'center', justifyContent: 'center' },
  providerInputArea: { borderTopWidth: 1, borderTopColor: '#E5E7EB', backgroundColor: '#F8F5FF', paddingHorizontal: 14, paddingTop: 12, paddingBottom: 14, gap: 10 },
  providerInputLabel: { fontSize: 12, fontWeight: '700', color: '#6B7280' },
  providerInputRow: { flexDirection: 'row', gap: 8, alignItems: 'center' },
  providerInput: { flex: 1, minHeight: 44, borderRadius: 12, borderWidth: 2, borderColor: '#E5E7EB', backgroundColor: '#FFFFFF', paddingHorizontal: 12, fontSize: 14, color: '#111827', fontWeight: '500' },
  providerSaveButton: { minHeight: 44, borderRadius: 12, paddingHorizontal: 12, backgroundColor: '#8B5CF6', flexDirection: 'row', alignItems: 'center', gap: 6, justifyContent: 'center' },
  providerSaveButtonText: { color: '#FFFFFF', fontSize: 12, fontWeight: '800' },
  bottomSpacer: { height: 24 },
});