import { useTheme } from '@/theme/ThemeContext';
import * as FileSystem from 'expo-file-system/legacy';
import * as Sharing from 'expo-sharing';
import {
  Camera,
  Check,
  ChevronDown,
  Copy,
  Crown,
  Download,
  Edit2,
  Eye,
  EyeOff,
  Heart,
  Lock,
  MessageCircle,
  Share2,
  Star,
  Trophy,
  User,
  X,
  Zap,
} from 'lucide-react-native';
import React, { useMemo, useRef, useState } from 'react';
import {
  Alert,
  Image,
  Modal,
  Pressable,
  ScrollView,
  Share,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { captureRef } from 'react-native-view-shot';

export type ProfileViewerType = 'owner' | 'public' | 'koibito';

export interface OwnerPersonaData {
  ownerName: string;
  ownerGender?: string | null;
  ownerBirthday?: string | null;
  ownerBio?: string | null;
  ownerLikes?: string | null;
  ownerDislikes?: string | null;
  ownerHobbies?: string | null;
}

export interface UserBadge {
  id: string;
  name: string;
  iconKey: 'crown' | 'heart' | 'star' | 'zap' | 'trophy';
  colors: [string, string];
}

export interface UserProfileData {
  userId: string;
  displayName: string;
  avatar?: string | null;
  gender?: string | null;
  birthday?: string | null;
  bio?: string | null;
  hideProfile?: boolean;
  ownerPersona?: OwnerPersonaData | null;
  badges?: UserBadge[];
}

interface ProfileContentProps {
  profile: UserProfileData | null;
  loading?: boolean;
  viewerType: ProfileViewerType;
  canViewOwnerPersona: boolean;
  onEditProfile: () => void;
  onEditOwnerPersona: () => void;
  onToggleProfileVisibility?: (hidden: boolean) => Promise<void> | void;
  onOpenShare?: () => Promise<void> | void;
  onCopyProfileLink?: () => Promise<void> | void;
  onDownloadCard?: () => Promise<void> | void;
  onChangeAvatar?: () => Promise<void> | void;
  profileLink?: string;
}

const badgeIconMap = {
  crown: Crown,
  heart: Heart,
  star: Star,
  zap: Zap,
  trophy: Trophy,
};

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


export default function ProfileContent({
  profile,
  loading = false,
  viewerType,
  canViewOwnerPersona,
  onEditProfile,
  onEditOwnerPersona,
  onToggleProfileVisibility,
  onOpenShare,
  onCopyProfileLink,
  onDownloadCard,
  onChangeAvatar,
  profileLink,
}: ProfileContentProps) {
  const { theme } = useTheme();
  const styles = useMemo(() => createStyles(theme), [theme]);

  function InfoRow({
    label,
    value,
  }: {
    label: string;
    value?: string | null;
  }) {
    if (!value) return null;

    return (
      <View style={styles.infoRow}>
        <Text style={styles.infoLabel}>{label}:</Text>
        <Text style={styles.infoValue}>{value}</Text>
      </View>
    );
  }

  const [personaExpanded, setPersonaExpanded] = useState(true);
  const [showShareModal, setShowShareModal] = useState(false);
  const [showShareOptions, setShowShareOptions] = useState(false);
  const [copySuccess, setCopySuccess] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);
  const [localHideProfile, setLocalHideProfile] = useState(profile?.hideProfile ?? false);
  const [avatarBusy, setAvatarBusy] = useState(false);
  const profileCardRef = useRef<View>(null);

  const isOwnerView = viewerType === 'owner';
  const isPublicView = viewerType === 'public';

  const effectiveHideProfile = profile?.hideProfile ?? localHideProfile;

  const showPublicProfileContent = !effectiveHideProfile || isOwnerView;

  const showOwnerPersonaSection =
    !!profile?.ownerPersona &&
    canViewOwnerPersona &&
    (viewerType === 'owner' || viewerType === 'koibito');

  const badges = useMemo(() => profile?.badges ?? [], [profile?.badges]);

  const handleToggleVisibility = async () => {
    const nextValue = !effectiveHideProfile;
    setLocalHideProfile(nextValue);
    try {
      await onToggleProfileVisibility?.(nextValue);
    } catch {
      setLocalHideProfile(!nextValue);
      Alert.alert('Update failed', 'Could not update profile visibility.');
    }
  };

  const handleCopyProfileLink = async () => {
    try {
      await onCopyProfileLink?.();
      setCopySuccess(true);
      setTimeout(() => setCopySuccess(false), 2000);
    } catch {
      Alert.alert('Copy failed', 'Could not copy profile link.');
    }
  };

  const handleDownloadProfileCard = async () => {
    try {
      if (onDownloadCard) {
        await onDownloadCard();
      } else if (profileCardRef.current) {
        const uri = await captureRef(profileCardRef, { format: 'png', quality: 1 });
        if (await Sharing.isAvailableAsync()) {
          const filename = `koibito-profile-${(profile?.displayName || 'profile').replace(/[^a-zA-Z0-9]/g, '-')}.png`;
          const dest = `${FileSystem.cacheDirectory}${filename}`;
          await FileSystem.copyAsync({ from: uri, to: dest });
          await Sharing.shareAsync(dest);
        }
      }
      setSaveSuccess(true);
      setTimeout(() => setSaveSuccess(false), 2000);
    } catch {
      Alert.alert('Download failed', 'Could not save profile card.');
    }
  };

  const handleShareProfile = async () => {
    if (onOpenShare) {
      await onOpenShare();
      return;
    }
    if (profileLink) {
      try {
        await Share.share({
          message: `Connect with ${profile?.displayName || 'me'} on Koibito 💜\n${profileLink}`,
          url: profileLink,
          title: `${profile?.displayName || 'Koibito'} profile`,
        });
        return;
      } catch {
        // fall through
      }
    }
    setShowShareOptions(true);
  };

  const handleAvatarPress = async () => {
    if (!isOwnerView || !onChangeAvatar || avatarBusy) return;
    try {
      setAvatarBusy(true);
      await onChangeAvatar();
    } catch {
      Alert.alert('Avatar update failed', 'Could not update profile picture.');
    } finally {
      setAvatarBusy(false);
    }
  };

  if (loading) {
    return (
      <SafeAreaView style={styles.centeredPage}>
        <Text style={styles.loadingText}>Loading profile...</Text>
      </SafeAreaView>
    );
  }

  if (!profile) {
    return (
      <SafeAreaView style={styles.centeredPage}>
        <Text style={styles.loadingText}>Profile not found.</Text>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.page}>
        <ScrollView
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={styles.contentContainer}
        >
          <View style={styles.headerCard}>
            {isOwnerView ? (
              <Pressable
                onPress={handleToggleVisibility}
                style={styles.privacyToggle}
              >
                {effectiveHideProfile ? (
                  <EyeOff size={18} color={theme.colors.primary} />
                ) : (
                  <Eye size={18} color={theme.colors.primary} />
                )}
              </Pressable>
            ) : null}

            <View style={styles.headerGlow} />

            <View style={styles.headerContent}>
              <View style={styles.avatarWrap}>
                <View style={styles.avatarCircle}>
                  {profile.avatar ? (
                    <Image
                      source={{ uri: profile.avatar }}
                      style={styles.avatarImage}
                      resizeMode="cover"
                    />
                  ) : (
                    <User size={42} color={theme.colors.primary} />
                  )}
                </View>

                {isOwnerView ? (
                  <Pressable
                    onPress={handleAvatarPress}
                    style={({ pressed }) => [
                      styles.avatarEditButton,
                      pressed && styles.avatarEditButtonPressed,
                    ]}
                    disabled={avatarBusy}
                    hitSlop={10}
                  >
                    <Camera size={13} color={theme.colors.white || theme.colors.primaryForeground} />
                  </Pressable>
                ) : null}
              </View>

              <Text style={styles.displayName}>{profile.displayName}</Text>
              <Text style={styles.userIdText}>User ID: {profile.userId}</Text>

              {isOwnerView ? (
                <Pressable onPress={onEditProfile} style={styles.editProfileButton}>
                  <Text style={styles.editProfileButtonText}>Edit Profile</Text>
                </Pressable>
              ) : null}
            </View>
          </View>

          <View style={styles.sectionCard}>
            {!showPublicProfileContent && isPublicView ? (
              <View style={styles.hiddenOverlayBox}>
                <EyeOff size={28} color={theme.colors.mutedForeground} />
                <Text style={styles.hiddenOverlayText}>Hidden from others</Text>
              </View>
            ) : (
              <Text style={styles.aboutText}>{profile.bio || 'No bio yet.'}</Text>
            )}
          </View>

          {showOwnerPersonaSection ? (
            <View style={styles.sectionCard}>
              <View style={styles.privateNotice}>
                <Lock size={16} color={theme.colors.primary} />
                <Text style={styles.privateNoticeText}>
                  This owner persona is private and only visible to you and your paired Koibito 💜
                </Text>
              </View>

              <View style={styles.personaHeaderRow}>
                <View style={styles.personaTitleWrap}>
                  <Text style={styles.sectionTitle}>My Persona</Text>

                  {isOwnerView ? (
                    <Pressable onPress={onEditOwnerPersona} style={styles.iconMiniButton}>
                      <Edit2 size={14} color={theme.colors.primary} />
                    </Pressable>
                  ) : null}
                </View>

                <Pressable
                  onPress={() => setPersonaExpanded((prev) => !prev)}
                  style={styles.iconMiniButton}
                >
                  <ChevronDown
                    size={16}
                    color={theme.colors.primary}
                    style={{
                      transform: [{ rotate: personaExpanded ? '180deg' : '0deg' }],
                    }}
                  />
                </Pressable>
              </View>

              {personaExpanded ? (
                <View style={styles.personaContent}>
                  <InfoRow label="Name" value={profile.ownerPersona?.ownerName} />
                  <InfoRow
                    label="Birthday"
                    value={formatBirthday(profile.ownerPersona?.ownerBirthday)}
                  />
                  <InfoRow label="Gender" value={profile.ownerPersona?.ownerGender} />
                  <InfoRow label="Bio" value={profile.ownerPersona?.ownerBio} />
                  <InfoRow label="Likes" value={profile.ownerPersona?.ownerLikes} />
                  <InfoRow label="Dislikes" value={profile.ownerPersona?.ownerDislikes} />
                  <InfoRow label="Hobbies" value={profile.ownerPersona?.ownerHobbies} />
                </View>
              ) : null}
            </View>
          ) : null}

          <View style={styles.sectionCard}>
            {!showPublicProfileContent && isPublicView ? (
              <View style={styles.hiddenOverlayBox}>
                <EyeOff size={28} color={theme.colors.mutedForeground} />
                <Text style={styles.hiddenOverlayText}>Hidden from others</Text>
              </View>
            ) : (
              <>
                <Text style={styles.sectionTitle}>My Badges</Text>
                <View style={styles.badgesGrid}>
                  {badges.map((badge) => {
                    const BadgeIcon = badgeIconMap[badge.iconKey];
                    return (
                      <View key={badge.id} style={styles.badgeCard}>
                        <View
                          style={[
                            styles.badgeIconWrap,
                            {
                              backgroundColor: badge.colors[0],
                              borderColor: badge.colors[1],
                            },
                          ]}
                        >
                          <BadgeIcon size={28} color={theme.colors.white || theme.colors.primaryForeground} />
                        </View>
                        <Text style={styles.badgeName}>{badge.name}</Text>
                      </View>
                    );
                  })}
                </View>
              </>
            )}
          </View>

          {isOwnerView ? (
            <View style={styles.shareButtonWrap}>
              <Pressable
                onPress={() => setShowShareModal(true)}
                style={styles.shareButton}
              >
                <Share2 size={18} color={theme.colors.white || theme.colors.primaryForeground} />
                <Text style={styles.shareButtonText}>Share My Profile</Text>
              </Pressable>
            </View>
          ) : null}

          <View style={styles.bottomSpacer} />
        </ScrollView>

        <Modal visible={showShareModal} transparent animationType="fade">
          <View style={styles.modalBackdrop}>
            <View style={styles.shareModalCard}>
              <View style={styles.modalHeaderRow}>
                <Text style={styles.modalTitle}>Share Profile</Text>
                <Pressable
                  style={styles.closeButton}
                  onPress={() => setShowShareModal(false)}
                >
                  <X size={16} color={theme.colors.mutedForeground} />
                </Pressable>
              </View>

              <View ref={profileCardRef} style={styles.sharePreviewCard}>
                <View style={styles.sharePreviewGlowTop} />
                <View style={styles.sharePreviewGlowBottom} />

                <View style={styles.sharePreviewInner}>
                  <View style={styles.shareBrandRow}>
                    <Heart size={18} color={theme.colors.white || theme.colors.primaryForeground} fill={theme.colors.white || theme.colors.primaryForeground} />
                    <Text style={styles.shareBrandText}>Koibito</Text>
                  </View>

                  <View style={styles.shareProfileRow}>
                    <View style={styles.shareAvatarCircle}>
                      {profile.avatar ? (
                        <Image
                          source={{ uri: profile.avatar }}
                          style={styles.shareAvatarImage}
                          resizeMode="cover"
                        />
                      ) : (
                        <User size={34} color={theme.colors.primary} />
                      )}
                    </View>

                    <View style={styles.shareTextBlock}>
                      <Text style={styles.shareDisplayName}>{profile.displayName}</Text>
                      <View style={styles.shareIdPill}>
                        <Text style={styles.shareIdText}>ID: {profile.userId}</Text>
                      </View>
                    </View>
                  </View>

                  <View style={styles.fakeQrWrap}>
                    <Text style={styles.fakeQrText}>QR</Text>
                  </View>

                  <Text style={styles.scanText}>Scan to connect with me! 💜</Text>
                </View>
              </View>

              <View style={styles.shareActionsGrid}>
                <Pressable onPress={handleShareProfile} style={styles.shareActionButtonBlue}>
                  {copySuccess ? (
                    <>
                      <Check size={16} color={theme.colors.white || theme.colors.primaryForeground} />
                      <Text style={styles.shareActionText}>Shared!</Text>
                    </>
                  ) : (
                    <>
                      <Share2 size={16} color={theme.colors.white || theme.colors.primaryForeground} />
                      <Text style={styles.shareActionText}>Share</Text>
                    </>
                  )}
                </Pressable>

                <Pressable onPress={handleDownloadProfileCard} style={styles.shareActionButtonPink}>
                  {saveSuccess ? (
                    <>
                      <Check size={16} color={theme.colors.white || theme.colors.primaryForeground} />
                      <Text style={styles.shareActionText}>Saved</Text>
                    </>
                  ) : (
                    <>
                      <Download size={16} color={theme.colors.white || theme.colors.primaryForeground} />
                      <Text style={styles.shareActionText}>Save Card</Text>
                    </>
                  )}
                </Pressable>
              </View>

              <Text style={styles.shareFooterText}>
                Share this card with friends to connect on Koibito ✨
              </Text>
            </View>
          </View>
        </Modal>

        <Modal visible={showShareOptions} transparent animationType="fade">
          <View style={styles.modalBackdropBottom}>
            <View style={styles.shareOptionsCard}>
              <View style={styles.modalHeaderRow}>
                <Text style={styles.modalTitle}>Share to...</Text>
                <Pressable
                  style={styles.closeButton}
                  onPress={() => setShowShareOptions(false)}
                >
                  <X size={16} color={theme.colors.mutedForeground} />
                </Pressable>
              </View>

              <View style={styles.socialGrid}>
                <Pressable style={styles.socialCardPink}>
                  <View style={styles.socialIconPink}>
                    <Share2 size={24} color={theme.colors.white || theme.colors.primaryForeground} />
                  </View>
                  <Text style={styles.socialLabel}>Instagram</Text>
                </Pressable>

                <Pressable style={styles.socialCardBlue}>
                  <View style={styles.socialIconBlue}>
                    <X size={24} color={theme.colors.white || theme.colors.primaryForeground} />
                  </View>
                  <Text style={styles.socialLabel}>Twitter</Text>
                </Pressable>

                <Pressable style={styles.socialCardBlue2}>
                  <View style={styles.socialIconBlue2}>
                    <Share2 size={24} color={theme.colors.white || theme.colors.primaryForeground} />
                  </View>
                  <Text style={styles.socialLabel}>Facebook</Text>
                </Pressable>

                <Pressable style={styles.socialCardGreen}>
                  <View style={styles.socialIconGreen}>
                    <MessageCircle size={24} color={theme.colors.white || theme.colors.primaryForeground} />
                  </View>
                  <Text style={styles.socialLabel}>WhatsApp</Text>
                </Pressable>
              </View>

              <Pressable onPress={handleCopyProfileLink} style={styles.copyLinkButton}>
                {copySuccess ? (
                  <>
                    <Check size={16} color={theme.colors.primary} />
                    <Text style={styles.copyLinkTextSuccess}>Link Copied!</Text>
                  </>
                ) : (
                  <>
                    <Copy size={16} color={theme.colors.mutedForeground} />
                    <Text style={styles.copyLinkText}>Copy Link</Text>
                  </>
                )}
              </Pressable>
            </View>
          </View>
        </Modal>
      </View>
    </SafeAreaView>
  );
}

const createStyles = (theme: any) =>
  StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: theme.colors.backgroundSolid || theme.colors.background,
  },
  page: {
    flex: 1,
    backgroundColor: theme.colors.backgroundSolid || theme.colors.background,
  },
  centeredPage: {
    flex: 1,
    backgroundColor: theme.colors.backgroundSolid || theme.colors.background,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 24,
  },
  loadingText: {
    fontSize: 15,
    fontWeight: '600',
    color: theme.colors.mutedForeground,
  },
  contentContainer: {
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 190,
  },
  headerCard: {
    position: 'relative',
    overflow: 'hidden',
    borderRadius: 24,
    paddingHorizontal: 24,
    paddingVertical: 32,
    backgroundColor: theme.colors.primary,
    marginBottom: 20,
  },
  headerGlow: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: theme.colors.softBg || theme.colors.primary,
  },
  privacyToggle: {
    position: 'absolute',
    top: 14,
    right: 14,
    zIndex: 2,
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: theme.colors.card,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: theme.colors.borderGlass,
  },
  headerContent: {
    alignItems: 'center',
    zIndex: 1,
  },
  avatarWrap: {
    position: 'relative',
    width: 96,
    height: 96,
    marginBottom: 16,
  },
  avatarCircle: {
    width: 96,
    height: 96,
    borderRadius: 48,
    backgroundColor: theme.colors.card,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  avatarImage: {
    width: '100%',
    height: '100%',
    borderRadius: 48,
  },
  avatarEditButton: {
    position: 'absolute',
    right: 2,
    bottom: 2,
    width: 26,
    height: 26,
    borderRadius: 13,
    backgroundColor: theme.colors.primary,
    borderWidth: 2,
    borderColor: theme.colors.card,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: theme.colors.foreground,
    shadowOpacity: 0.08,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 2 },
    elevation: 3,
  },
  avatarEditButtonPressed: {
    transform: [{ scale: 0.96 }],
    opacity: 0.92,
  },
  displayName: {
    fontSize: 28,
    fontWeight: '900',
    color: theme.colors.white || theme.colors.primaryForeground,
    marginBottom: 6,
    textAlign: 'center',
  },
  userIdText: {
    fontSize: 13,
    color: theme.colors.primaryForeground,
    marginBottom: 20,
  },
  editProfileButton: {
    paddingHorizontal: 22,
    paddingVertical: 12,
    borderRadius: 14,
    backgroundColor: theme.colors.card,
  },
  editProfileButtonText: {
    color: theme.colors.primary,
    fontWeight: '700',
    fontSize: 15,
  },
  sectionCard: {
    backgroundColor: theme.colors.card,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: theme.colors.border,
    padding: 20,
    marginBottom: 16,
  },
  hiddenOverlayBox: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 14,
  },
  hiddenOverlayText: {
    marginTop: 8,
    fontSize: 13,
    fontWeight: '600',
    color: theme.colors.mutedForeground,
  },
  aboutText: {
    fontSize: 15,
    lineHeight: 24,
    color: theme.colors.mutedForeground,
  },
  privateNotice: {
    marginBottom: 16,
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: 14,
    backgroundColor: theme.colors.softBg,
    borderWidth: 1,
    borderColor: theme.colors.borderGlass,
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 8,
  },
  privateNoticeText: {
    flex: 1,
    fontSize: 12,
    lineHeight: 18,
    color: theme.colors.mutedForeground,
  },
  personaHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  personaTitleWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '800',
    color: theme.colors.foreground,
  },
  iconMiniButton: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: theme.colors.softBg,
    alignItems: 'center',
    justifyContent: 'center',
  },
  personaContent: {
    gap: 14,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
  },
  infoLabel: {
    width: 72,
    fontSize: 13,
    fontWeight: '700',
    color: theme.colors.mutedForeground,
  },
  infoValue: {
    flex: 1,
    fontSize: 13,
    lineHeight: 20,
    color: theme.colors.foreground,
  },
  badgesGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
    marginTop: 14,
  },
  badgeCard: {
    width: '30.5%',
    aspectRatio: 1,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 10,
  },
  badgeIconWrap: {
    width: 64,
    height: 64,
    borderRadius: 32,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8,
    borderWidth: 2,
  },
  badgeName: {
    fontSize: 11,
    textAlign: 'center',
    color: theme.colors.mutedForeground,
    fontWeight: '600',
  },
  shareButtonWrap: {
    paddingTop: 4,
    paddingBottom: 8,
  },
  shareButton: {
    minHeight: 56,
    borderRadius: 18,
    backgroundColor: theme.colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
    gap: 10,
  },
  shareButtonText: {
    color: theme.colors.white || theme.colors.primaryForeground,
    fontSize: 16,
    fontWeight: '800',
  },
  bottomSpacer: {
    height: 24,
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 16,
  },
  modalBackdropBottom: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'flex-end',
    padding: 16,
  },
  shareModalCard: {
    width: '100%',
    maxWidth: 420,
    borderRadius: 24,
    backgroundColor: theme.colors.card,
    padding: 20,
  },
  shareOptionsCard: {
    width: '100%',
    maxWidth: 420,
    alignSelf: 'center',
    borderRadius: 24,
    backgroundColor: theme.colors.card,
    padding: 20,
  },
  modalHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 18,
  },
  modalTitle: {
    fontSize: 22,
    fontWeight: '900',
    color: theme.colors.foreground,
  },
  closeButton: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: theme.colors.softBg,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sharePreviewCard: {
    borderRadius: 24,
    padding: 20,
    backgroundColor: theme.colors.primary,
    overflow: 'hidden',
    marginBottom: 18,
  },
  sharePreviewGlowTop: {
    position: 'absolute',
    top: -10,
    right: -10,
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: theme.colors.softBg,
  },
  sharePreviewGlowBottom: {
    position: 'absolute',
    bottom: -10,
    left: -10,
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: theme.colors.softBg,
  },
  sharePreviewInner: {
    alignItems: 'center',
  },
  shareBrandRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 18,
  },
  shareBrandText: {
    color: theme.colors.white || theme.colors.primaryForeground,
    fontWeight: '800',
    fontSize: 18,
  },
  shareProfileRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    marginBottom: 18,
  },
  shareAvatarCircle: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: theme.colors.card,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 4,
    borderColor: theme.colors.borderGlass,
    overflow: 'hidden',
  },
  shareAvatarImage: {
    width: '100%',
    height: '100%',
    borderRadius: 40,
  },
  shareTextBlock: {
    gap: 8,
  },
  shareDisplayName: {
    fontSize: 20,
    fontWeight: '900',
    color: theme.colors.white || theme.colors.primaryForeground,
  },
  shareIdPill: {
    alignSelf: 'flex-start',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 10,
    backgroundColor: theme.colors.softBg,
  },
  shareIdText: {
    color: theme.colors.primaryForeground,
    fontSize: 12,
    fontWeight: '600',
  },
  fakeQrWrap: {
    width: 140,
    height: 140,
    borderRadius: 18,
    backgroundColor: theme.colors.card,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 14,
  },
  fakeQrText: {
    fontSize: 28,
    fontWeight: '900',
    color: theme.colors.primary,
  },
  scanText: {
    color: theme.colors.primaryForeground,
    fontSize: 14,
    fontWeight: '600',
  },
  shareActionsGrid: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 14,
  },
  shareActionButtonBlue: {
    flex: 1,
    minHeight: 48,
    borderRadius: 14,
    backgroundColor: theme.colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
    gap: 8,
  },
  shareActionButtonPink: {
    flex: 1,
    minHeight: 48,
    borderRadius: 14,
    backgroundColor: theme.colors.secondary,
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
    gap: 8,
  },
  shareActionText: {
    color: theme.colors.white || theme.colors.primaryForeground,
    fontSize: 14,
    fontWeight: '800',
  },
  shareFooterText: {
    textAlign: 'center',
    fontSize: 12,
    color: theme.colors.mutedForeground,
  },
  socialGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
    marginBottom: 16,
  },
  socialCardPink: {
    width: '47%',
    borderRadius: 18,
    padding: 16,
    backgroundColor: theme.colors.softBg,
    borderWidth: 2,
    borderColor: theme.colors.borderGlass,
    alignItems: 'center',
    gap: 10,
  },
  socialCardBlue: {
    width: '47%',
    borderRadius: 18,
    padding: 16,
    backgroundColor: theme.colors.softBg,
    borderWidth: 2,
    borderColor: theme.colors.borderGlass,
    alignItems: 'center',
    gap: 10,
  },
  socialCardBlue2: {
    width: '47%',
    borderRadius: 18,
    padding: 16,
    backgroundColor: theme.colors.softBg,
    borderWidth: 2,
    borderColor: theme.colors.borderGlass,
    alignItems: 'center',
    gap: 10,
  },
  socialCardGreen: {
    width: '47%',
    borderRadius: 18,
    padding: 16,
    backgroundColor: theme.colors.softBg,
    borderWidth: 2,
    borderColor: theme.colors.borderGlass,
    alignItems: 'center',
    gap: 10,
  },
  socialIconPink: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: theme.colors.secondary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  socialIconBlue: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: theme.colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  socialIconBlue2: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: theme.colors.accent,
    alignItems: 'center',
    justifyContent: 'center',
  },
  socialIconGreen: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: theme.colors.success,
    alignItems: 'center',
    justifyContent: 'center',
  },
  socialLabel: {
    fontSize: 14,
    fontWeight: '700',
    color: theme.colors.foreground,
  },
  copyLinkButton: {
    minHeight: 48,
    borderRadius: 14,
    borderWidth: 2,
    borderColor: theme.colors.border,
    backgroundColor: theme.colors.card,
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
    gap: 8,
  },
  copyLinkText: {
    fontSize: 14,
    fontWeight: '700',
    color: theme.colors.mutedForeground,
  },
  copyLinkTextSuccess: {
    fontSize: 14,
    fontWeight: '700',
    color: theme.colors.primary,
  },
});
