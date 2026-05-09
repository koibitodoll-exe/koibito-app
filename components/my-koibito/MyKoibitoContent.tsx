import { useTheme } from '@/theme/ThemeContext';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import React, { useMemo, useRef, useState } from 'react';
import {
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';


export type KoibitoDeviceStatus = 'online' | 'sleeping' | 'charging' | 'offline';
export type KoibitoGender = 'male' | 'female' | 'neutral';

export type KoibitoDevice = {
  id: string;
  name: string;
  avatar?: string;
  battery?: number | null;
  status?: KoibitoDeviceStatus | null;
  isConnected?: boolean;
  isPrimary?: boolean;
  pairedAt: string;
  gender?: KoibitoGender | null;
};

export type BluetoothDevice = {
  id: string;
  name: string;
  rssi?: number | null;
  deviceType: 'koibito' | 'other';
};

type Props = {
  devices: KoibitoDevice[];

  removeDevice?: (id: string) => Promise<void> | void;

  discoveredDevices?: BluetoothDevice[];
  isScanning?: boolean;
  onScan?: () => Promise<void> | void;
  onPairDevice?: (deviceId: string) => Promise<void> | void;

  onPressDeviceChat?: (device: KoibitoDevice) => void;
  onPressDeviceDetails?: (device: KoibitoDevice) => void;
};

export function MyKoibitoContent({
  devices,
  removeDevice,
  discoveredDevices = [],
  isScanning = false,
  onScan,
  onPairDevice,
  onPressDeviceChat,
  onPressDeviceDetails,
}: Props) {
  const { theme } = useTheme();
  
  const styles = useMemo(() => createStyles(theme), [theme]);

  const [viewMode, setViewMode] = useState<'cards' | 'list'>('cards');
  const [showBluetoothModal, setShowBluetoothModal] = useState(false);
  const [selectedDevice, setSelectedDevice] = useState<string | null>(null);

  const [showUnpairConfirm, setShowUnpairConfirm] = useState(false);
  const [deviceToUnpair, setDeviceToUnpair] = useState<string | null>(null);
  const [isSubmittingUnpair, setIsSubmittingUnpair] = useState(false);
  const [isSubmittingPair, setIsSubmittingPair] = useState(false);

  const longPressTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const sortedDevices = useMemo(() => {
    return [...devices].sort((a, b) => {
      if (a.isPrimary && !b.isPrimary) return -1;
      if (!a.isPrimary && b.isPrimary) return 1;
      return new Date(b.pairedAt).getTime() - new Date(a.pairedAt).getTime();
    });
  }, [devices]);

  const getGenderIcon = (gender?: KoibitoGender | null) => {
    switch (gender) {
      case 'male':
        return '♂️';
      case 'female':
        return '♀️';
      case 'neutral':
        return '⚧';
      default:
        return '○';
    }
  };

  const getStatusDotColor = (status?: KoibitoDeviceStatus | null) => {
    switch (status) {
      case 'online':
        return theme.colors.success;
      case 'sleeping':
        return theme.colors.secondary;
      case 'charging':
        return theme.colors.star;
      default:
        return theme.colors.mutedForeground;
    }
  };

  const getStatusTextColor = (status?: KoibitoDeviceStatus | null) => {
    switch (status) {
      case 'online':
        return theme.colors.success;
      case 'sleeping':
        return theme.colors.secondary;
      case 'charging':
        return theme.colors.star;
      default:
        return theme.colors.mutedForeground;
    }
  };

  const getBatteryFillColor = (battery: number) => {
    if (battery > 60) return theme.colors.success;
    if (battery > 30) return theme.colors.star;
    return theme.colors.danger;
  };

  const getBatteryTextColor = (battery: number) => {
    if (battery > 60) return theme.colors.success;
    if (battery > 30) return theme.colors.star;
    return theme.colors.danger;
  };

  const normalizeBattery = (battery?: number | null) => {
    if (typeof battery !== 'number' || Number.isNaN(battery)) return 0;
    if (battery < 0) return 0;
    if (battery > 100) return 100;
    return battery;
  };

  const handleLongPressStart = (deviceId: string) => {
    longPressTimerRef.current = setTimeout(() => {
      setDeviceToUnpair(deviceId);
      setShowUnpairConfirm(true);
    }, 900);
  };

  const handleLongPressEnd = () => {
    if (longPressTimerRef.current) {
      clearTimeout(longPressTimerRef.current);
      longPressTimerRef.current = null;
    }
  };

  const handleConfirmUnpair = async () => {
    if (!deviceToUnpair || !removeDevice || isSubmittingUnpair) return;

    try {
      setIsSubmittingUnpair(true);
      await removeDevice(deviceToUnpair);
      setShowUnpairConfirm(false);
      setDeviceToUnpair(null);
    } catch (error) {
      console.log('Failed to unpair device:', error);
    } finally {
      setIsSubmittingUnpair(false);
    }
  };

  const handleScan = async () => {
    try {
      await onScan?.();
      setSelectedDevice(null);
    } catch (error) {
      console.log('Failed to scan for devices:', error);
    }
  };

  const handlePairDevice = async (deviceId: string) => {
    if (!onPairDevice || isSubmittingPair) return;

    try {
      setIsSubmittingPair(true);
      setSelectedDevice(deviceId);
      await onPairDevice(deviceId);
      setShowBluetoothModal(false);
      setSelectedDevice(null);
    } catch (error) {
      console.log('Failed to pair device:', error);
    } finally {
      setIsSubmittingPair(false);
    }
  };

  const handlePressChat = (device: KoibitoDevice) => {
    if (onPressDeviceChat) {
      onPressDeviceChat(device);
      return;
    }

    router.push({
      pathname: '/chats/[id]' as any,
      params: { id: device.id },
    });
  };

  const handlePressDetails = (device: KoibitoDevice) => {
    if (onPressDeviceDetails) {
      onPressDeviceDetails(device);
      return;
    }

    router.push(`/my-koibito/${device.id}` as any);
  };

  return (
    <>
      <ScrollView contentContainerStyle={styles.container} showsVerticalScrollIndicator={false}
      keyboardShouldPersistTaps="handled">
        <View style={styles.header}>
          <View style={styles.headerTop}>
            <Pressable onPress={() => router.push('/' as any)} style={styles.backButton}>
              <Ionicons name="arrow-back" size={20} color={theme.colors.foreground} />
            </Pressable>

            <View style={styles.headerTextWrap}>
              <Text style={styles.headerTitle}>My Koibito</Text>
              <Text style={styles.headerSubtitle}>
                {devices.length} {devices.length === 1 ? 'device' : 'devices'} paired
              </Text>
            </View>

            <View style={styles.viewToggleWrap}>
              <Pressable
                onPress={() => setViewMode('cards')}
                style={[styles.iconButton, viewMode === 'cards' && styles.iconButtonActive]}
              >
                <Ionicons name="grid-outline" size={18} color={theme.colors.foreground} />
              </Pressable>

              <Pressable
                onPress={() => setViewMode('list')}
                style={[styles.iconButton, viewMode === 'list' && styles.iconButtonActive]}
              >
                <Ionicons name="list-outline" size={18} color={theme.colors.foreground} />
              </Pressable>
            </View>
          </View>
        </View>

        <View style={styles.body}>
          {viewMode === 'cards' ? (
            <View style={styles.cardStack}>
              {sortedDevices.map((device) => {
                const battery = normalizeBattery(device.battery);

                return (
                  <Pressable
                    key={device.id}
                    onPressIn={() => handleLongPressStart(device.id)}
                    onPressOut={handleLongPressEnd}
                    style={styles.deviceCard}
                  >
                    <View style={styles.cardTopRow}>
                      <View style={styles.nameWrap}>
                        <Text style={styles.deviceName}>{device.name}</Text>
                        {device.isPrimary && <Ionicons name="star" size={14} color={theme.colors.star} />}
                        <Text style={styles.genderIcon}>{getGenderIcon(device.gender)}</Text>
                      </View>

                      <View style={styles.batteryWrap}>
                        <View style={styles.batteryShell}>
                          <View style={styles.batteryTip} />
                          <View
                            style={[
                              styles.batteryFill,
                              {
                                width: `${battery}%`,
                                backgroundColor: getBatteryFillColor(battery),
                              },
                            ]}
                          />
                          {device.status === 'charging' && (
                            <View style={styles.batteryOverlay}>
                              <Ionicons name="flash" size={10} color={theme.colors.white || theme.colors.primaryForeground} />
                            </View>
                          )}
                        </View>
                        <Text style={[styles.batteryText, { color: getBatteryTextColor(battery) }]}>
                          {battery}%
                        </Text>
                      </View>
                    </View>

                    <View style={styles.cardMiddle}>
                      <View style={styles.avatarWrap}>
                        <View style={styles.avatarCircle}>
                          <Text style={styles.avatarText}>{device.avatar || '💜'}</Text>
                        </View>
                        {device.isConnected && (
                          <View
                            style={[
                              styles.statusBubble,
                              { backgroundColor: getStatusDotColor(device.status) },
                            ]}
                          />
                        )}
                      </View>

                      <View style={styles.infoWrap}>
                        <Text style={styles.idText}>ID: {device.id}</Text>

                        <View style={styles.statusRow}>
                          <View
                            style={[
                              styles.statusDot,
                              { backgroundColor: getStatusDotColor(device.status) },
                            ]}
                          />
                          <Text
                            style={[
                              styles.statusText,
                              { color: getStatusTextColor(device.status) },
                            ]}
                          >
                            {device.status || 'offline'}
                          </Text>
                        </View>

                        <View style={styles.pairedDateWrap}>
                          <Text style={styles.pairedDateText}>
                            Paired on{' '}
                            {new Date(device.pairedAt).toLocaleDateString('en-US', {
                              month: 'short',
                              day: 'numeric',
                              year: 'numeric',
                            })}
                          </Text>
                        </View>
                      </View>
                    </View>

                    <View style={styles.actionRow}>
                      <Pressable
                        onPress={() => handlePressChat(device)}
                        style={styles.primaryAction}
                      >
                        <Text style={styles.primaryActionText}>Chat</Text>
                      </Pressable>

                      <Pressable
                        onPress={() => handlePressDetails(device)}
                        style={styles.secondaryAction}
                      >
                        <Text style={styles.secondaryActionText}>View Details</Text>
                      </Pressable>
                    </View>
                  </Pressable>
                );
              })}
            </View>
          ) : (
            <View style={styles.listStack}>
              {sortedDevices.map((device, index) => {
                const battery = normalizeBattery(device.battery);

                return (
                  <Pressable
                    key={device.id}
                    onPressIn={() => handleLongPressStart(device.id)}
                    onPressOut={handleLongPressEnd}
                    style={styles.listCard}
                  >
                    <View style={styles.listIndexBadge}>
                      <Text style={styles.listIndexText}>{index + 1}</Text>
                    </View>

                    <View style={styles.avatarWrap}>
                      <View style={styles.avatarCircle}>
                        <Text style={styles.avatarText}>{device.avatar || '💜'}</Text>
                      </View>
                      {device.isConnected && (
                        <View
                          style={[
                            styles.statusBubble,
                            { backgroundColor: getStatusDotColor(device.status) },
                          ]}
                        />
                      )}
                    </View>

                    <View style={styles.listInfoWrap}>
                      <View style={styles.nameWrap}>
                        <Text style={styles.listName}>{device.name}</Text>
                        {device.isPrimary && <Ionicons name="star" size={14} color={theme.colors.star} />}
                        <Text style={styles.genderIcon}>{getGenderIcon(device.gender)}</Text>
                      </View>

                      <Text style={styles.idText}>ID: {device.id}</Text>

                      <View style={styles.statusRow}>
                        <View
                          style={[
                            styles.statusDotSmall,
                            { backgroundColor: getStatusDotColor(device.status) },
                          ]}
                        />
                        <Text
                          style={[
                            styles.statusTextSmall,
                            { color: getStatusTextColor(device.status) },
                          ]}
                        >
                          {device.status || 'offline'}
                        </Text>
                      </View>
                    </View>

                    <View style={styles.listBatteryWrap}>
                      <View style={styles.batteryShellSmall}>
                        <View style={styles.batteryTipSmall} />
                        <View
                          style={[
                            styles.batteryFill,
                            {
                              width: `${battery}%`,
                              backgroundColor: getBatteryFillColor(battery),
                            },
                          ]}
                        />
                        {device.status === 'charging' && (
                          <View style={styles.batteryOverlay}>
                            <Ionicons name="flash" size={8} color={theme.colors.white || theme.colors.primaryForeground} />
                          </View>
                        )}
                      </View>
                      <Text
                        style={[styles.batteryTextSmall, { color: getBatteryTextColor(battery) }]}
                      >
                        {battery}%
                      </Text>
                    </View>
                  </Pressable>
                );
              })}
            </View>
          )}
        </View>
      </ScrollView>

      {devices.length > 0 && (
        <View style={styles.floatingButtonWrap}>
          <Pressable onPress={() => setShowBluetoothModal(true)} style={styles.addButton}>
            <Ionicons name="add" size={20} color={theme.colors.white || theme.colors.primaryForeground} />
            <Text style={styles.addButtonText}>Add New Koibito</Text>
          </Pressable>
        </View>
      )}

      <Modal visible={showBluetoothModal} transparent animationType="fade">
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Pair Koibito</Text>
              <Pressable onPress={() => setShowBluetoothModal(false)} style={styles.iconButton}>
                <Ionicons name="close" size={20} color={theme.colors.foreground} />
              </Pressable>
            </View>

            <View style={styles.modalBody}>
              <Pressable onPress={handleScan} style={styles.primaryAction}>
                {isScanning ? (
                  <Ionicons name="sync" size={18} color={theme.colors.white || theme.colors.primaryForeground} />
                ) : (
                  <Ionicons name="bluetooth" size={18} color={theme.colors.white || theme.colors.primaryForeground} />
                )}
                <Text style={styles.primaryActionText}>
                  {isScanning ? 'Scanning...' : 'Scan for Koibito'}
                </Text>
              </Pressable>

              <View style={styles.scanList}>
                {discoveredDevices.map((device) => (
                  <View key={device.id} style={styles.scanItem}>
                    <View style={styles.scanItemLeft}>
                      <Ionicons name="bluetooth" size={16} color={theme.colors.primary} />
                      <Text style={styles.scanItemText}>
                        {device.name}
                        {typeof device.rssi === 'number' ? ` (${device.rssi} dBm)` : ''}
                      </Text>
                    </View>

                    {device.deviceType === 'koibito' && (
                      <Pressable
                        onPress={() => handlePairDevice(device.id)}
                        style={styles.smallPrimaryButton}
                        disabled={isSubmittingPair}
                      >
                        <Ionicons
                          name={
                            selectedDevice === device.id && isSubmittingPair
                              ? 'checkmark-circle'
                              : 'add'
                          }
                          size={16}
                          color={theme.colors.white || theme.colors.primaryForeground}
                        />
                      </Pressable>
                    )}
                  </View>
                ))}
              </View>
            </View>
          </View>
        </View>
      </Modal>

      <Modal visible={showUnpairConfirm} transparent animationType="fade">
        <View style={styles.modalOverlay}>
          <View style={styles.confirmCard}>
            <Text style={styles.confirmTitle}>Unpair Koibito?</Text>
            <Text style={styles.confirmText}>
              This will remove the Koibito from your paired list.
            </Text>

            <View style={styles.confirmActions}>
              <Pressable
                onPress={() => {
                  setShowUnpairConfirm(false);
                  setDeviceToUnpair(null);
                }}
                style={styles.confirmCancel}
              >
                <Text style={styles.confirmCancelText}>Cancel</Text>
              </Pressable>

              <Pressable
                onPress={handleConfirmUnpair}
                style={styles.confirmDanger}
                disabled={isSubmittingUnpair}
              >
                <Text style={styles.confirmDangerText}>
                  {isSubmittingUnpair ? 'Unpairing...' : 'Unpair'}
                </Text>
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>
    </>
  );
}

const createStyles = (theme: any) => StyleSheet.create({
  container: {
    paddingBottom: 210,
    backgroundColor: theme.colors.backgroundSolid || theme.colors.background,
  },

  header: {
    paddingHorizontal: 16,
    paddingTop: 18,
    paddingBottom: 12,
    backgroundColor: theme.colors.card,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.border,
  },

  headerTop: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },

  backButton: {
    width: 40,
    height: 40,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },

  headerTextWrap: {
    flex: 1,
  },

  headerTitle: {
    fontSize: 28,
    fontWeight: '800',
    color: theme.colors.foreground,
  },

  headerSubtitle: {
    fontSize: 13,
    color: theme.colors.mutedForeground,
    marginTop: 2,
  },

  viewToggleWrap: {
    flexDirection: 'row',
    gap: 8,
  },

  iconButton: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: theme.colors.card,
    borderWidth: 1,
    borderColor: theme.colors.border,
    justifyContent: 'center',
    alignItems: 'center',
  },

  iconButtonActive: {
    backgroundColor: theme.colors.softBg,
  },

  body: {
    paddingHorizontal: 16,
    paddingTop: 18,
  },

  cardStack: {
    gap: 16,
  },

  deviceCard: {
    backgroundColor: theme.colors.card,
    borderRadius: 24,
    padding: 18,
    borderWidth: 1,
    borderColor: theme.colors.border,
  },

  cardTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 16,
  },

  nameWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    flexShrink: 1,
  },

  deviceName: {
    fontSize: 18,
    fontWeight: '800',
    color: theme.colors.foreground,
  },

  genderIcon: {
    fontSize: 16,
  },

  batteryWrap: {
    alignItems: 'flex-end',
    gap: 4,
  },

  batteryShell: {
    width: 32,
    height: 16,
    borderWidth: 2,
    borderColor: theme.colors.border,
    borderRadius: 4,
    overflow: 'hidden',
    position: 'relative',
  },

  batteryTip: {
    position: 'absolute',
    right: -4,
    top: 4,
    width: 3,
    height: 6,
    borderTopRightRadius: 2,
    borderBottomRightRadius: 2,
    backgroundColor: theme.colors.border,
  },

  batteryFill: {
    height: '100%',
    borderRadius: 2,
  },

  batteryOverlay: {
    ...StyleSheet.absoluteFillObject,
    justifyContent: 'center',
    alignItems: 'center',
  },

  batteryText: {
    fontSize: 11,
    fontWeight: '700',
  },

  cardMiddle: {
    flexDirection: 'row',
    gap: 14,
    marginBottom: 18,
  },

  avatarWrap: {
    position: 'relative',
  },

  avatarCircle: {
    width: 50,
    height: 50,
    borderRadius: 999,
    backgroundColor: theme.colors.softBg,
    borderWidth: 3,
    borderColor: theme.colors.border,
    justifyContent: 'center',
    alignItems: 'center',
  },

  avatarText: {
    fontSize: 24,
  },

  statusBubble: {
    position: 'absolute',
    right: -2,
    bottom: -2,
    width: 16,
    height: 16,
    borderRadius: 999,
    borderWidth: 2,
    borderColor: theme.colors.card,
  },

  infoWrap: {
    flex: 1,
  },

  idText: {
    fontSize: 11,
    color: theme.colors.mutedForeground,
    marginBottom: 10,
  },

  statusRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 10,
  },

  statusDot: {
    width: 8,
    height: 8,
    borderRadius: 999,
  },

  statusText: {
    fontSize: 13,
    fontWeight: '700',
    textTransform: 'capitalize',
  },

  pairedDateWrap: {
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: theme.colors.border,
  },

  pairedDateText: {
    fontSize: 11,
    color: theme.colors.mutedForeground,
  },

  actionRow: {
    flexDirection: 'row',
    gap: 10,
  },

  primaryAction: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    minHeight: 46,
    borderRadius: 14,
    backgroundColor: theme.colors.primary,
    paddingHorizontal: 16,
  },

  primaryActionText: {
    color: theme.colors.white || theme.colors.primaryForeground,
    fontSize: 14,
    fontWeight: '700',
  },

  secondaryAction: {
    flex: 1,
    minHeight: 46,
    borderRadius: 14,
    borderWidth: 1.5,
    borderColor: theme.colors.border,
    backgroundColor: theme.colors.card,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 16,
  },

  secondaryActionText: {
    fontSize: 14,
    fontWeight: '700',
    color: theme.colors.foreground,
  },

  listStack: {
    gap: 12,
  },

  listCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: theme.colors.card,
    borderRadius: 20,
    padding: 14,
    borderWidth: 1,
    borderColor: theme.colors.border,
  },

  listIndexBadge: {
    width: 32,
    height: 32,
    borderRadius: 12,
    backgroundColor: theme.colors.softBg,
    justifyContent: 'center',
    alignItems: 'center',
  },

  listIndexText: {
    fontSize: 13,
    fontWeight: '800',
    color: theme.colors.primary,
  },

  listInfoWrap: {
    flex: 1,
  },

  listName: {
    fontSize: 15,
    fontWeight: '800',
    color: theme.colors.foreground,
  },

  statusDotSmall: {
    width: 6,
    height: 6,
    borderRadius: 999,
  },

  statusTextSmall: {
    fontSize: 12,
    fontWeight: '700',
    textTransform: 'capitalize',
  },

  listBatteryWrap: {
    alignItems: 'flex-end',
    gap: 4,
  },

  batteryShellSmall: {
    width: 28,
    height: 14,
    borderWidth: 2,
    borderColor: theme.colors.border,
    borderRadius: 4,
    overflow: 'hidden',
    position: 'relative',
  },

  batteryTipSmall: {
    position: 'absolute',
    right: -3,
    top: 4,
    width: 2,
    height: 5,
    backgroundColor: theme.colors.border,
  },

  batteryTextSmall: {
    fontSize: 11,
    fontWeight: '700',
  },

  floatingButtonWrap: {
    position: 'absolute',
    left: 16,
    right: 16,
    bottom: 116,
  },

  addButton: {
    minHeight: 54,
    borderRadius: 18,
    backgroundColor: theme.colors.primary,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 8,
  },

  addButtonText: {
    fontSize: 15,
    fontWeight: '700',
    color: theme.colors.white || theme.colors.primaryForeground,
  },

  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    padding: 16,
  },

  modalCard: {
    backgroundColor: theme.colors.card,
    borderRadius: 24,
    padding: 18,
  },

  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 14,
  },

  modalTitle: {
    fontSize: 22,
    fontWeight: '800',
    color: theme.colors.foreground,
  },

  modalBody: {
    gap: 12,
  },

  scanList: {
    gap: 10,
  },

  scanItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 14,
    backgroundColor: theme.colors.card,
    borderWidth: 1,
    borderColor: theme.colors.border,
    borderRadius: 16,
  },

  scanItemLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    flex: 1,
  },

  scanItemText: {
    fontSize: 13,
    fontWeight: '600',
    color: theme.colors.foreground,
  },

  smallPrimaryButton: {
    width: 34,
    height: 34,
    borderRadius: 12,
    backgroundColor: theme.colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
  },

  confirmCard: {
    backgroundColor: theme.colors.card,
    borderRadius: 24,
    padding: 20,
  },

  confirmTitle: {
    fontSize: 20,
    fontWeight: '800',
    color: theme.colors.foreground,
    marginBottom: 8,
  },

  confirmText: {
    fontSize: 14,
    lineHeight: 20,
    color: theme.colors.mutedForeground,
    marginBottom: 16,
  },

  confirmActions: {
    flexDirection: 'row',
    gap: 10,
  },

  confirmCancel: {
    flex: 1,
    minHeight: 46,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: theme.colors.border,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: theme.colors.card,
  },

  confirmCancelText: {
    fontSize: 14,
    fontWeight: '700',
    color: theme.colors.foreground,
  },

  confirmDanger: {
    flex: 1,
    minHeight: 46,
    borderRadius: 14,
    backgroundColor: theme.colors.danger,
    justifyContent: 'center',
    alignItems: 'center',
  },

  confirmDangerText: {
    fontSize: 14,
    fontWeight: '700',
    color: theme.colors.white || theme.colors.primaryForeground,
  },
});