import { useTheme } from '@/theme/ThemeContext';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import React, { useMemo, useState } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';

type Game = {
  id: string;
  title: string;
  description: string;
  icon: keyof typeof Ionicons.glyphMap;
  players: string;
  colors: [string, string];
};

type LobbyMember = {
  id: string;
  name: string;
  avatar: string;
};

type Lobby = {
  id: string;
  gameId: string;
  gameName: string;
  host: string;
  hostAvatar: string;
  members: LobbyMember[];
  maxPlayers: number;
  createdAt: number;
  status: 'waiting' | 'playing';
};

type GameInvite = {
  id: string;
  lobbyId: string;
  gameId: string;
  gameName: string;
  fromUserId: string;
  fromUserName: string;
  fromUserAvatar: string;
  toUserId: string;
  timestamp: number;
  status: 'pending' | 'accepted' | 'declined';
};

export function GamesContent() {
  const { theme } = useTheme();
  
  const styles = useMemo(() => createStyles(theme), [theme]);

  const [currentView, setCurrentView] = useState<'games' | 'lobbies'>('games');

  const currentUser = {
    id: 'user-1',
    name: 'You',
    avatar: '💜',
  };

  const [lobbies] = useState<Lobby[]>([]);
  const [gameInvites] = useState<GameInvite[]>([]);

  const games: Game[] = [
    {
      id: 'tic-tac-toe',
      title: 'Tic Tac Toe',
      description: 'Classic X and O game with your Koibito',
      icon: 'grid-outline',
      players: '2 Players',
      colors: [theme.colors.primary, theme.colors.secondary],
    },
    {
      id: 'truth-or-dare',
      title: 'Truth or Dare',
      description: 'Fun questions and challenges together',
      icon: 'heart-outline',
      players: '2+ Players',
      colors: [theme.colors.secondary, theme.colors.primary],
    },
    {
      id: 'would-you-rather',
      title: 'Would You Rather',
      description: 'Make impossible choices together',
      icon: 'help-outline',
      players: '2+ Players',
      colors: [theme.colors.primary, theme.colors.secondary],
    },
    {
      id: 'love-quiz',
      title: 'Love Quiz',
      description: 'Test how well you know each other',
      icon: 'sparkles-outline',
      players: '2 Players',
      colors: [theme.colors.primary, theme.colors.accent || theme.colors.secondary],
    },
    {
      id: 'memory-match',
      title: 'Memory Match',
      description: 'Classic matching game with cute icons',
      icon: 'flash-outline',
      players: '1+ Players',
      colors: [theme.colors.accent || theme.colors.primary, theme.colors.secondary],
    },
    {
      id: 'reversi',
      title: 'Reversi',
      description: "Strategic board game, flip your opponent's pieces",
      icon: 'ellipse-outline',
      players: '2 Players',
      colors: [theme.colors.foreground, theme.colors.mutedForeground || theme.colors.muted],
    },
    {
      id: 'compatibility',
      title: 'Compatibility Test',
      description: 'Find out your love compatibility score',
      icon: 'people-outline',
      players: '2 Players',
      colors: [theme.colors.primary, theme.colors.secondary],
    },
    {
      id: 'emoji-story',
      title: 'Emoji Story',
      description: 'Create stories together using emojis',
      icon: 'happy-outline',
      players: '2+ Players',
      colors: [theme.colors.accent || theme.colors.secondary, theme.colors.primary],
    },
  ];

  const pendingInvites = useMemo(
    () =>
      gameInvites.filter(
        (inv) => inv.toUserId === currentUser.id && inv.status === 'pending'
      ),
    [gameInvites]
  );

  const userLobbies = useMemo(
    () => lobbies.filter((lobby) => lobby.members.some((m) => m.id === currentUser.id)),
    [lobbies]
  );

  const handlePlayGame = (game: Game) => {
    console.log('Play game:', game.id);
  };

  const handleCreateLobby = (game: Game) => {
    console.log('Create lobby for:', game.id);
  };

  const handleOpenLobby = (lobby: Lobby) => {
    console.log('Open lobby:', lobby.id);
  };

  const handleBrowseGames = () => {
    setCurrentView('games');
  };

  return (
    <ScrollView
      contentContainerStyle={styles.container}
      showsVerticalScrollIndicator={false}
      keyboardShouldPersistTaps="handled"
    >
      {/* Header */}
      <View style={styles.header}>
        <Pressable onPress={() => router.push('/' as any)} style={styles.iconButton}>
          <Ionicons name="arrow-back" size={18} color={theme.colors.foreground} />
        </Pressable>

        <View style={styles.headerCenter}>
          <Text style={styles.headerTitle}>Games</Text>
          <Text style={styles.headerSubtitle}>Play together and have fun 🎮</Text>
        </View>

        <View style={styles.headerBadge}>
          <Ionicons name="game-controller-outline" size={18} color={theme.colors.white || theme.colors.primaryForeground} />
        </View>
      </View>

      <View style={styles.body}>
        {/* Tabs */}
        <View style={styles.tabRow}>
          <Pressable
            onPress={() => setCurrentView('games')}
            style={[
              styles.tabButton,
              currentView === 'games' && styles.tabButtonActive,
            ]}
          >
            <Ionicons
              name="game-controller-outline"
              size={16}
              color={currentView === 'games' ? theme.colors.white || theme.colors.primaryForeground : theme.colors.mutedForeground || theme.colors.muted}
            />
            <Text
              style={[
                styles.tabText,
                currentView === 'games' && styles.tabTextActive,
              ]}
            >
              Games
            </Text>
          </Pressable>

          <Pressable
            onPress={() => setCurrentView('lobbies')}
            style={[
              styles.tabButton,
              currentView === 'lobbies' && styles.tabButtonActive,
            ]}
          >
            <View style={styles.tabInner}>
              <Ionicons
                name="trophy-outline"
                size={16}
                color={currentView === 'lobbies' ? theme.colors.white || theme.colors.primaryForeground : theme.colors.mutedForeground || theme.colors.muted}
              />
              <Text
                style={[
                  styles.tabText,
                  currentView === 'lobbies' && styles.tabTextActive,
                ]}
              >
                Lobbies
              </Text>

              {(pendingInvites.length > 0 || userLobbies.length > 0) && (
                <View style={styles.badgeDot}>
                  <Text style={styles.badgeDotText}>
                    {pendingInvites.length + userLobbies.length}
                  </Text>
                </View>
              )}
            </View>
          </Pressable>
        </View>

        {currentView === 'games' ? (
          <>
            <View style={styles.grid}>
              {games.map((game) => (
                <View key={game.id} style={styles.gameCard}>
                  <View
                    style={[
                      styles.gameIconWrap,
                      { backgroundColor: game.colors[0] },
                    ]}
                  >
                    <Ionicons name={game.icon} size={26} color={theme.colors.white || theme.colors.primaryForeground} />
                  </View>

                  <Text style={styles.gameTitle}>{game.title}</Text>
                  <Text style={styles.gameDesc}>{game.description}</Text>

                  <View style={styles.playersRow}>
                    <Ionicons name="people-outline" size={14} color={theme.colors.mutedForeground || theme.colors.muted} />
                    <Text style={styles.playersText}>{game.players}</Text>
                  </View>

                  <View style={styles.gameActionRow}>
                    <Pressable
                      onPress={() => handlePlayGame(game)}
                      style={styles.playButton}
                    >
                      <Text style={styles.playButtonText}>Play Solo</Text>
                    </Pressable>

                    <Pressable
                      onPress={() => handleCreateLobby(game)}
                      style={styles.lobbyButton}
                    >
                      <Ionicons name="person-add-outline" size={14} color={theme.colors.primary} />
                      <Text style={styles.lobbyButtonText}>Lobby</Text>
                    </Pressable>
                  </View>
                </View>
              ))}
            </View>

            <View style={styles.comingSoonCard}>
              <Ionicons name="sparkles-outline" size={28} color={theme.colors.primary} />
              <Text style={styles.comingSoonTitle}>More Games Coming Soon!</Text>
              <Text style={styles.comingSoonText}>
                We&apos;re adding more fun games for you and your Koibito 💕
              </Text>
            </View>
          </>
        ) : (
          <View style={styles.lobbiesWrap}>
            {pendingInvites.length > 0 && (
              <View style={styles.sectionCard}>
                <Text style={styles.sectionTitle}>
                  Pending Invites ({pendingInvites.length})
                </Text>

                {pendingInvites.map((invite) => (
                  <View key={invite.id} style={styles.inviteCard}>
                    <View style={styles.inviteLeft}>
                      <Text style={styles.inviteAvatar}>{invite.fromUserAvatar}</Text>
                      <View>
                        <Text style={styles.inviteTitle}>
                          {invite.fromUserName} invited you
                        </Text>
                        <Text style={styles.inviteSub}>{invite.gameName}</Text>
                      </View>
                    </View>

                    <View style={styles.inviteActions}>
                      <Pressable style={styles.acceptBtn}>
                        <Ionicons name="checkmark" size={16} color={theme.colors.white || theme.colors.primaryForeground} />
                      </Pressable>
                      <Pressable style={styles.declineBtn}>
                        <Ionicons name="close" size={16} color={theme.colors.mutedForeground || theme.colors.muted} />
                      </Pressable>
                    </View>
                  </View>
                ))}
              </View>
            )}

            {userLobbies.length > 0 && (
              <View style={styles.sectionCard}>
                <Text style={styles.sectionTitle}>
                  Your Lobbies ({userLobbies.length})
                </Text>

                <View style={styles.lobbyList}>
                  {userLobbies.map((lobby) => {
                    const isHost = lobby.host === currentUser.id;

                    return (
                      <View key={lobby.id} style={styles.lobbyCard}>
                        <View style={styles.lobbyTop}>
                          <View>
                            <Text style={styles.lobbyName}>{lobby.gameName}</Text>
                            <Text style={styles.lobbyMeta}>
                              {isHost ? '👑 You are the host' : `Host: ${lobby.hostAvatar}`}
                            </Text>
                          </View>

                          <View style={styles.statusChip}>
                            <Text style={styles.statusChipText}>
                              {lobby.status === 'waiting' ? 'Waiting' : 'Playing'}
                            </Text>
                          </View>
                        </View>

                        <Text style={styles.playersSmall}>
                          Players ({lobby.members.length}/{lobby.maxPlayers})
                        </Text>

                        <View style={styles.memberWrap}>
                          {lobby.members.map((member) => (
                            <View key={member.id} style={styles.memberChip}>
                              <Text style={styles.memberAvatar}>{member.avatar}</Text>
                              <Text style={styles.memberName}>{member.name}</Text>
                            </View>
                          ))}
                        </View>

                        <Pressable
                          onPress={() => handleOpenLobby(lobby)}
                          style={styles.openLobbyButton}
                        >
                          <Text style={styles.openLobbyButtonText}>View Lobby</Text>
                        </Pressable>
                      </View>
                    );
                  })}
                </View>
              </View>
            )}

            {pendingInvites.length === 0 && userLobbies.length === 0 && (
              <View style={styles.emptyCard}>
                <Ionicons name="trophy-outline" size={48} color={theme.colors.primary} />
                <Text style={styles.emptyTitle}>No Lobbies Yet</Text>
                <Text style={styles.emptyText}>
                  Create a game lobby to invite friends and play together! 🎮
                </Text>

                <Pressable onPress={handleBrowseGames} style={styles.browseButton}>
                  <Ionicons name="game-controller-outline" size={14} color={theme.colors.white || theme.colors.primaryForeground} />
                  <Text style={styles.browseButtonText}>Browse Games</Text>
                </Pressable>
              </View>
            )}
          </View>
        )}
      </View>
    </ScrollView>
  );
}


  const createStyles = (theme: any) => StyleSheet.create({
  container: {
    paddingBottom: 190,
    backgroundColor: theme.colors.backgroundSolid || theme.colors.background,
  },
  header: {
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 14,
    backgroundColor: theme.colors.card,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.border,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  iconButton: {
    width: 40,
    height: 40,
    borderRadius: 999,
    backgroundColor: theme.colors.card,
    borderWidth: 1,
    borderColor: theme.colors.border,
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerCenter: {
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: '800',
    color: theme.colors.primary,
  },
  headerSubtitle: {
    marginTop: 2,
    fontSize: 12,
    color: theme.colors.mutedForeground || theme.colors.muted,
  },
  headerBadge: {
    width: 40,
    height: 40,
    borderRadius: 999,
    backgroundColor: theme.colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
  },
  body: {
    paddingHorizontal: 16,
    paddingTop: 16,
  },
  tabRow: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 18,
  },
  tabButton: {
    flex: 1,
    minHeight: 48,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: theme.colors.border,
    backgroundColor: theme.colors.card,
    justifyContent: 'center',
    alignItems: 'center',
  },
  tabButtonActive: {
    backgroundColor: theme.colors.primary,
    borderColor: theme.colors.primary,
  },
  tabInner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  tabText: {
    fontSize: 14,
    fontWeight: '700',
    color: theme.colors.mutedForeground || theme.colors.muted,
  },
  tabTextActive: {
    color: theme.colors.white || theme.colors.primaryForeground,
  },
  badgeDot: {
    minWidth: 18,
    height: 18,
    borderRadius: 999,
    backgroundColor: theme.colors.secondary,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 4,
  },
  badgeDotText: {
    color: theme.colors.white || theme.colors.primaryForeground,
    fontSize: 10,
    fontWeight: '800',
  },
  grid: {
    gap: 14,
  },
  gameCard: {
    backgroundColor: theme.colors.card,
    borderRadius: 24,
    padding: 18,
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  gameIconWrap: {
    width: 56,
    height: 56,
    borderRadius: 18,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 14,
  },
  gameTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: theme.colors.foreground,
    marginBottom: 6,
  },
  gameDesc: {
    fontSize: 13,
    lineHeight: 20,
    color: theme.colors.mutedForeground,
    marginBottom: 10,
  },
  playersRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 14,
  },
  playersText: {
    fontSize: 12,
    color: theme.colors.mutedForeground || theme.colors.muted,
    fontWeight: '600',
  },
  gameActionRow: {
    flexDirection: 'row',
    gap: 10,
  },
  playButton: {
    flex: 1,
    minHeight: 42,
    borderRadius: 14,
    backgroundColor: theme.colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
  },
  playButtonText: {
    color: theme.colors.white || theme.colors.primaryForeground,
    fontSize: 13,
    fontWeight: '700',
  },
  lobbyButton: {
    minHeight: 42,
    borderRadius: 14,
    borderWidth: 1.5,
    borderColor: theme.colors.primary,
    backgroundColor: theme.colors.card,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 14,
    flexDirection: 'row',
    gap: 6,
  },
  lobbyButtonText: {
    color: theme.colors.primary,
    fontSize: 13,
    fontWeight: '700',
  },
  comingSoonCard: {
    marginTop: 18,
    backgroundColor: theme.colors.softBg,
    borderRadius: 24,
    padding: 22,
    borderWidth: 1,
    borderColor: theme.colors.borderGlass,
    alignItems: 'center',
  },
  comingSoonTitle: {
    fontSize: 17,
    fontWeight: '700',
    color: theme.colors.foreground,
    marginTop: 10,
    marginBottom: 6,
  },
  comingSoonText: {
    fontSize: 13,
    lineHeight: 20,
    color: theme.colors.mutedForeground,
    textAlign: 'center',
  },
  lobbiesWrap: {
    gap: 16,
  },
  sectionCard: {
    backgroundColor: theme.colors.card,
    borderRadius: 24,
    padding: 18,
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: theme.colors.foreground,
    marginBottom: 14,
  },
  inviteCard: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 10,
    borderRadius: 18,
    padding: 14,
    backgroundColor: theme.colors.softBg || theme.colors.card,
    borderWidth: 1,
    borderColor: theme.colors.border,
    marginBottom: 10,
  },
  inviteLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    flex: 1,
  },
  inviteAvatar: {
    fontSize: 24,
  },
  inviteTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: theme.colors.foreground,
  },
  inviteSub: {
    fontSize: 12,
    color: theme.colors.mutedForeground || theme.colors.muted,
    marginTop: 2,
  },
  inviteActions: {
    flexDirection: 'row',
    gap: 8,
  },
  acceptBtn: {
    width: 34,
    height: 34,
    borderRadius: 10,
    backgroundColor: theme.colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
  },
  declineBtn: {
    width: 34,
    height: 34,
    borderRadius: 10,
    backgroundColor: theme.colors.card,
    borderWidth: 1,
    borderColor: theme.colors.border,
    justifyContent: 'center',
    alignItems: 'center',
  },
  lobbyList: {
    gap: 12,
  },
  lobbyCard: {
    borderRadius: 20,
    padding: 16,
    backgroundColor: theme.colors.softBg || theme.colors.card,
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  lobbyTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 10,
    marginBottom: 12,
  },
  lobbyName: {
    fontSize: 16,
    fontWeight: '700',
    color: theme.colors.foreground,
  },
  lobbyMeta: {
    fontSize: 12,
    color: theme.colors.mutedForeground || theme.colors.muted,
    marginTop: 3,
  },
  statusChip: {
    borderRadius: 999,
    backgroundColor: theme.colors.selectedBg,
    paddingHorizontal: 10,
    paddingVertical: 6,
    alignSelf: 'flex-start',
  },
  statusChipText: {
    fontSize: 11,
    fontWeight: '700',
    color: theme.colors.primary,
  },
  playersSmall: {
    fontSize: 12,
    color: theme.colors.mutedForeground || theme.colors.muted,
    marginBottom: 10,
  },
  memberWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 14,
  },
  memberChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 7,
    backgroundColor: theme.colors.card,
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  memberAvatar: {
    fontSize: 14,
  },
  memberName: {
    fontSize: 12,
    color: theme.colors.foreground,
    fontWeight: '600',
  },
  openLobbyButton: {
    minHeight: 42,
    borderRadius: 14,
    backgroundColor: theme.colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
  },
  openLobbyButtonText: {
    color: theme.colors.white || theme.colors.primaryForeground,
    fontSize: 13,
    fontWeight: '700',
  },
  emptyCard: {
    backgroundColor: theme.colors.card,
    borderRadius: 28,
    padding: 28,
    borderWidth: 1,
    borderColor: theme.colors.border,
    alignItems: 'center',
  },
  emptyTitle: {
    marginTop: 10,
    fontSize: 18,
    fontWeight: '700',
    color: theme.colors.foreground,
  },
  emptyText: {
    marginTop: 6,
    fontSize: 13,
    lineHeight: 20,
    color: theme.colors.mutedForeground || theme.colors.muted,
    textAlign: 'center',
    marginBottom: 16,
  },
  browseButton: {
    minHeight: 44,
    borderRadius: 14,
    backgroundColor: theme.colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 16,
    flexDirection: 'row',
    gap: 8,
  },
  browseButtonText: {
    color: theme.colors.white || theme.colors.primaryForeground,
    fontSize: 13,
    fontWeight: '700',
  },
});