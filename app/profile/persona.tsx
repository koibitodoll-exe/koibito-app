import EditOwnerPersonaScreen, {
    OwnerPersonaData,
    SaveOwnerPersonaPayload,
} from '@/components/EditOwnerPersonaScreen';
import { router } from 'expo-router';
import React, { useEffect, useState } from 'react';

export default function EditOwnerPersonaPage() {
  const [ownerPersona, setOwnerPersona] = useState<OwnerPersonaData | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    let active = true;

    const load = async () => {
      try {
        // later replace with real backend call for private owner persona
        if (!active) return;

        setOwnerPersona({
          ownerName: '',
          ownerGender: 'Female',
          ownerBirthday: '',
          ownerBio: '',
          ownerLikes: '',
          ownerDislikes: '',
          ownerHobbies: '',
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

  const handleSave = async (payload: SaveOwnerPersonaPayload) => {
    setSaving(true);
    try {
      // later replace with real backend call
      setOwnerPersona({
        ownerName: payload.ownerName,
        ownerGender: payload.ownerGender,
        ownerBirthday: payload.ownerBirthday,
        ownerBio: payload.ownerBio,
        ownerLikes: payload.ownerLikes,
        ownerDislikes: payload.ownerDislikes,
        ownerHobbies: payload.ownerHobbies,
      });

      router.back();
    } finally {
      setSaving(false);
    }
  };

  return (
    <EditOwnerPersonaScreen
      ownerPersona={ownerPersona}
      loading={loading}
      saving={saving}
      onBack={() => router.back()}
      onSave={handleSave}
    />
  );
}