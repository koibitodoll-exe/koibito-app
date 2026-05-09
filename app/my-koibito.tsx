import AsyncStorage from '@react-native-async-storage/async-storage';
import { Stack, router } from 'expo-router';
import React, { useCallback, useEffect, useMemo } from 'react';
import { ActivityIndicator, Alert, StyleSheet, View } from 'react-native';

import {
  MyKoibitoContent,
  type KoibitoDevice,
} from '../components/my-koibito/MyKoibitoContent';
import { MyKoibitoEmptyContent } from '../components/my-koibito/MyKoibitoEmptyContent';
import { API_BASE_URL } from '../config/api';

import { useTheme } from '@/theme/ThemeContext';


type BackendKoibito = {
  id: string | number;
  name?: string | null;
  avatar?: string | null;
  status?: 'online' | 'sleeping' | 'charging' | 'offline' | null;
  battery_percent?: number | null;
  paired_at?: string | null;
};

function normalizeKoibito(item: BackendKoibito): KoibitoDevice {
  const status = item.status ?? 'offline';

  return {
    id: String(item.id),
    name: item.name?.trim() || 'Unnamed Koibito',
    avatar: item.avatar || '💜',
    battery: typeof item.battery_percent === 'number' ? item.battery_percent : 0,
    status,
    isConnected: status !== 'offline',
    isPrimary: false,
    pairedAt: item.paired_at || new Date().toISOString(),
    gender: 'neutral',
  };
}

export default function MyKoibitoScreen() {
  const { theme } = useTheme();
  const styles = useMemo(() => createStyles(theme), [theme]);

  const [devices, setDevices] = React.useState<KoibitoDevice[] | null>(null);
  const [isLoading, setIsLoading] = React.useState(true);

  // 🔥 NEW STATES
  const [isSearching, setIsSearching] = React.useState(false);
  const [discoveredDevices, setDiscoveredDevices] = React.useState<any[]>([]);

  const fetchWithAuth = useCallback(async (path: string, options: RequestInit = {}) => {
    const token = await AsyncStorage.getItem('auth_token');

    return fetch(`${API_BASE_URL}${path}`, {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...(options.headers || {}),
      },
    });
  }, []);

  const loadDevices = useCallback(async () => {
    try {
      setIsLoading(true);

      const response = await fetchWithAuth('/koibitos');

      if (!response.ok) {
        throw new Error(`Failed to load koibitos: ${response.status}`);
      }

      const data = await response.json();
      const rawList = Array.isArray(data?.koibitos) ? data.koibitos : [];
      setDevices(rawList.map(normalizeKoibito));
    } catch (error) {
      console.log('Failed to load koibitos:', error);
      setDevices([]);
      Alert.alert('Could not load Koibitos', 'Check backend URL, auth token, or server.');
    } finally {
      setIsLoading(false);
    }
  }, [fetchWithAuth]);

  useEffect(() => {
    loadDevices();
  }, [loadDevices]);

  const removeDevice = async (id: string) => {
    try {
      const confirm = await new Promise<boolean>((resolve) => {
        Alert.alert(
          'Unpair Koibito',
          'Are you sure you want to remove this Koibito?',
          [
            { text: 'Cancel', style: 'cancel', onPress: () => resolve(false) },
            { text: 'Remove', style: 'destructive', onPress: () => resolve(true) },
          ]
        );
      });

      if (!confirm) return;

      const res = await fetchWithAuth(`/koibitos/${id}`, {
        method: 'DELETE',
      });

      if (!res.ok) {
        throw new Error('Failed to unpair');
      }

      await loadDevices();
    } catch (err) {
      console.log(err);
      Alert.alert('Error', 'Could not remove Koibito');
    }
  };

  // 🔥 SCAN
  const handleFindKoibito = async () => {
    try {
      setIsSearching(true);
      setDiscoveredDevices([]);

      const startRes = await fetchWithAuth('/pairing/start', {
        method: 'POST',
        body: JSON.stringify({}),
      });

      const startData = await startRes.json();
      if (!startRes.ok) throw new Error(startData?.message || 'Failed to start pairing');

      const sessionId = startData.session_id;
      await AsyncStorage.setItem('pairing_session_id', String(sessionId));

      const devicesRes = await fetchWithAuth(`/pairing/${sessionId}/devices`);
      const devicesData = await devicesRes.json();
      if (!devicesRes.ok) throw new Error(devicesData?.message || 'Failed to find devices');

      setDiscoveredDevices(
        (devicesData.devices || []).map((d: any, index: number) => ({
          id: d.device_id,
          name: d.name || `Koibito ${index + 1}`,
          rssi: null,
          deviceType: 'koibito',
        }))
      );
    } catch (err: any) {
      Alert.alert('Scan failed', err.message || 'Could not scan for Koibito.');
    } finally {
      setIsSearching(false);
    }
  };

  // 🔥 PAIR
  const handlePairDevice = async (deviceId: string) => {
    try {
      const sessionId = await AsyncStorage.getItem('pairing_session_id');

      if (!sessionId) {
        Alert.alert('Missing session', 'Scan again first.');
        return;
      }

      const res = await fetchWithAuth(`/pairing/${sessionId}/claim`, {
        method: 'POST',
        body: JSON.stringify({
          device_id: deviceId,
          app_device_id: 'app-test-001',
          app_name: 'Liv Phone',
        }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data?.message || 'Failed to pair device');

      await AsyncStorage.removeItem('pairing_session_id');
      await loadDevices();
    } catch (err: any) {
      Alert.alert('Pairing failed', err.message || 'Could not pair Koibito.');
    }
  };

  const handlePressDeviceChat = (device: KoibitoDevice) => {
    router.push({
      pathname: '/chats/[id]' as any,
      params: { id: device.id },
    });
  };

  const handlePressDeviceDetails = (device: KoibitoDevice) => {
    router.push(`/my-koibito/${device.id}` as any);
  };

  return (
    <View style={styles.screen}>
      <Stack.Screen options={{ headerShown: false }} />

      {isLoading || devices === null ? (
        <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
          <ActivityIndicator size="large" color={theme.colors.primary} />
        </View>
      ) : devices.length === 0 ? (
        <MyKoibitoEmptyContent />
      ) : (
        <MyKoibitoContent
          devices={devices}
          removeDevice={removeDevice}
          onPressDeviceChat={handlePressDeviceChat}
          onPressDeviceDetails={handlePressDeviceDetails}

        
          discoveredDevices={discoveredDevices}
          isScanning={isSearching}
          onScan={handleFindKoibito}
          onPairDevice={handlePairDevice}
        />
      )}
    </View>
  );
}

const createStyles = (theme: any) =>
  StyleSheet.create({
    screen: {
      flex: 1,
      backgroundColor: theme.colors.backgroundSolid || theme.colors.background,
    },
  });