import AsyncStorage from '@react-native-async-storage/async-storage';
import { useFocusEffect } from '@react-navigation/native';
import React, { useCallback, useMemo, useState } from 'react';
import { ScrollView, StyleSheet, Text } from 'react-native';

import { MomentsContent } from '../../components/moments/MomentsContent';
import { MomentsEmptyContent } from '../../components/moments/MomentsEmptyContent';

import { useTheme } from '@/theme/ThemeContext';


type PostType = 'photo' | 'link' | 'text';

type Comment = {
  id: string;
  userId: string;
  userName: string;
  userAvatar: string;
  timestamp: string;
  content: string;
};

type Post = {
  id: string;
  userId: string;
  userName: string;
  userAvatar: string;
  timestamp: string;
  type: PostType;
  content: string;
  imageUrl?: string;
  linkUrl?: string;
  linkTitle?: string;
  likes: number;
  comments: number;
  isLiked: boolean;
  commentsList: Comment[];
};

const MOMENTS_STORAGE_KEY = 'koibito_moments';

export default function MomentsScreen() {
  const [posts, setPosts] = useState<any[]>([])

  const { theme } = useTheme();
  const styles = useMemo(() => createStyles(theme), [theme]);

  const loadPosts = useCallback(async () => {
    try {
      const stored = await AsyncStorage.getItem(MOMENTS_STORAGE_KEY);

      if (!stored) {
        setPosts([]);
        return;
      }

      const parsed = JSON.parse(stored);
      setPosts(Array.isArray(parsed) ? parsed : []);
    } catch (error) {
      console.log('Failed to load moments:', error);
      try {
        await AsyncStorage.removeItem(MOMENTS_STORAGE_KEY);
      } catch {}
      setPosts([]);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      loadPosts();
    }, [loadPosts])
  );

  if (posts === null) return null;

  const hasPosts = posts.length > 0;

  return (
    <ScrollView
      contentContainerStyle={[
        styles.container,
        { backgroundColor: theme.colors.backgroundSolid || theme.colors.background },
      ]}
      showsVerticalScrollIndicator={false}
      keyboardShouldPersistTaps="handled"
    >
      <Text style={[styles.header, { color: theme.colors.foreground }]}>
        Moments
      </Text>

      {hasPosts ? (
        <MomentsContent posts={posts} setPosts={setPosts} />
      ) : (
        <MomentsEmptyContent />
      )}
    </ScrollView>
  );
}

const createStyles = (theme: any) => StyleSheet.create({
  container: {
    padding: 16,
    paddingBottom: 190,
  },
  header: {
    fontSize: 30,
    fontWeight: '800',
    marginBottom: 14,
  },
});