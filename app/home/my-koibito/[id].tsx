import KoibitoProfileScreen, {
  type KoibitoBadge,
  type KoibitoProfileData,
} from '@/components/KoibitoProfileScreen';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { router, useLocalSearchParams } from 'expo-router';
import React, { useCallback, useEffect, useState } from 'react';
import { Alert } from 'react-native';
import { API_BASE_URL } from "../../../config/api";

type BackendTrait = {
  id: string | number;
  trait_key?: string | null;
  label?: string | null;
  category?: string | null;
};

type BackendBadge = {
  id: string | number;
  badge_key?: string | null;
  label?: string | null;
  category?: string | null;
  description?: string | null;
  icon?: string | null;
  color_start?: string | null;
  color_end?: string | null;
  unlocked_at?: string | null;
};

type BackendKoibitoProfileResponse = {
  success?: boolean;
  koibito?: {
    id: string | number;
    name?: string | null;
    avatar?: string | null;
    gender?: 'male' | 'female' | 'non-binary' | null;
    is_primary?: boolean | null;
    status?: string | null;
    battery_percent?: number | null;
    paired_at?: string | null;
  };
  personality_traits?: BackendTrait[];
  badges?: BackendBadge[];
};



function normalizeBadge(badge: BackendBadge): KoibitoBadge {
  return {
    id: String(badge.id),
    name: badge.label?.trim() || 'Unknown Badge',
    icon: badge.icon || '🏅',
    description: badge.description || null,
    colorStart: badge.color_start || null,
    colorEnd: badge.color_end || null,
  };
}

function normalizeProfile(
  data: BackendKoibitoProfileResponse,
  koibitoId: string
): KoibitoProfileData | null {
  if (!data?.koibito) return null;

  const status = data.koibito.status ?? 'offline';

  return {
    id: String(data.koibito.id ?? koibitoId),
    name: data.koibito.name?.trim() || 'Unnamed Koibito',
    avatar: data.koibito.avatar || '💜',
    gender: data.koibito.gender ?? null,
    isPrimary: Boolean(data.koibito.is_primary),
    isConnected: status !== 'offline',
    status,
    battery:
      typeof data.koibito.battery_percent === 'number'
        ? data.koibito.battery_percent
        : 0,
    pairedAt: data.koibito.paired_at || null,
    personalityTraits: Array.isArray(data.personality_traits)
      ? data.personality_traits
          .map((trait) => trait.label?.trim())
          .filter((value): value is string => Boolean(value))
      : [],
    badges: Array.isArray(data.badges) ? data.badges.map(normalizeBadge) : [],
  };
}

export default function KoibitoProfilePage() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const koibitoId = String(id || '');

  const [profile, setProfile] = useState<KoibitoProfileData | null>(null);
  const [loading, setLoading] = useState(true);
  const [settingPrimary, setSettingPrimary] = useState(false);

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

  const loadProfile = useCallback(async () => {
    if (!koibitoId) {
      setProfile(null);
      setLoading(false);
      return;
    }

    try {
      setLoading(true);

      const response = await fetchWithAuth(`/koibitos/${koibitoId}/profile`);

      if (!response.ok) {
        throw new Error(`Failed to load koibito profile: ${response.status}`);
      }

      const data: BackendKoibitoProfileResponse = await response.json();
      const mapped = normalizeProfile(data, koibitoId);

      setProfile(mapped);
    } catch (error) {
      console.log('Failed to load koibito profile:', error);
      setProfile(null);
      Alert.alert('Could not load profile', 'Check backend URL, token, or server.');
    } finally {
      setLoading(false);
    }
  }, [fetchWithAuth, koibitoId]);

  useEffect(() => {
    loadProfile();
  }, [loadProfile]);

  const handleTogglePrimary = async () => {
    if (!koibitoId || settingPrimary) return;

    try {
      setSettingPrimary(true);

      const response = await fetchWithAuth(`/koibitos/${koibitoId}/primary`, {
        method: 'PATCH',
      });

      if (!response.ok) {
        throw new Error(`Failed to set primary koibito: ${response.status}`);
      }

      setProfile((current) =>
        current ? { ...current, isPrimary: true } : current
      );
    } catch (error) {
      console.log('Failed to set primary koibito:', error);
      Alert.alert('Primary update failed', 'Could not crown this Koibito just yet.');
    } finally {
      setSettingPrimary(false);
    }
  };

  return (
    <KoibitoProfileScreen
      koibitoId={koibitoId}
      profile={profile}
      loading={loading}
      settingPrimary={settingPrimary}
      onBack={() => router.back()}
      onEditProfile={(targetKoibitoId) =>
        router.push(`/my-koibito/${targetKoibitoId}/edit` as any)
      }
      onOpenChat={(koibito) =>
        router.push(`/chats/${koibito.id}` as any)
      }
      onTogglePrimary={handleTogglePrimary}
    />
  );
}