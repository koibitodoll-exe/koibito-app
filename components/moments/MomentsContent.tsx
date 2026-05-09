import { useTheme } from '@/theme/ThemeContext';
import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import React, { useEffect, useMemo, useState } from 'react';
import {
  Image,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';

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

type Props = {
  posts: Post[];
  setPosts: React.Dispatch<React.SetStateAction<Post[]>>;
};

const MOMENTS_STORAGE_KEY = 'koibito_moments';
const PROFILE_STORAGE_KEY = 'koibito_user_profile';

type StoredProfile = {
  id?: string;
  userId?: string;
  username?: string;
  name?: string;
  avatar?: string;
};

export function MomentsContent({ posts, setPosts }: Props) {
  const { theme } = useTheme();
  
  const styles = useMemo(() => createStyles(theme), [theme]);

  const [showCreateModal, setShowCreateModal] = useState(false);
  const [newPostType, setNewPostType] = useState<PostType>('text');
  const [newPostContent, setNewPostContent] = useState('');
  const [newPostLink, setNewPostLink] = useState('');
  const [newPostLinkTitle, setNewPostLinkTitle] = useState('');
  const [selectedImagePreview, setSelectedImagePreview] = useState('');
  const [expandedPostId, setExpandedPostId] = useState<string | null>(null);
  const [newComment, setNewComment] = useState('');
  const [loaded, setLoaded] = useState(false);
  const [profile, setProfile] = useState<StoredProfile>({
    userId: '',
    username: 'You',
    avatar: '✨',
  });

  useEffect(() => {
    const loadMomentsData = async () => {
      try {
        const [storedPosts, storedProfile] = await Promise.all([
          AsyncStorage.getItem(MOMENTS_STORAGE_KEY),
          AsyncStorage.getItem(PROFILE_STORAGE_KEY),
        ]);

        const parsedPosts = storedPosts ? JSON.parse(storedPosts) : [];
        const parsedProfile = storedProfile ? JSON.parse(storedProfile) : null;

        setPosts(Array.isArray(parsedPosts) ? parsedPosts : []);

        if (parsedProfile && typeof parsedProfile === 'object') {
          setProfile({
            userId: parsedProfile.userId || parsedProfile.id || '',
            username: parsedProfile.username || parsedProfile.name || 'You',
            avatar: parsedProfile.avatar || '✨',
          });
        }
      } catch (error) {
        console.log('Failed to load moments:', error);
        setPosts([]);
      } finally {
        setLoaded(true);
      }
    };

    loadMomentsData();
  }, [setPosts]);

  const persistPosts = async (updated: Post[]) => {
    try {
      await AsyncStorage.setItem(MOMENTS_STORAGE_KEY, JSON.stringify(updated));
    } catch (error) {
      console.log('Failed to save moments:', error);
    }
  };

  const formatTimestamp = (timestamp: string) => {
    const now = new Date();
    const postTime = new Date(timestamp);
    if (isNaN(postTime.getTime())) return 'Unknown';
    const diffMs = now.getTime() - postTime.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);

    if (diffMins < 1) return 'Just now';
    if (diffMins < 60) return `${diffMins}m ago`;
    if (diffHours < 24) return `${diffHours}h ago`;
    return `${diffDays}d ago`;
  };

  const sortedPosts = useMemo(() => {
    return [...posts].sort((a, b) => {
      const aTime = new Date(a.timestamp).getTime() || 0;
      const bTime = new Date(b.timestamp).getTime() || 0;
      return bTime - aTime;
    });
  }, [posts]);

  const handleLike = async (postId: string) => {
    const updated = posts.map((post) => {
      if (post.id === postId) {
        return {
          ...post,
          isLiked: !post.isLiked,
          likes: post.isLiked ? Math.max(0, post.likes - 1) : post.likes + 1,
        };
      }
      return post;
    });

    setPosts(updated);
    await persistPosts(updated);
  };

  const resetCreateModal = () => {
    setShowCreateModal(false);
    setNewPostContent('');
    setNewPostLink('');
    setNewPostLinkTitle('');
    setSelectedImagePreview('');
    setNewPostType('text');
  };

  const handleCreatePost = async () => {
    if (!newPostContent.trim()) return;

    const newPost: Post = {
      id: Date.now().toString(),
      userId: profile.userId || '',
      userName: profile.username || 'You',
      userAvatar: profile.avatar || '✨',
      timestamp: new Date().toISOString(),
      type: newPostType,
      content: newPostContent.trim(),
      imageUrl: newPostType === 'photo' && selectedImagePreview ? selectedImagePreview : undefined,
      linkUrl: newPostType === 'link' && newPostLink.trim() ? newPostLink.trim() : undefined,
      linkTitle:
        newPostType === 'link' && newPostLinkTitle.trim()
          ? newPostLinkTitle.trim()
          : undefined,
      likes: 0,
      comments: 0,
      isLiked: false,
      commentsList: [],
    };

    const updated = [newPost, ...posts];
    setPosts(updated);
    await persistPosts(updated);
    resetCreateModal();
  };

  const handleCommentPost = async () => {
    if (!newComment.trim() || !expandedPostId) return;

    const newCommentObj: Comment = {
      id: Date.now().toString(),
      userId: profile.userId || '',
      userName: profile.username || 'You',
      userAvatar: profile.avatar || '✨',
      timestamp: new Date().toISOString(),
      content: newComment.trim(),
    };

    const updated = posts.map((post) => {
      if (post.id === expandedPostId) {
        return {
          ...post,
          comments: post.comments + 1,
          commentsList: [...post.commentsList, newCommentObj],
        };
      }
      return post;
    });

    setPosts(updated);
    await persistPosts(updated);
    setExpandedPostId(null);
    setNewComment('');
  };

  return (
    <>
      <View style={styles.headerRow}>
        <Pressable style={styles.createButton} onPress={() => setShowCreateModal(true)}>
          <Ionicons name="add" size={16} color={theme.colors.white || theme.colors.primaryForeground} />
          <Text style={styles.createButtonText}>Create</Text>
        </Pressable>
      </View>

      <ScrollView contentContainerStyle={styles.feedWrap} showsVerticalScrollIndicator={false}
      keyboardShouldPersistTaps="handled">
        {!loaded ? (
          <View style={styles.emptyWrap}>
            <View style={styles.emptyIconWrap}>
              <Ionicons name="hourglass-outline" size={36} color={theme.colors.primary} />
            </View>
            <Text style={styles.emptyTitle}>Loading moments...</Text>
          </View>
        ) : sortedPosts.length === 0 ? (
          <View style={styles.emptyWrap}>
            <View style={styles.emptyIconWrap}>
              <Ionicons name="images-outline" size={36} color={theme.colors.primary} />
            </View>
            <Text style={styles.emptyTitle}>No moments yet</Text>
            <Text style={styles.emptyDesc}>Real posts will appear here when data is available.</Text>
          </View>
        ) : (
          sortedPosts.map((post) => (
            <View key={post.id} style={styles.postCard}>
              <View style={styles.postHeader}>
                <View style={styles.avatarCircle}>
                  <Text style={styles.avatarText}>{post.userAvatar}</Text>
                </View>

                <View style={styles.postHeaderText}>
                  <Text style={styles.postUser}>{post.userName}</Text>
                  <Text style={styles.postTime}>{formatTimestamp(post.timestamp)}</Text>
                </View>
              </View>

              <Text style={styles.postContent}>{post.content}</Text>

              {post.type === 'photo' && !!post.imageUrl && (
                <View style={styles.mediaWrap}>
                  <Image
                    source={{ uri: post.imageUrl }}
                    style={styles.postImage}
                    resizeMode="cover"
                  />
                </View>
              )}

              {post.type === 'link' && !!post.linkUrl && (
                <Pressable style={styles.linkCard}>
                  <Ionicons name="link-outline" size={18} color={theme.colors.accent} />
                  <View style={styles.linkTextWrap}>
                    <Text style={styles.linkTitle}>{post.linkTitle || 'Link'}</Text>
                    <Text style={styles.linkUrl} numberOfLines={1}>
                      {post.linkUrl}
                    </Text>
                  </View>
                </Pressable>
              )}

              <View style={styles.actionsBar}>
                <Pressable
                  onPress={() => handleLike(post.id)}
                  style={styles.actionItem}
                >
                  <Ionicons
                    name={post.isLiked ? 'heart' : 'heart-outline'}
                    size={20}
                    color={post.isLiked ? theme.colors.danger : theme.colors.muted}
                  />
                  <Text style={[styles.actionText, post.isLiked && styles.actionTextLiked]}>
                    {post.likes}
                  </Text>
                </Pressable>

                <Pressable
                  onPress={() =>
                    setExpandedPostId(expandedPostId === post.id ? null : post.id)
                  }
                  style={styles.actionItem}
                >
                  <Ionicons name="chatbubble-outline" size={20} color={theme.colors.muted} />
                  <Text style={styles.actionText}>{post.comments}</Text>
                </Pressable>

                <Pressable style={[styles.actionItem, styles.shareAction]}>
                  <Ionicons name="share-social-outline" size={20} color={theme.colors.muted} />
                </Pressable>
              </View>

              {expandedPostId === post.id && (
                <View style={styles.commentsSection}>
                  <View style={styles.commentsList}>
                    {post.commentsList.map((comment) => (
                      <View key={comment.id} style={styles.commentRow}>
                        <View style={styles.commentAvatar}>
                          <Text style={styles.commentAvatarText}>{comment.userAvatar}</Text>
                        </View>

                        <View style={styles.commentTextWrap}>
                          <Text style={styles.commentUser}>{comment.userName}</Text>
                          <Text style={styles.commentTime}>{formatTimestamp(comment.timestamp)}</Text>
                          <Text style={styles.commentContent}>{comment.content}</Text>
                        </View>
                      </View>
                    ))}
                  </View>

                  <View style={styles.commentInputWrap}>
                    <TextInput
                      value={newComment}
                      onChangeText={setNewComment}
                      placeholder="Add a comment..."
                      placeholderTextColor="#9A90A8"
                      style={styles.commentInput}
                      multiline
                    />

                    <Pressable
                      onPress={handleCommentPost}
                      disabled={!newComment.trim()}
                      style={[
                        styles.postCommentButton,
                        !newComment.trim() && { opacity: 0.5 },
                      ]}
                    >
                      <Ionicons name="send" size={16} color={theme.colors.white || theme.colors.primaryForeground} />
                      <Text style={styles.postCommentButtonText}>Post</Text>
                    </Pressable>
                  </View>
                </View>
              )}
            </View>
          ))
        )}
      </ScrollView>

      <Modal
        visible={showCreateModal}
        transparent
        animationType="fade"
        onRequestClose={resetCreateModal}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Create Moment</Text>
              <Pressable onPress={resetCreateModal} style={styles.closeButton}>
                <Ionicons name="close" size={20} color={theme.colors.foreground} />
              </Pressable>
            </View>

            <View style={styles.typeSelector}>
              {[
                ['text', 'Text', 'document-text-outline'],
                ['photo', 'Photo', 'image-outline'],
                ['link', 'Link', 'link-outline'],
              ].map(([type, label, icon]) => {
                const active = newPostType === type;
                return (
                  <Pressable
                    key={type}
                    onPress={() => setNewPostType(type as PostType)}
                    style={[styles.typeChip, active && styles.typeChipActive]}
                  >
                    <Ionicons
                      name={icon as any}
                      size={16}
                      color={active ? theme.colors.white : theme.colors.foreground}
                    />
                    <Text style={[styles.typeChipText, active && styles.typeChipTextActive]}>
                      {label}
                    </Text>
                  </Pressable>
                );
              })}
            </View>

            <TextInput
              value={newPostContent}
              onChangeText={setNewPostContent}
              placeholder="What's on your mind?"
              placeholderTextColor="#9A90A8"
              style={styles.mainInput}
              multiline
            />

            {newPostType === 'photo' && (
              <View style={styles.photoBox}>
                {selectedImagePreview ? (
                  <View>
                    <Image
                      source={{ uri: selectedImagePreview }}
                      style={styles.previewImage}
                      resizeMode="cover"
                    />
                    <Pressable
                      onPress={() => setSelectedImagePreview('')}
                      style={styles.removeImageButton}
                    >
                      <Ionicons name="close" size={16} color={theme.colors.white || theme.colors.primaryForeground} />
                    </Pressable>
                  </View>
                ) : (
                  <View style={styles.photoPicker}>
                    <Ionicons name="image-outline" size={28} color={theme.colors.accent} />
                    <Text style={styles.photoPickerText}>Photo picker hooks in later</Text>
                  </View>
                )}
              </View>
            )}

            {newPostType === 'link' && (
              <View style={styles.linkInputsWrap}>
                <TextInput
                  value={newPostLinkTitle}
                  onChangeText={setNewPostLinkTitle}
                  placeholder="Link title"
                  placeholderTextColor="#9A90A8"
                  style={styles.linkInput}
                />
                <TextInput
                  value={newPostLink}
                  onChangeText={setNewPostLink}
                  placeholder="https://example.com"
                  placeholderTextColor="#9A90A8"
                  style={styles.linkInput}
                />
              </View>
            )}

            <View style={styles.modalActions}>
              <Pressable onPress={resetCreateModal} style={styles.cancelButton}>
                <Text style={styles.cancelButtonText}>Cancel</Text>
              </Pressable>

              <Pressable
                onPress={handleCreatePost}
                disabled={!newPostContent.trim()}
                style={[
                  styles.submitButton,
                  !newPostContent.trim() && { opacity: 0.5 },
                ]}
              >
                <Ionicons name="send" size={16} color={theme.colors.white || theme.colors.primaryForeground} />
                <Text style={styles.submitButtonText}>Post</Text>
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>
    </>
  );
}

const createStyles = (theme: any) => StyleSheet.create({
  headerRow: {
    alignItems: 'flex-end',
    marginBottom: 14,
  },
  createButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: theme.colors.accent,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 14,
  },
  createButtonText: {
    color: theme.colors.white || theme.colors.primaryForeground,
    fontWeight: '700',
    fontSize: 14,
  },
  feedWrap: {
    paddingBottom: 190,
    gap: 14,
  },
  emptyWrap: {
    alignItems: 'center',
    paddingVertical: 48,
  },
  emptyIconWrap: {
    width: 80,
    height: 80,
    borderRadius: 24,
    backgroundColor: theme.colors.softBg || theme.colors.card,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 14,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: theme.colors.foreground,
    marginBottom: 6,
  },
  emptyDesc: {
    fontSize: 13,
    color: theme.colors.muted,
    textAlign: 'center',
  },
  postCard: {
    backgroundColor: theme.colors.card,
    borderRadius: 28,
    padding: 18,
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  postHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 14,
  },
  avatarCircle: {
    width: 48,
    height: 48,
    borderRadius: 999,
    backgroundColor: theme.colors.softBg || theme.colors.card,
    justifyContent: 'center',
    alignItems: 'center',
  },
  avatarText: {
    fontSize: 24,
  },
  postHeaderText: {
    flex: 1,
  },
  postUser: {
    fontSize: 15,
    fontWeight: '700',
    color: theme.colors.foreground,
  },
  postTime: {
    fontSize: 12,
    color: theme.colors.mutedForeground || theme.colors.muted,
    marginTop: 2,
  },
  postContent: {
    fontSize: 14,
    lineHeight: 20,
    color: theme.colors.foreground,
    marginBottom: 14,
  },
  mediaWrap: {
    marginBottom: 14,
    borderRadius: 18,
    overflow: 'hidden',
  },
  postImage: {
    width: '100%',
    height: 220,
  },
  linkCard: {
    marginBottom: 14,
    padding: 14,
    borderRadius: 18,
    backgroundColor: theme.colors.softBg || theme.colors.card,
    borderWidth: 1,
    borderColor: theme.colors.border,
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
  },
  linkTextWrap: {
    flex: 1,
  },
  linkTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: theme.colors.foreground,
    marginBottom: 2,
  },
  linkUrl: {
    fontSize: 12,
    color: theme.colors.muted,
  },
  actionsBar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 24,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: theme.colors.border,
  },
  actionItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  shareAction: {
    marginLeft: 'auto',
  },
  actionText: {
    fontSize: 13,
    fontWeight: '700',
    color: theme.colors.muted,
  },
  actionTextLiked: {
    color: theme.colors.danger,
  },
  commentsSection: {
    marginTop: 16,
  },
  commentsList: {
    gap: 14,
    maxHeight: 260,
    marginBottom: 14,
  },
  commentRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
  },
  commentAvatar: {
    width: 40,
    height: 40,
    borderRadius: 999,
    backgroundColor: theme.colors.softBg || theme.colors.card,
    justifyContent: 'center',
    alignItems: 'center',
  },
  commentAvatarText: {
    fontSize: 20,
  },
  commentTextWrap: {
    flex: 1,
  },
  commentUser: {
    fontSize: 13,
    fontWeight: '700',
    color: theme.colors.foreground,
  },
  commentTime: {
    fontSize: 11,
    color: theme.colors.mutedForeground || theme.colors.muted,
    marginTop: 1,
  },
  commentContent: {
    fontSize: 13,
    lineHeight: 18,
    color: theme.colors.foreground,
    marginTop: 4,
  },
  commentInputWrap: {
    gap: 10,
  },
  commentInput: {
    width: '100%',
    minHeight: 70,
    borderRadius: 18,
    borderWidth: 1.5,
    borderColor: theme.colors.border,
    backgroundColor: theme.colors.inputBackground || theme.colors.card,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 14,
    color: theme.colors.foreground,
    textAlignVertical: 'top',
  },
  postCommentButton: {
    alignSelf: 'flex-end',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: theme.colors.accent,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 14,
  },
  postCommentButtonText: {
    color: theme.colors.white || theme.colors.primaryForeground,
    fontWeight: '700',
    fontSize: 13,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    padding: 16,
  },
  modalCard: {
    backgroundColor: theme.colors.card,
    borderRadius: 28,
    padding: 20,
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 18,
  },
  modalTitle: {
    fontSize: 22,
    fontWeight: '800',
    color: theme.colors.foreground,
  },
  closeButton: {
    width: 36,
    height: 36,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: theme.colors.softBg || theme.colors.card,
  },
  typeSelector: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 14,
  },
  typeChip: {
    flex: 1,
    minHeight: 42,
    borderRadius: 14,
    borderWidth: 1.5,
    borderColor: theme.colors.border,
    backgroundColor: theme.colors.card,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 6,
  },
  typeChipActive: {
    backgroundColor: theme.colors.accent,
    borderColor: theme.colors.accent,
  },
  typeChipText: {
    fontSize: 13,
    fontWeight: '700',
    color: theme.colors.foreground,
  },
  typeChipTextActive: {
    color: theme.colors.white || theme.colors.primaryForeground,
  },
  mainInput: {
    minHeight: 110,
    borderRadius: 18,
    borderWidth: 1.5,
    borderColor: theme.colors.border,
    backgroundColor: theme.colors.inputBackground || theme.colors.card,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 14,
    color: theme.colors.foreground,
    textAlignVertical: 'top',
    marginBottom: 14,
  },
  photoBox: {
    marginBottom: 14,
  },
  photoPicker: {
    minHeight: 130,
    borderRadius: 18,
    borderWidth: 2,
    borderStyle: 'dashed',
    borderColor: theme.colors.border,
    backgroundColor: theme.colors.softBg || theme.colors.card,
    justifyContent: 'center',
    alignItems: 'center',
    gap: 8,
  },
  photoPickerText: {
    fontSize: 13,
    fontWeight: '700',
    color: theme.colors.foreground,
  },
  previewImage: {
    width: '100%',
    height: 180,
    borderRadius: 18,
  },
  removeImageButton: {
    position: 'absolute',
    top: 8,
    right: 8,
    width: 30,
    height: 30,
    borderRadius: 999,
    backgroundColor: theme.colors.danger,
    justifyContent: 'center',
    alignItems: 'center',
  },
  linkInputsWrap: {
    gap: 10,
    marginBottom: 14,
  },
  linkInput: {
    borderRadius: 16,
    borderWidth: 1.5,
    borderColor: theme.colors.border,
    backgroundColor: theme.colors.inputBackground || theme.colors.card,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 14,
    color: theme.colors.foreground,
  },
  modalActions: {
    flexDirection: 'row',
    gap: 10,
  },
  cancelButton: {
    flex: 1,
    minHeight: 48,
    borderRadius: 16,
    backgroundColor: theme.colors.card,
    borderWidth: 1.5,
    borderColor: theme.colors.border,
    justifyContent: 'center',
    alignItems: 'center',
  },
  cancelButtonText: {
    color: theme.colors.foreground,
    fontSize: 14,
    fontWeight: '700',
  },
  submitButton: {
    flex: 1,
    minHeight: 48,
    borderRadius: 16,
    backgroundColor: theme.colors.accent,
    justifyContent: 'center',
    alignItems: 'center',
    flexDirection: 'row',
    gap: 6,
  },
  submitButtonText: {
    color: theme.colors.white || theme.colors.primaryForeground,
    fontSize: 14,
    fontWeight: '700',
  },
});
