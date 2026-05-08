import EditKoibitoProfileScreen, {
  type EditKoibitoProfilePayload,
  type KoibitoProfileData,
  type VoiceOption,
} from '@/components/EditKoibitoProfileScreen';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { router, useLocalSearchParams } from 'expo-router';
import React, { useCallback, useEffect, useState } from 'react';
import { Alert, Linking } from 'react-native';
import { API_BASE_URL } from "../../../config/api";

type BackendProfileResponse = {
  success?: boolean;
  koibito?: {
    id: string | number;
    name?: string | null;
    avatar?: string | null;
    gender?: 'male' | 'female' | 'non-binary' | null;
    status?: string | null;
    battery_percent?: number | null;
    paired_at?: string | null;
  };
  personality_traits?: Array<{
    id: string | number;
    trait_key?: string | null;
    label?: string | null;
    category?: string | null;
  }>;
  badges?: Array<unknown>;
};

type BackendAliasesResponse = {
  success?: boolean;
  aliases?: {
    koibito_id?: string | number;
    aliases?: string[] | null;
  };
};

type BackendCharacterRuleResponse = {
  success?: boolean;
  character_rule?: string | null;
};

type BackendFeatureSettings = {
  eq_system?: boolean;
  daily_mood?: boolean;
  mood_sync?: boolean;
  jealousy?: boolean;
  passive_listening?: boolean;
  diary_mode?: boolean;
  profanity_mode?: boolean;
  reminder_mode?: boolean;
  moments_mode?: boolean;
  wake_word?: boolean;
  idle_after_minutes?: number;
  sleep_after_minutes?: number;
  safe_mode?: boolean;
  dev_mode?: boolean;
};

type BackendSettingsResponse = {
  success?: boolean;
  features?: BackendFeatureSettings | null;
  audio?: unknown;
  health?: unknown;
  model?: unknown;
};

type BackendVoiceItem = {
  id: string | number;
  voice_key?: string | null;
  label?: string | null;
  provider?: string | null;
};

type BackendVoicesResponse = {
  success?: boolean;
  voices?: BackendVoiceItem[];
};



function normalizeVoiceItem(item: BackendVoiceItem): VoiceOption {
  return {
    id: String(item.id),
    name: item.label?.trim() || 'Unknown Voice',
    description: item.voice_key || 'Voice option',
    provider: item.provider || null,
  };
}

function normalizeProfile(
  profileData: BackendProfileResponse,
  aliasesData?: BackendAliasesResponse | null,
  characterRuleData?: BackendCharacterRuleResponse | null,
  settingsData?: BackendSettingsResponse | null
): KoibitoProfileData | null {
  if (!profileData?.koibito) return null;

  return {
    id: String(profileData.koibito.id),
    avatar: profileData.koibito.avatar || '💜',
    name: profileData.koibito.name?.trim() || 'Unnamed Koibito',
    gender: profileData.koibito.gender ?? null,
    wakeWordAliases: Array.isArray(aliasesData?.aliases?.aliases)
      ? aliasesData.aliases.aliases
      : [],
    profanityAllowed: Boolean(settingsData?.features?.profanity_mode),
    personalityTraits: Array.isArray(profileData.personality_traits)
      ? profileData.personality_traits
          .map((trait) => trait.label?.trim())
          .filter((value): value is string => Boolean(value))
      : [],
    characterRule: characterRuleData?.character_rule || '',
    voiceName: 'Default Voice',
    voiceProvider: null,
    voiceProfileId: null,
  };
}

function normalizeFeatureSettings(features?: BackendFeatureSettings | null): Required<BackendFeatureSettings> {
  return {
    eq_system: features?.eq_system ?? true,
    daily_mood: features?.daily_mood ?? true,
    mood_sync: features?.mood_sync ?? true,
    jealousy: features?.jealousy ?? true,
    passive_listening: features?.passive_listening ?? false,
    diary_mode: features?.diary_mode ?? true,
    profanity_mode: features?.profanity_mode ?? false,
    reminder_mode: features?.reminder_mode ?? true,
    moments_mode: features?.moments_mode ?? true,
    wake_word: features?.wake_word ?? true,
    idle_after_minutes: features?.idle_after_minutes ?? 60,
    sleep_after_minutes: features?.sleep_after_minutes ?? 120,
    safe_mode: features?.safe_mode ?? false,
    dev_mode: features?.dev_mode ?? false,
  };
}

export default function EditKoibitoProfilePage() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const koibitoId = String(id || '');

  const [profile, setProfile] = useState<KoibitoProfileData | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [featureSettings, setFeatureSettings] = useState<Required<BackendFeatureSettings>>(
    normalizeFeatureSettings(null)
  );

  const [freeVoices, setFreeVoices] = useState<VoiceOption[]>([]);
  const [providerVoices, setProviderVoices] = useState<VoiceOption[]>([]);
  const [loadingProviderVoices, setLoadingProviderVoices] = useState(false);
  const [selectedProviderId, setSelectedProviderId] = useState<'elevenlabs' | 'humeai' | 'fishaudio' | 'openai' | null>(null);

  const fetchWithAuth = useCallback(async (path: string, options: RequestInit = {}) => {
    const token = await AsyncStorage.getItem('auth_token');

    const response = await fetch(`${API_BASE_URL}${path}`, {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...(options.headers || {}),
      },
    });

    return response;
  }, []);

  const loadFreeVoices = useCallback(async () => {
    try {
      const res = await fetchWithAuth('/voices');
      if (!res.ok) {
        setFreeVoices([]);
        return;
      }
      const json: BackendVoicesResponse = await res.json();
      const voices = Array.isArray(json.voices)
        ? json.voices
            .filter((v) => !v.provider || v.provider === 'free' || v.provider === 'local')
            .map(normalizeVoiceItem)
        : [];
      setFreeVoices(voices);
    } catch {
      setFreeVoices([]);
    }
  }, [fetchWithAuth]);

  const loadProviderVoices = useCallback(
    async (providerId: 'elevenlabs' | 'humeai' | 'fishaudio' | 'openai') => {
      try {
        setLoadingProviderVoices(true);
        setSelectedProviderId(providerId);

        const res = await fetchWithAuth(`/voice-providers/${providerId}/voices`);
        if (!res.ok) {
          throw new Error(`Failed to load provider voices: ${res.status}`);
        }

        const json: BackendVoicesResponse = await res.json();
        const voices = Array.isArray(json.voices) ? json.voices.map(normalizeVoiceItem) : [];
        setProviderVoices(voices);
      } catch (error) {
        console.log('Failed to load provider voices:', error);
        setProviderVoices([]);
        Alert.alert('Could not load voices', 'That provider gave us nothing useful.');
      } finally {
        setLoadingProviderVoices(false);
      }
    },
    [fetchWithAuth]
  );

  const loadProfile = useCallback(async () => {
    if (!koibitoId) {
      setProfile(null);
      setLoading(false);
      return;
    }

    try {
      setLoading(true);

      const [profileRes, aliasesRes, characterRuleRes, settingsRes] = await Promise.all([
        fetchWithAuth(`/koibitos/${koibitoId}/profile`),
        fetchWithAuth(`/koibitos/${koibitoId}/aliases`),
        fetchWithAuth(`/koibitos/${koibitoId}/character-rule`),
        fetchWithAuth(`/koibitos/${koibitoId}/settings`),
      ]);

      if (!profileRes.ok) {
        throw new Error(`Failed to load profile: ${profileRes.status}`);
      }

      const profileJson: BackendProfileResponse = await profileRes.json();

      let aliasesJson: BackendAliasesResponse | null = null;
      if (aliasesRes.ok) aliasesJson = await aliasesRes.json();

      let characterRuleJson: BackendCharacterRuleResponse | null = null;
      if (characterRuleRes.ok) characterRuleJson = await characterRuleRes.json();

      let settingsJson: BackendSettingsResponse | null = null;
      if (settingsRes.ok) settingsJson = await settingsRes.json();

      setFeatureSettings(normalizeFeatureSettings(settingsJson?.features));

      const mapped = normalizeProfile(profileJson, aliasesJson, characterRuleJson, settingsJson);
      setProfile(mapped);
    } catch (error) {
      console.log('Failed to load edit koibito profile:', error);
      setProfile(null);
      Alert.alert('Could not load edit page', 'Backend is acting spoiled again.');
    } finally {
      setLoading(false);
    }
  }, [fetchWithAuth, koibitoId]);

  useEffect(() => {
    loadProfile();
    loadFreeVoices();
  }, [loadProfile, loadFreeVoices]);

  const handleSave = async (payload: EditKoibitoProfilePayload) => {
    if (!koibitoId) return;

    try {
      setSaving(true);

      const coreRes = await fetchWithAuth(`/koibitos/${koibitoId}`, {
        method: 'PATCH',
        body: JSON.stringify({
          name: payload.name,
          avatar: payload.avatar,
          gender: payload.gender,
        }),
      });

      if (!coreRes.ok) throw new Error(`Failed to save koibito core profile: ${coreRes.status}`);

      const aliasesRes = await fetchWithAuth(`/koibitos/${koibitoId}/aliases`, {
        method: 'PUT',
        body: JSON.stringify({
          aliases: payload.wakeWordAliases,
        }),
      });

      if (!aliasesRes.ok) throw new Error(`Failed to save aliases: ${aliasesRes.status}`);

      const traitsRes = await fetchWithAuth(`/koibitos/${koibitoId}/traits`, {
        method: 'PUT',
        body: JSON.stringify({
          traits: payload.personalityTraits,
        }),
      });

      if (!traitsRes.ok) throw new Error(`Failed to save traits: ${traitsRes.status}`);

      const characterRuleRes = await fetchWithAuth(`/koibitos/${koibitoId}/character-rule`, {
        method: 'PUT',
        body: JSON.stringify({
          character_rule: payload.characterRule,
        }),
      });

      if (!characterRuleRes.ok) throw new Error(`Failed to save character rule: ${characterRuleRes.status}`);

      const updatedFeatures = {
        ...featureSettings,
        profanity_mode: payload.profanityAllowed,
      };

      const featuresRes = await fetchWithAuth(`/koibitos/${koibitoId}/settings/features`, {
        method: 'PUT',
        body: JSON.stringify(updatedFeatures),
      });

      if (!featuresRes.ok) throw new Error(`Failed to save profanity setting: ${featuresRes.status}`);

      if (payload.voiceProfileId) {
        const voiceRes = await fetchWithAuth(`/koibitos/${koibitoId}/voice`, {
          method: 'PUT',
          body: JSON.stringify({
            voice_profile_id: Number(payload.voiceProfileId),
          }),
        });

        if (!voiceRes.ok) throw new Error(`Failed to save voice: ${voiceRes.status}`);
      }

      setFeatureSettings(updatedFeatures);

      setProfile((current) =>
        current
          ? {
              ...current,
              avatar: payload.avatar,
              name: payload.name,
              gender: payload.gender,
              wakeWordAliases: payload.wakeWordAliases,
              profanityAllowed: payload.profanityAllowed,
              personalityTraits: payload.personalityTraits,
              characterRule: payload.characterRule,
              voiceName: payload.voiceName,
              voiceProvider: payload.voiceProvider,
              voiceProfileId: payload.voiceProfileId || null,
            }
          : current
      );

      Alert.alert('Saved', 'Profile, traits, rule, profanity, and voice are saved.');
      router.back();
    } catch (error) {
      console.log('Failed to save koibito profile:', error);
      Alert.alert('Save failed', error instanceof Error ? error.message : 'Could not save profile.');
      throw error;
    } finally {
      setSaving(false);
    }
  };

  const handleOpenCustomVoiceGuide = () => {
    Alert.alert(
      'Guide',
      'Connect a provider, load its voices, pick one, then save the profile.'
    );
  };

  const handlePreviewVoice = async (voice: VoiceOption) => {
    Alert.alert('Preview not wired yet', `Need TTS preview backend for ${voice.name}.`);
  };

  const handleSaveProviderApiKey = async (
    providerId: 'elevenlabs' | 'humeai' | 'fishaudio' | 'openai',
    apiKey: string
  ) => {
    const res = await fetchWithAuth(`/voice-providers/${providerId}/api-key`, {
      method: 'POST',
      body: JSON.stringify({
        api_key: apiKey,
      }),
    });

    if (!res.ok) {
      throw new Error(`Failed to save ${providerId} API key`);
    }
  };

  const handleSelectProvider = async (
    providerId: 'elevenlabs' | 'humeai' | 'fishaudio' | 'openai'
  ) => {
    await loadProviderVoices(providerId);
  };

  const handleSelectVoice = async (_voice: VoiceOption) => {
    // UI state already updates in component.
  };

  const handleOpenExternalLink = async (url: string) => {
    try {
      await Linking.openURL(url);
    } catch {
      Alert.alert('Could not open link', url);
    }
  };

  return (
    <EditKoibitoProfileScreen
      koibitoId={koibitoId}
      profile={profile}
      loading={loading}
      saving={saving}
      freeVoices={freeVoices}
      providerVoices={providerVoices}
      loadingProviderVoices={loadingProviderVoices}
      selectedProviderId={selectedProviderId}
      onBack={() => router.back()}
      onSave={handleSave}
      onOpenCustomVoiceGuide={handleOpenCustomVoiceGuide}
      onPreviewVoice={handlePreviewVoice}
      onSaveProviderApiKey={handleSaveProviderApiKey}
      onSelectProvider={handleSelectProvider}
      onSelectVoice={handleSelectVoice}
      onOpenExternalLink={handleOpenExternalLink}
    />
  );
}