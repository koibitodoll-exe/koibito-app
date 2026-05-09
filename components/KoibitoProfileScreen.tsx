import { useTheme } from '@/theme/ThemeContext';

import {
  ArrowLeft,
  Award,
  Battery,
  Edit2,
  Heart,
  Sparkles,
  Star,
} from 'lucide-react-native';
import React, { useMemo } from 'react';
import {
  ActivityIndicator,
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

export type KoibitoGender = 'male' | 'female' | 'non-binary' | null;
export type KoibitoStatus = 'online' | 'sleeping' | 'charging' | 'offline' | string;

export interface KoibitoBadge {
  id: string;
  name: string;
  icon?: string | null;
  description?: string | null;
  colorStart?: string | null;
  colorEnd?: string | null;
}

export interface KoibitoProfileData {
  id: string;
  name: string;
  avatar?: string | null;
  gender?: KoibitoGender;
  isPrimary?: boolean;
  isConnected?: boolean;
  status?: KoibitoStatus;
  battery?: number | null;
  pairedAt?: string | null;
  personalityTraits?: string[];
  badges?: KoibitoBadge[];
}

interface TraitStyle {
  textColor: string;
  backgroundColor: string;
  borderColor: string;
}

interface KoibitoProfileScreenProps {
  koibitoId: string;
  profile: KoibitoProfileData | null;
  loading?: boolean;
  settingPrimary?: boolean;
  onBack: () => void;
  onEditProfile: (koibitoId: string) => void;
  onOpenChat: (koibito: KoibitoProfileData) => void;
  onTogglePrimary?: (koibitoId: string) => Promise<void> | void;
}

const traitColorMap: Record<string, TraitStyle> = {
  Cheerful: { textColor: '#C2410C', backgroundColor: '#FED7AA', borderColor: '#FDBA74' },
  Friendly: { textColor: '#1D4ED8', backgroundColor: '#BFDBFE', borderColor: '#93C5FD' },
  Playful: { textColor: '#BE185D', backgroundColor: '#FBCFE8', borderColor: '#F9A8D4' },
  Caring: { textColor: '#15803D', backgroundColor: '#BBF7D0', borderColor: '#86EFAC' },
  Energetic: { textColor: '#A16207', backgroundColor: '#FEF08A', borderColor: '#FDE047' },
  Loyal: { textColor: '#7E22CE', backgroundColor: '#E9D5FF', borderColor: '#D8B4FE' },
  Creative: { textColor: '#4338CA', backgroundColor: '#C7D2FE', borderColor: '#A5B4FC' },
  Adventurous: { textColor: '#B91C1C', backgroundColor: '#FECACA', borderColor: '#FCA5A5' },
  Warm: { textColor: '#BE123C', backgroundColor: '#FFE4E6', borderColor: '#FDA4AF' },
  Kind: { textColor: '#0F766E', backgroundColor: '#CCFBF1', borderColor: '#99F6E4' },
  Gentle: { textColor: '#0E7490', backgroundColor: '#CFFAFE', borderColor: '#A5F3FC' },
  Passionate: { textColor: '#A21CAF', backgroundColor: '#FAE8FF', borderColor: '#F5D0FE' },
  Thoughtful: { textColor: '#6D28D9', backgroundColor: '#EDE9FE', borderColor: '#DDD6FE' },
  Funny: { textColor: '#B45309', backgroundColor: '#FDE68A', borderColor: '#FCD34D' },
  Smart: { textColor: '#0369A1', backgroundColor: '#BAE6FD', borderColor: '#7DD3FC' },
  Witty: { textColor: '#4D7C0F', backgroundColor: '#D9F99D', borderColor: '#BEF264' },
  Curious: { textColor: '#059669', backgroundColor: '#A7F3D0', borderColor: '#6EE7B7' },
  Brave: { textColor: '#EA580C', backgroundColor: '#FDBA74', borderColor: '#FB923C' },
  Calm: { textColor: '#2563EB', backgroundColor: '#93C5FD', borderColor: '#60A5FA' },
  Patient: { textColor: '#16A34A', backgroundColor: '#86EFAC', borderColor: '#4ADE80' },
  Optimistic: { textColor: '#CA8A04', backgroundColor: '#FDE047', borderColor: '#FACC15' },
  Supportive: { textColor: '#9333EA', backgroundColor: '#D8B4FE', borderColor: '#C084FC' },
  Confident: { textColor: '#DB2777', backgroundColor: '#F9A8D4', borderColor: '#F472B6' },
  Spontaneous: { textColor: '#DC2626', backgroundColor: '#FCA5A5', borderColor: '#F87171' },
  Romantic: { textColor: '#E11D48', backgroundColor: '#FDA4AF', borderColor: '#FB7185' },
  Honest: { textColor: '#0F766E', backgroundColor: '#99F6E4', borderColor: '#5EEAD4' },
  Empathetic: { textColor: '#0891B2', backgroundColor: '#A5F3FC', borderColor: '#67E8F9' },
  Intelligent: { textColor: '#4F46E5', backgroundColor: '#A5B4FC', borderColor: '#818CF8' },
  Humorous: { textColor: '#D97706', backgroundColor: '#FCD34D', borderColor: '#FBBF24' },
  Ambitious: { textColor: '#7C3AED', backgroundColor: '#DDD6FE', borderColor: '#C4B5FD' },
  Charming: { textColor: '#C026D3', backgroundColor: '#F5D0FE', borderColor: '#F0ABFC' },
  Artistic: { textColor: '#0284C7', backgroundColor: '#7DD3FC', borderColor: '#38BDF8' },
  Athletic: { textColor: '#65A30D', backgroundColor: '#BEF264', borderColor: '#A3E635' },
  Bookish: { textColor: '#059669', backgroundColor: '#6EE7B7', borderColor: '#34D399' },
  Musical: { textColor: '#F97316', backgroundColor: '#FFEDD5', borderColor: '#FDBA74' },
  Mysterious: { textColor: '#A855F7', backgroundColor: '#F3E8FF', borderColor: '#D8B4FE' },
  Quirky: { textColor: '#EC4899', backgroundColor: '#FCE7F3', borderColor: '#F9A8D4' },
  Reliable: { textColor: '#3B82F6', backgroundColor: '#DBEAFE', borderColor: '#93C5FD' },
  Sensitive: { textColor: '#F43F5E', backgroundColor: '#FFF1F2', borderColor: '#FDA4AF' },
  Sophisticated: { textColor: '#6366F1', backgroundColor: '#EEF2FF', borderColor: '#A5B4FC' },
  Sweet: { textColor: '#EC4899', backgroundColor: '#FCE7F3', borderColor: '#F9A8D4' },
  Wise: { textColor: '#14B8A6', backgroundColor: '#F0FDFA', borderColor: '#99F6E4' },
  Youthful: { textColor: '#EAB308', backgroundColor: '#FEFCE8', borderColor: '#FDE047' },
  Zen: { textColor: '#22C55E', backgroundColor: '#F0FDF4', borderColor: '#86EFAC' },
  Bold: { textColor: '#EF4444', backgroundColor: '#FEF2F2', borderColor: '#FCA5A5' },
  Dreamy: { textColor: '#8B5CF6', backgroundColor: '#F5F3FF', borderColor: '#C4B5FD' },
  Fierce: { textColor: '#F97316', backgroundColor: '#FFF7ED', borderColor: '#FDBA74' },
  Graceful: { textColor: '#06B6D4', backgroundColor: '#ECFEFF', borderColor: '#A5F3FC' },
  Inspiring: { textColor: '#F59E0B', backgroundColor: '#FFFBEB', borderColor: '#FCD34D' },
  Radiant: { textColor: '#EAB308', backgroundColor: '#FEFCE8', borderColor: '#FDE047' },
};

function getTraitStyle(traitName: string): TraitStyle {
  return (
    traitColorMap[traitName] || {
      textColor: '#374151',
      backgroundColor: '#E5E7EB',
      borderColor: '#D1D5DB',
    }
  );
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

function formatPairedDate(value?: string | null): string {
  if (!value) return 'Unknown';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return 'Unknown';
  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  }).format(date);
}

export default function KoibitoProfileScreen({
  koibitoId,
  profile,
  loading = false,
  settingPrimary = false,
  onBack,
  onEditProfile,
  onOpenChat,
  onTogglePrimary,
}: KoibitoProfileScreenProps) {
  const { theme } = useTheme();
  
  const styles = useMemo(() => createStyles(theme), [theme]);

  const displayTraits = useMemo(() => profile?.personalityTraits ?? [], [profile?.personalityTraits]);
  const badges = useMemo(() => profile?.badges ?? [], [profile?.badges]);
  const battery = profile?.battery ?? 0;
  const statusColors = {
    online: theme.colors.online,
    sleeping: theme.colors.secondary,
    charging: theme.colors.primary,
    offline: theme.colors.mutedForeground,
  } as const;

  const statusColor =
    statusColors[(profile?.status as keyof typeof statusColors) || 'offline'] ||
    statusColors.offline;

  if (loading) {
    return (
      <SafeAreaView style={styles.centeredPage}>
        <ActivityIndicator size="large" color={theme.colors.primary} />
        <Text style={styles.loadingText}>Loading Koibito profile...</Text>
      </SafeAreaView>
    );
  }

  if (!profile) {
    return (
      <SafeAreaView style={styles.centeredPage}>
        <Text style={styles.notFoundTitle}>Koibito Not Found</Text>
        <Pressable onPress={onBack}>
          <Text style={styles.goBackText}>Go Back</Text>
        </Pressable>
      </SafeAreaView>
    );
  }

  const batteryFillColor =
    battery > 60 ? theme.colors.success : battery > 30 ? theme.colors.star : theme.colors.danger;

  const batteryTextColor =
    battery > 60 ? theme.colors.success : battery > 30 ? theme.colors.star : theme.colors.danger;

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <View style={styles.page}>
        <View style={styles.header}>
          <Pressable onPress={onBack} style={styles.iconButton}>
            <ArrowLeft size={20} color={theme.colors.foreground} />
          </Pressable>

          <View style={styles.headerTitleWrap}>
            <Text style={styles.headerTitle}>Koibito Profile</Text>
          </View>
        </View>

        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.contentContainer}>
          <View style={styles.profileCard}>
            <Pressable
              onPress={() => onEditProfile(koibitoId)}
              style={styles.editButton}
              hitSlop={8}
            >
              <Edit2 size={16} color={theme.colors.white || theme.colors.primaryForeground} />
            </Pressable>

            <View style={styles.profileTopRow}>
              <View style={styles.avatarWrap}>
                <View style={styles.avatarCircle}>
                  {isImageUri(profile.avatar) ? (
                    <Image source={{ uri: profile.avatar! }} style={styles.avatarImage} />
                  ) : (
                    <Text style={styles.avatarEmoji}>{profile.avatar || '💜'}</Text>
                  )}
                </View>

                {profile.isConnected ? (
                  <View style={[styles.onlineIndicator, { backgroundColor: statusColor }]} />
                ) : null}
              </View>

              <View style={styles.profileInfoWrap}>
                <View style={styles.nameRow}>
                  <Text style={styles.nameText}>{profile.name}</Text>
                  {profile.isPrimary ? <Star size={18} color={theme.colors.star} fill={theme.colors.star} /> : null}
                  <Text style={styles.genderIcon}>
                    {profile.gender === 'male'
                      ? '♂️'
                      : profile.gender === 'female'
                        ? '♀️'
                        : profile.gender === 'non-binary'
                          ? '⚧'
                          : '○'}
                  </Text>
                </View>

                <Text style={styles.idText}>ID: {profile.id}</Text>

                <View style={styles.statusRow}>
                  <View style={[styles.statusPill, { backgroundColor: statusColor }]}>
                    <Text style={styles.statusPillText}>{profile.status || 'offline'}</Text>
                  </View>
                </View>
              </View>
            </View>

            <View style={styles.statsGrid}>
              <View style={styles.statCardPrimary}>
                <View style={styles.statTitleRow}>
                  <Battery size={16} color={theme.colors.primary} />
                  <Text style={styles.statLabel}>Battery</Text>
                </View>

                <View style={styles.batteryRow}>
                  <View style={styles.batteryShell}>
                    <View style={styles.batteryCap} />
                    <View
                      style={[
                        styles.batteryFill,
                        {
                          width: `${Math.max(0, Math.min(100, battery))}%`,
                          backgroundColor: batteryFillColor,
                        },
                      ]}
                    />
                  </View>

                  <Text style={[styles.batteryPercent, { color: batteryTextColor }]}>
                    {battery}%
                  </Text>
                </View>
              </View>

              <View style={styles.statCardSecondary}>
                <View style={styles.statTitleRow}>
                  <Edit2 size={16} color={theme.colors.secondary} />
                  <Text style={styles.statLabel}>Paired</Text>

                  <Pressable
                    onPress={() => onTogglePrimary?.(koibitoId)}
                    disabled={settingPrimary || profile.isPrimary}
                    style={[
                      styles.primaryStarButton,
                      profile.isPrimary && styles.primaryStarButtonActive,
                      settingPrimary && styles.primaryStarButtonDisabled,
                    ]}
                  >
                    <Star
                      size={14}
                      color={profile.isPrimary ? theme.colors.white : theme.colors.mutedForeground}
                      fill={profile.isPrimary ? theme.colors.white : 'transparent'}
                    />
                  </Pressable>
                </View>

                <Text style={styles.pairedDateText}>{formatPairedDate(profile.pairedAt)}</Text>
              </View>
            </View>
          </View>

          <View style={styles.card}>
            <View style={styles.sectionTitleRow}>
              <Sparkles size={20} color={theme.colors.primary} />
              <Text style={styles.sectionTitle}>Personality</Text>
            </View>

            {displayTraits.length > 0 ? (
              <View style={styles.traitsWrap}>
                {displayTraits.map((traitName) => {
                  const trait = getTraitStyle(traitName);
                  return (
                    <View
                      key={traitName}
                      style={[
                        styles.traitPill,
                        {
                          backgroundColor: trait.backgroundColor,
                          borderColor: trait.borderColor,
                        },
                      ]}
                    >
                      <Text style={[styles.traitPillText, { color: trait.textColor }]}>
                        {traitName}
                      </Text>
                    </View>
                  );
                })}
              </View>
            ) : (
              <Text style={styles.emptyText}>No personality traits yet.</Text>
            )}
          </View>

          <View style={styles.card}>
            <View style={styles.sectionTitleRow}>
              <Award size={20} color={theme.colors.primary} />
              <Text style={styles.sectionTitle}>Badges</Text>
              <Text style={styles.badgeCountText}>{badges.length} earned</Text>
            </View>

            {badges.length > 0 ? (
              <View style={styles.badgesGrid}>
                {badges.map((badge) => (
                  <View key={badge.id} style={styles.badgeCard}>
                    <View
                      style={[
                        styles.badgeOrb,
                        {
                          backgroundColor: badge.colorStart || theme.colors.accent,
                          borderColor: badge.colorEnd || theme.colors.border,
                        },
                      ]}
                    >
                      <Text style={styles.badgeIconText}>{badge.icon || '🏅'}</Text>
                    </View>

                    <Text numberOfLines={2} style={styles.badgeNameText}>
                      {badge.name}
                    </Text>

                    {!!badge.description ? (
                      <Text numberOfLines={3} style={styles.badgeDescriptionText}>
                        {badge.description}
                      </Text>
                    ) : null}
                  </View>
                ))}
              </View>
            ) : (
              <Text style={styles.emptyText}>No badges earned yet.</Text>
            )}
          </View>

          <Pressable onPress={() => onOpenChat(profile)} style={styles.chatButton}>
            <Heart size={18} color={theme.colors.white || theme.colors.primaryForeground} />
            <Text style={styles.chatButtonText}>Chat with {profile.name}</Text>
          </Pressable>

          <View style={styles.bottomSpacer} />
        </ScrollView>
      </View>
    </SafeAreaView>
  );
}

const createStyles = (theme: any) =>
  StyleSheet.create({
    safeArea: { flex: 1, backgroundColor: theme.colors.backgroundSolid || theme.colors.background },
    page: { flex: 1, backgroundColor: theme.colors.backgroundSolid || theme.colors.background },
    centeredPage: {
      flex: 1,
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: theme.colors.backgroundSolid || theme.colors.background,
      paddingHorizontal: 24,
    },
    loadingText: {
      marginTop: 12,
      fontSize: 15,
      color: theme.colors.mutedForeground,
      fontWeight: '600',
    },
    notFoundTitle: {
      fontSize: 24,
      fontWeight: '800',
      color: theme.colors.foreground,
      marginBottom: 8,
    },
    goBackText: {
      fontSize: 15,
      fontWeight: '700',
      color: theme.colors.primary,
    },
    header: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 12,
      paddingHorizontal: 16,
      paddingTop: 8,
      paddingBottom: 14,
      backgroundColor: theme.colors.card,
      borderBottomWidth: StyleSheet.hairlineWidth,
      borderBottomColor: theme.colors.border,
    },
    iconButton: {
      width: 40,
      height: 40,
      borderRadius: 16,
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: theme.colors.softBg,
    },
    headerTitleWrap: { flex: 1 },
    headerTitle: {
      fontSize: 24,
      fontWeight: '900',
      color: theme.colors.foreground,
    },
    contentContainer: {
      paddingHorizontal: 16,
      paddingTop: 20,
      paddingBottom: 190,
      gap: 16,
    },
    profileCard: {
      position: 'relative',
      backgroundColor: theme.colors.card,
      borderRadius: 24,
      padding: 20,
      borderWidth: 1,
      borderColor: theme.colors.border,
      shadowColor: theme.colors.shadowColor,
      shadowOpacity: 0.06,
      shadowRadius: 10,
      shadowOffset: { width: 0, height: 4 },
      elevation: 2,
    },
    editButton: {
      position: 'absolute',
      top: 14,
      right: 14,
      width: 36,
      height: 36,
      borderRadius: 18,
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: theme.colors.primary,
      zIndex: 2,
    },
    profileTopRow: {
      flexDirection: 'row',
      gap: 16,
      marginBottom: 20,
    },
    avatarWrap: { position: 'relative' },
    avatarCircle: {
      width: 96,
      height: 96,
      borderRadius: 48,
      alignItems: 'center',
      justifyContent: 'center',
      overflow: 'hidden',
      borderWidth: 3,
      borderColor: theme.colors.border,
      backgroundColor: theme.colors.softBg,
    },
    avatarImage: { width: '100%', height: '100%' },
    avatarEmoji: { fontSize: 44 },
    onlineIndicator: {
      position: 'absolute',
      right: -2,
      bottom: -2,
      width: 20,
      height: 20,
      borderRadius: 10,
      borderWidth: 3,
      borderColor: theme.colors.card,
    },
    profileInfoWrap: {
      flex: 1,
      paddingRight: 40,
    },
    nameRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 8,
      marginBottom: 8,
      flexWrap: 'wrap',
    },
    nameText: {
      fontSize: 24,
      fontWeight: '900',
      color: theme.colors.foreground,
    },
    genderIcon: { fontSize: 20 },
    idText: {
      fontSize: 12,
      fontWeight: '600',
      color: theme.colors.mutedForeground,
      marginBottom: 12,
    },
    statusRow: {
      flexDirection: 'row',
      flexWrap: 'wrap',
    },
    statusPill: {
      paddingHorizontal: 12,
      paddingVertical: 6,
      borderRadius: 999,
    },
    statusPillText: {
      color: theme.colors.white || theme.colors.primaryForeground,
      fontSize: 12,
      fontWeight: '800',
      textTransform: 'capitalize',
    },
    statsGrid: {
      borderTopWidth: 1,
      borderTopColor: theme.colors.border,
      paddingTop: 16,
      flexDirection: 'row',
      gap: 12,
    },
    statCardPrimary: {
      flex: 1,
      borderRadius: 18,
      padding: 14,
      backgroundColor: theme.colors.softBg,
    },
    statCardSecondary: {
      flex: 1,
      borderRadius: 18,
      padding: 14,
      backgroundColor: theme.colors.softBg || theme.colors.card,
    },
    statTitleRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 8,
      marginBottom: 10,
    },
    statLabel: {
      fontSize: 13,
      fontWeight: '700',
      color: theme.colors.mutedForeground,
    },
    batteryRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 12,
    },
    batteryShell: {
      position: 'relative',
      width: 42,
      height: 20,
      borderWidth: 2,
      borderColor: theme.colors.border,
      borderRadius: 4,
      overflow: 'visible',
    },
    batteryCap: {
      position: 'absolute',
      right: -5,
      top: 4,
      width: 3,
      height: 8,
      borderTopRightRadius: 2,
      borderBottomRightRadius: 2,
      backgroundColor: theme.colors.border,
    },
    batteryFill: {
      height: '100%',
      borderRadius: 2,
    },
    batteryPercent: {
      fontSize: 18,
      fontWeight: '900',
    },
    primaryStarButton: {
      marginLeft: 'auto',
      width: 28,
      height: 28,
      borderRadius: 10,
      backgroundColor: theme.colors.softBg,
      alignItems: 'center',
      justifyContent: 'center',
    },
    primaryStarButtonActive: {
      backgroundColor: theme.colors.star,
    },
    primaryStarButtonDisabled: {
      opacity: 0.6,
    },
    pairedDateText: {
      fontSize: 14,
      fontWeight: '800',
      color: theme.colors.foreground,
    },
    card: {
      backgroundColor: theme.colors.card,
      borderRadius: 24,
      padding: 20,
      borderWidth: 1,
      borderColor: theme.colors.border,
      shadowColor: theme.colors.shadowColor,
      shadowOpacity: 0.06,
      shadowRadius: 10,
      shadowOffset: { width: 0, height: 4 },
      elevation: 2,
    },
    sectionTitleRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 8,
      marginBottom: 14,
    },
    sectionTitle: {
      fontSize: 20,
      fontWeight: '800',
      color: theme.colors.foreground,
    },
    traitsWrap: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: 8,
    },
    traitPill: {
      paddingHorizontal: 14,
      paddingVertical: 9,
      borderRadius: 999,
      borderWidth: 1,
    },
    traitPillText: {
      fontSize: 13,
      fontWeight: '800',
    },
    badgeCountText: {
      marginLeft: 'auto',
      fontSize: 13,
      fontWeight: '700',
      color: theme.colors.mutedForeground,
    },
    badgesGrid: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: 12,
    },
    badgeCard: {
      width: '31%',
      minWidth: 96,
      borderRadius: 18,
      padding: 12,
      borderWidth: 1,
      borderColor: theme.colors.border,
      backgroundColor: theme.colors.card,
      alignItems: 'center',
      minHeight: 148,
    },
    badgeOrb: {
      width: 56,
      height: 56,
      borderRadius: 28,
      alignItems: 'center',
      justifyContent: 'center',
      borderWidth: 2,
      marginBottom: 10,
    },
    badgeIconText: { fontSize: 24 },
    badgeNameText: {
      fontSize: 12,
      fontWeight: '800',
      color: theme.colors.foreground,
      textAlign: 'center',
      marginBottom: 4,
    },
    badgeDescriptionText: {
      fontSize: 11,
      lineHeight: 15,
      color: theme.colors.mutedForeground,
      textAlign: 'center',
    },
    emptyText: {
      fontSize: 14,
      color: theme.colors.mutedForeground,
    },
    chatButton: {
      minHeight: 56,
      borderRadius: 18,
      backgroundColor: theme.colors.primary,
      alignItems: 'center',
      justifyContent: 'center',
      flexDirection: 'row',
      gap: 10,
      paddingHorizontal: 18,
    },
    chatButtonText: {
      color: theme.colors.white || theme.colors.primaryForeground,
      fontSize: 15,
      fontWeight: '800',
    },
    bottomSpacer: { height: 24 },
  });