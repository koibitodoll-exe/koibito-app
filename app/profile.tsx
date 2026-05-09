import { useTheme } from '@/theme/ThemeContext';

import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Clipboard from 'expo-clipboard';
import * as ImagePicker from 'expo-image-picker';
import { Stack } from 'expo-router';
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { ActivityIndicator, Alert, Share, StyleSheet, View } from 'react-native';

import ProfileContent, {
  OwnerPersonaData,
  UserBadge,
  UserProfileData,
} from '../components/profile/ProfileContent';
import { ProfileEmptyContent } from '../components/profile/ProfileEmptyContent';

import { API_BASE_URL } from "../config/api";


type BadgeApiRow = {
  id: number | string;
  label?: string;
  category?: string;
};

type ProfileApiResponse = {
  success: boolean;
  profile: {
    user_id?: number | string;
    display_name?: string;
    avatar?: string | null;
    gender?: string | null;
    birthday?: string | null;
    bio?: string | null;
    profile_visibility?: string;
  } | null;
};

type PersonaApiResponse = {
  success: boolean;
  persona: {
    persona_name?: string | null;
    persona_gender?: string | null;
    persona_birthday?: string | null;
    persona_bio?: string | null;
    likes?: string[];
    dislikes?: string[];
    hobbies?: string[];
  } | null;
};

type SettingsApiResponse = {
  success: boolean;
  settings: {
    hide_profile?: boolean;
    allow_profile_share?: boolean;
    persona_visible_to_koibito?: boolean;
  } | null;
};

type BadgesApiResponse = {
  success: boolean;
  badges: BadgeApiRow[];
};

function joinList(value?: string[] | null) {
  if (!Array.isArray(value) || value.length === 0) return null;
  return value.join(', ');
}

function mapBadgeIcon(category?: string): UserBadge['iconKey'] {
  switch ((category || '').toLowerCase()) {
    case 'special':
    case 'legendary':
      return 'crown';
    case 'love':
    case 'affection':
      return 'heart';
    case 'energy':
    case 'activity':
      return 'zap';
    case 'milestone':
    case 'achievement':
      return 'trophy';
    default:
      return 'star';
  }
}

function mapBadgeColors(category?: string): [string, string] {
  switch ((category || '').toLowerCase()) {
    case 'special':
    case 'legendary':
      return ['#A78BFA', '#8B5CF6'];
    case 'love':
    case 'affection':
      return ['#F472B6', '#EC4899'];
    case 'energy':
    case 'activity':
      return ['#60A5FA', '#2563EB'];
    case 'milestone':
    case 'achievement':
      return ['#FBBF24', '#F59E0B'];
    default:
      return ['#C4B5FD', '#8B5CF6'];
  }
}

async function getToken() {
  return AsyncStorage.getItem('token');
}

async function apiFetch(path: string, options: RequestInit = {}) {
  const token = await getToken();

  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(options.headers || {}),
    },
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data?.message || 'Request failed');
  }

  return data;
}

async function uploadAvatarToBackend(asset: ImagePicker.ImagePickerAsset) {
  const token = await getToken();

  const formData = new FormData();
  formData.append('file', {
    uri: asset.uri,
    name: asset.fileName || `avatar.${asset.mimeType?.split('/')[1] || 'jpg'}`,
    type: asset.mimeType || 'image/jpeg',
  } as any);

  const response = await fetch(`${API_BASE_URL}/user/profile/avatar`, {
    method: 'POST',
    headers: {
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: formData,
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data?.message || 'Avatar upload failed');
  }

  return data?.avatar || data?.profile?.avatar || null;
}

export default function ProfileScreen() {

  const { theme } = useTheme();
  const styles = useMemo(() => createStyles(theme), [theme]);

  const [profile, setProfile] = useState<UserProfileData | null>(null);
  const [loading, setLoading] = useState(true);
  const [canViewOwnerPersona, setCanViewOwnerPersona] = useState(true);
  const [allowProfileShare, setAllowProfileShare] = useState(true);
  const [avatarBusy, setAvatarBusy] = useState(false);

  const profileLink = useMemo(() => {
    const userId = profile?.userId || 'me';
    return `${API_BASE_URL}/user/${userId}/public`;
  }, [profile?.userId]);

  const saveProfileCache = async (nextProfile: UserProfileData | null) => {
    try {
      if (!nextProfile) {
        await AsyncStorage.removeItem('koibito_profile');
        return;
      }
      await AsyncStorage.setItem('koibito_profile', JSON.stringify(nextProfile));
    } catch (error) {
      console.log('Failed to cache profile:', error);
    }
  };

  const loadCachedProfile = async () => {
    try {
      const stored = await AsyncStorage.getItem('koibito_profile');
      if (!stored) return null;
      const parsed = JSON.parse(stored);
      return parsed && typeof parsed === 'object' ? parsed : null;
    } catch (error) {
      console.log('Failed to load cached profile:', error);
      return null;
    }
  };

  const loadProfile = useCallback(async () => {
    try {
      setLoading(true);

      const [profileRes, personaRes, settingsRes, badgesRes] = await Promise.all([
        apiFetch('/user/profile') as Promise<ProfileApiResponse>,
        apiFetch('/user/persona') as Promise<PersonaApiResponse>,
        apiFetch('/user/profile/settings') as Promise<SettingsApiResponse>,
        apiFetch('/user/badges') as Promise<BadgesApiResponse>,
      ]);

      const profileRow = profileRes?.profile;
      const personaRow = personaRes?.persona;
      const settingsRow = settingsRes?.settings;
      const badgeRows = badgesRes?.badges || [];

      if (!profileRow) {
        setProfile(null);
        await saveProfileCache(null);
        return;
      }

      const ownerPersona: OwnerPersonaData | null = personaRow
        ? {
            ownerName: personaRow.persona_name || '',
            ownerGender: personaRow.persona_gender || null,
            ownerBirthday: personaRow.persona_birthday || null,
            ownerBio: personaRow.persona_bio || null,
            ownerLikes: joinList(personaRow.likes),
            ownerDislikes: joinList(personaRow.dislikes),
            ownerHobbies: joinList(personaRow.hobbies),
          }
        : null;

      const badges: UserBadge[] = badgeRows.map((badge) => ({
        id: String(badge.id),
        name: badge.label || 'Badge',
        iconKey: mapBadgeIcon(badge.category),
        colors: mapBadgeColors(badge.category),
      }));

      const mappedProfile: UserProfileData = {
        userId: String(profileRow.user_id || ''),
        displayName: profileRow.display_name || 'User',
        avatar: profileRow.avatar || null,
        gender: profileRow.gender || null,
        birthday: profileRow.birthday || null,
        bio: profileRow.bio || null,
        hideProfile: !!settingsRow?.hide_profile,
        ownerPersona,
        badges,
      };

      setCanViewOwnerPersona(
        settingsRow?.persona_visible_to_koibito !== undefined
          ? !!settingsRow.persona_visible_to_koibito
          : true
      );
      setAllowProfileShare(
        settingsRow?.allow_profile_share !== undefined
          ? !!settingsRow.allow_profile_share
          : true
      );

      setProfile(mappedProfile);
      await saveProfileCache(mappedProfile);
    } catch (error: any) {
      console.log('Failed to load profile from backend:', error);

      const cached = await loadCachedProfile();
      if (cached) {
        setProfile(cached);
      } else {
        setProfile(null);
      }

      Alert.alert('Profile load failed', error?.message || 'Could not load profile.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadProfile();
  }, [loadProfile]);

  const handleToggleProfileVisibility = async (hidden: boolean) => {
    try {
      await apiFetch('/user/profile/settings', {
        method: 'PATCH',
        body: JSON.stringify({
          hide_profile: hidden,
          allow_profile_share: allowProfileShare,
          persona_visible_to_koibito: canViewOwnerPersona,
        }),
      });

      setProfile((prev) => {
        if (!prev) return prev;
        const updated = { ...prev, hideProfile: hidden };
        saveProfileCache(updated);
        return updated;
      });
    } catch (error: any) {
      Alert.alert('Update failed', error?.message || 'Could not update profile visibility.');
      throw error;
    }
  };

  const handlePickProfileAvatar = async () => {
    try {
      const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (!permission.granted) {
        Alert.alert('Permission needed', 'Please allow gallery access to change your profile photo.');
        return;
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.9,
      });

      if (result.canceled || !result.assets?.length) return;

      const selected = result.assets[0];
      setAvatarBusy(true);

      setProfile((prev) => {
        if (!prev) return prev;
        const optimistic = { ...prev, avatar: selected.uri };
        saveProfileCache(optimistic);
        return optimistic;
      });

      const backendAvatarUri = await uploadAvatarToBackend(selected);

      if (backendAvatarUri) {
        setProfile((prev) => {
          if (!prev) return prev;
          const updated = { ...prev, avatar: backendAvatarUri };
          saveProfileCache(updated);
          return updated;
        });
      }
    } catch (error: any) {
      Alert.alert('Avatar update failed', error?.message || 'Could not change profile picture.');
    } finally {
      setAvatarBusy(false);
    }
  };

  const handleEditProfile = () => {
    Alert.alert('Todo', 'Open Edit Profile screen here');
  };

  const handleEditOwnerPersona = () => {
    Alert.alert('Todo', 'Open Edit Persona screen here');
  };

  const handleOpenShare = async () => {
    try {
      await Share.share({
        message: `Connect with ${profile?.displayName || 'me'} on Koibito 💜
${profileLink}`,
        url: profileLink,
        title: `${profile?.displayName || 'Koibito'} profile`,
      });
    } catch (error: any) {
      Alert.alert('Share failed', error?.message || 'Could not open native share.');
    }
  };

  const handleCopyProfileLink = async () => {
    try {
      await Clipboard.setStringAsync(profileLink);
    } catch (error: any) {
      Alert.alert('Copy failed', error?.message || 'Could not copy profile link.');
      throw error;
    }
  };

  const handleDownloadCard = async () => {
    // handled inside ProfileContent via captureRef when no custom saver is supplied
    return;
  };

  return (
  <>
    <Stack.Screen options={{ headerShown: false }} />

    {loading ? (
      <View
        style={{
          flex: 1,
          justifyContent: 'center',
          alignItems: 'center',
          backgroundColor: theme.colors.backgroundSolid || theme.colors.background,
        }}
      >
        <ActivityIndicator size="large" color={theme.colors.primary} />
      </View>
    ) : !profile ? (
      <ProfileEmptyContent />
    ) : (
      <ProfileContent
        profile={profile}
        loading={avatarBusy}
        viewerType="owner"
        canViewOwnerPersona={canViewOwnerPersona}
        onEditProfile={() => Alert.alert('Todo')}
        onEditOwnerPersona={() => Alert.alert('Todo')}
        onToggleProfileVisibility={async () => {}}
        onOpenShare={async () => {}}
        onCopyProfileLink={async () => {}}
        onDownloadCard={async () => {}}
        onChangeAvatar={async () => {}}
        profileLink={profileLink}
      />
    )}
  </>
);
}

const createStyles = (theme: any) =>
  StyleSheet.create({
    screen: {
      flex: 1,
      backgroundColor: theme.colors.backgroundSolid || theme.colors.background,
    },
  });