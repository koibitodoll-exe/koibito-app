import EditProfileScreen, {
    EditUserProfilePayload,
    UserProfileData,
} from '@/components/EditProfileScreen';
import { router } from 'expo-router';
import React, { useEffect, useState } from 'react';
// import api from '@/lib/api';

export default function EditProfilePage() {
  const [profile, setProfile] = useState<UserProfileData | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    let active = true;

    const load = async () => {
      try {
        // replace with real backend call
        // const res = await api.get('/user/profile');

        if (!active) return;

        setProfile({
          displayName: '',
          gender: 'Female',
          birthday: '',
          bio: '',
        });
      } finally {
        if (active) setLoading(false);
      }
    };

    load();

    return () => {
      active = false;
    };
  }, []);

  const handleSave = async (payload: EditUserProfilePayload) => {
    setSaving(true);
    try {
      // await api.patch('/user/profile', {
      //   display_name: payload.displayName,
      //   gender: payload.gender,
      //   birthday: payload.birthday,
      //   bio: payload.bio,
      // });

      setProfile({
        displayName: payload.displayName,
        gender: payload.gender,
        birthday: payload.birthday,
        bio: payload.bio,
      });

      router.back();
    } finally {
      setSaving(false);
    }
  };

  return (
    <EditProfileScreen
      profile={profile}
      loading={loading}
      saving={saving}
      onBack={() => router.back()}
      onSave={handleSave}
    />
  );
}