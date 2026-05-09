import { useTheme } from '@/theme/ThemeContext';


import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { router } from 'expo-router';
import React, { useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Linking,
  PermissionsAndroid,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import WifiManager from 'react-native-wifi-reborn';
import { API_BASE_URL } from "../../config/api";

type WifiNetwork = {
  id: string;
  ssid: string;
  signal: number;
  secured: boolean;
};

type DiscoveredDevice = {
  id: string;
  name: string;
  signal: number;
  claimed?: boolean;
  pairing_mode?: boolean;
};

export function OnboardingContent() {
  const [currentStep, setCurrentStep] = useState(1);

  const [availableNetworks, setAvailableNetworks] = useState<WifiNetwork[]>([]);
  const [isLoadingWifi, setIsLoadingWifi] = useState(false);
  const [wifiError, setWifiError] = useState<string | null>(null);

  const [selectedNetwork, setSelectedNetwork] = useState<WifiNetwork | null>(null);
  const [wifiPassword, setWifiPassword] = useState('');
  const [showWifiPassword, setShowWifiPassword] = useState(false);
  const [isManualEntry, setIsManualEntry] = useState(false);
  const [manualSSID, setManualSSID] = useState('');
  const [manualPassword, setManualPassword] = useState('');
  const [isSavingWifi, setIsSavingWifi] = useState(false);

  const [apiKey, setApiKey] = useState('');
  const [showApiKey, setShowApiKey] = useState(false);
  const [isSavingApiKey, setIsSavingApiKey] = useState(false);

  const [isSearching, setIsSearching] = useState(false);
  const [discoveredDevices, setDiscoveredDevices] = useState<DiscoveredDevice[]>([]);
  const [selectedDevice, setSelectedDevice] = useState<DiscoveredDevice | null>(null);
  const [pairedDeviceId, setPairedDeviceId] = useState<string | null>(null);

  const { theme } = useTheme();
  
  const styles = useMemo(() => createStyles(theme), [theme]);

  useEffect(() => {
    if (currentStep === 1 && !isManualEntry) {
      void loadWifiNetworks();
    }
  }, [currentStep, isManualEntry]);

  const requestWifiPermissions = async (): Promise<boolean> => {
    if (Platform.OS !== 'android') {
      setWifiError('Nearby WiFi scanning is only available on Android.');
      return false;
    }

    try {
      const permissions = [
        PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION,
      ];

      if (Platform.Version >= 33) {
        permissions.push(PermissionsAndroid.PERMISSIONS.NEARBY_WIFI_DEVICES);
      }

      const result = await PermissionsAndroid.requestMultiple(
        permissions as any
      );

      const allGranted = permissions.every(
        (permission) => result[permission] === PermissionsAndroid.RESULTS.GRANTED
      );

      if (!allGranted) {
        setWifiError('WiFi scan permission was denied.');
        return false;
      }

      return true;
    } catch (error) {
      console.log('WiFi permission error:', error);
      setWifiError('Could not request WiFi permissions.');
      return false;
    }
  };

  const mapSignalLevelToPercent = (level: number) => {
    if (level >= -50) return 95;
    if (level >= -60) return 80;
    if (level >= -70) return 65;
    if (level >= -80) return 45;
    return 25;
  };

  const loadWifiNetworks = async () => {
    if (Platform.OS !== 'android') {
      setWifiError('Nearby WiFi scanning is only supported on Android.');
      setAvailableNetworks([]);
      return;
    }

    try {
      setIsLoadingWifi(true);
      setWifiError(null);

      const granted = await requestWifiPermissions();
      if (!granted) {
        setAvailableNetworks([]);
        return;
      }

      const rawList = await WifiManager.reScanAndLoadWifiList();

      const networks: WifiNetwork[] = (rawList || [])
        .filter((item: any) => item?.SSID && item.SSID.trim().length > 0)
        .map((item: any, index: number) => ({
          id: item.BSSID || `${item.SSID}-${index}`,
          ssid: item.SSID,
          signal: mapSignalLevelToPercent(Number(item.level ?? -100)),
          secured: !!item.capabilities && item.capabilities !== '[ESS]',
        }))
        .sort((a, b) => b.signal - a.signal);

      const deduped = networks.filter(
        (network, index, self) =>
          index === self.findIndex((n) => n.ssid === network.ssid)
      );

      setAvailableNetworks(deduped);

      if (deduped.length === 0) {
        setWifiError('No nearby WiFi networks found. Make sure location is ON.');
      }
    } catch (error: any) {
      console.log('WiFi scan failed:', error);
      setAvailableNetworks([]);
      setWifiError(
        error?.message ||
          'WiFi scan failed. Check permissions and make sure location is enabled.'
      );
    } finally {
      setIsLoadingWifi(false);
    }
  };

  const handleWifiContinue = async () => {
    const wifiCredentials = isManualEntry
      ? { ssid: manualSSID.trim(), password: manualPassword }
      : { ssid: selectedNetwork?.ssid || '', password: wifiPassword };

    if (!wifiCredentials.ssid) {
      Alert.alert('Missing WiFi', 'Choose a network or enter one manually.');
      return;
    }

    if (!wifiCredentials.password) {
      Alert.alert('Missing password', 'Enter the WiFi password first.');
      return;
    }

    try {
      setIsSavingWifi(true);

      const token = await AsyncStorage.getItem('auth_token');

      if (!token) {
        Alert.alert('Not signed in', 'Please log in again.');
        return;
      }

      const response = await fetch(`${API_BASE_URL}/connections/wifi`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          ssid: wifiCredentials.ssid,
          password: wifiCredentials.password,
          is_preferred: true,
          queue_connect: true,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data?.message || 'Failed to save WiFi');
      }

      await AsyncStorage.setItem('koibito_wifi_ssid', wifiCredentials.ssid);
      await AsyncStorage.setItem('koibito_wifi_password', wifiCredentials.password);

      setCurrentStep(2);
    } catch (error: any) {
      Alert.alert('WiFi save failed', error.message || 'Could not save WiFi settings.');
    } finally {
      setIsSavingWifi(false);
    }
  };

  const handleApiKeyContinue = async () => {
    if (!apiKey.trim()) {
      Alert.alert('Missing API key', 'Paste your API key first.');
      return;
    }

    try {
      setIsSavingApiKey(true);

      const token = await AsyncStorage.getItem('auth_token');

      if (!token) {
        Alert.alert('Not signed in', 'Please log in again.');
        return;
      }

      const cleanKey = apiKey.trim();

      const response = await fetch(`${API_BASE_URL}/connections/api-key`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          provider: 'openai',
          api_key_encrypted: cleanKey,
          last4: cleanKey.slice(-4),
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data?.message || 'Failed to save API key');
      }


      setCurrentStep(3);
    } catch (error: any) {
      Alert.alert('API key save failed', error.message || 'Could not save API key.');
    } finally {
      setIsSavingApiKey(false);
    }
  };

  const handleFindKoibito = async () => {
  try {
    setIsSearching(true);
    setDiscoveredDevices([]);
    setSelectedDevice(null);

    const token = await AsyncStorage.getItem('auth_token');

    if (!token) {
      Alert.alert('Not signed in', 'Please log in again.');
      return;
    }

    const startRes = await fetch(`${API_BASE_URL}/pairing/start`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({}),
    });

    const startData = await startRes.json();

    if (!startRes.ok) {
      throw new Error(startData?.message || 'Failed to start pairing session');
    }

    const sessionId = startData?.session_id;
    if (!sessionId) {
      throw new Error('Missing pairing session id');
    }

    const devicesRes = await fetch(`${API_BASE_URL}/pairing/${sessionId}/devices`, {
      method: 'GET',
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    const devicesData = await devicesRes.json();

    if (!devicesRes.ok) {
      throw new Error(devicesData?.message || 'Failed to fetch devices');
    }

    const devices: DiscoveredDevice[] = (devicesData?.devices || []).map(
      (device: any, index: number) => ({
        id: device.device_id,
        name:
          typeof device.name === 'string' && device.name.trim().length > 0
            ? device.name
            : `Koibito ${index + 1}`,
        signal: 85,
        claimed: !!device.claimed,
        pairing_mode: !!device.pairing_mode,
      })
    );

    await AsyncStorage.setItem('pairing_session_id', String(sessionId));
    setDiscoveredDevices(devices);

    if (devices.length === 0) {
      Alert.alert('No Koibito found', 'No available Koibito devices are nearby right now.');
    }
  } catch (error: any) {
    Alert.alert('Pairing failed', error?.message || 'Could not find Koibito devices.');
  } finally {
    setIsSearching(false);
  }
};

const handlePairDevice = async (device: DiscoveredDevice) => {
  try {
    setSelectedDevice(device);

    const token = await AsyncStorage.getItem('auth_token');
    const sessionId = await AsyncStorage.getItem('pairing_session_id');

    if (!token) {
      Alert.alert('Not signed in', 'Please log in again.');
      return;
    }

    if (!sessionId) {
      Alert.alert('Missing session', 'Please search for your Koibito again.');
      return;
    }

    const response = await fetch(`${API_BASE_URL}/pairing/${sessionId}/claim`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({
        device_id: device.id,
        app_device_id: 'app-test-001',
        app_name: 'Liv Phone',
      }),
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data?.message || 'Failed to claim device');
    }

    setPairedDeviceId(device.id);

    const newDevice = {
      id: device.id,
      name: device.name,
      pairedAt: new Date().toISOString(),
      isConnected: true,
    };

    await AsyncStorage.setItem('koibito_paired_device', JSON.stringify(newDevice));
    await AsyncStorage.setItem('koibito_setup_complete', 'true');
    await AsyncStorage.removeItem('pairing_session_id');

    setTimeout(() => {
      router.replace('/(tabs)' as any);
    }, 1500);
  } catch (error: any) {
    Alert.alert('Pairing failed', error?.message || 'Could not pair device.');
  }
};

  const getSignalBars = (signal: number) => {
    if (signal >= 80) return 4;
    if (signal >= 60) return 3;
    if (signal >= 40) return 2;
    return 1;
  };

  const canContinueWifi = useMemo(() => {
    if (isManualEntry) return !!manualSSID && !!manualPassword;
    if (!selectedNetwork) return false;
    if (!selectedNetwork.secured) return true;
    return !!wifiPassword;
  }, [isManualEntry, manualSSID, manualPassword, selectedNetwork, wifiPassword]);

  function SignalBars({ bars }: { bars: number }) {
  return (
    <View style={styles.signalBars}>
      {[1, 2, 3, 4].map((bar) => (
        <View
          key={bar}
          style={[
            styles.signalBar,
            { height: 4 + bar * 3 },
            bar <= bars ? styles.signalBarActive : styles.signalBarInactive,
          ]}
        />
      ))}
    </View>
  );
}

  return (
    <KeyboardAvoidingView
      style={{ flex: 1 }}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <ScrollView
        contentContainerStyle={styles.container}
        showsVerticalScrollIndicator={false}
        bounces={false}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.bgGradient} />
        <View style={styles.orbTopLeft} />
        <View style={styles.orbBottomRight} />

        <View style={styles.content}>
          <View style={styles.header}>
            <Text style={styles.title}>
              <Text style={styles.titlePrimary}>Welcome to </Text>
              <Text style={styles.titleSecondary}>Koibito</Text>
            </Text>
            <Text style={styles.subtitle}>
              Let&apos;s get you set up in just a few steps
            </Text>
          </View>

          <View style={styles.stepsRow}>
            {[1, 2, 3].map((step) => (
              <React.Fragment key={step}>
                <View
                  style={[
                    styles.stepCircle,
                    currentStep === step && styles.stepCircleActive,
                    currentStep > step && styles.stepCircleDone,
                  ]}
                >
                  {currentStep > step ? (
                    <Ionicons name="checkmark" size={18} color={theme.colors.white} />
                  ) : (
                    <Text
                      style={[
                        styles.stepCircleText,
                        currentStep === step && styles.stepCircleTextActive,
                      ]}
                    >
                      {step}
                    </Text>
                  )}
                </View>
                {step < 3 && (
                  <View
                    style={[
                      styles.stepLine,
                      currentStep > step && styles.stepLineActive,
                    ]}
                  />
                )}
              </React.Fragment>
            ))}
          </View>

          <View style={styles.card}>
            {currentStep === 1 && (
              <View style={styles.section}>
                <View style={styles.sectionHeader}>
                  <View style={styles.sectionIconWrap}>
                    <Ionicons name="wifi-outline" size={24} color={theme.colors.primary} />
                  </View>
                  <View>
                    <Text style={styles.sectionTitle}>Connect to WiFi</Text>
                    <Text style={styles.sectionSub}>
                      Choose a network or add manually
                    </Text>
                  </View>
                </View>

                {!isManualEntry ? (
                  <>
                    <View style={styles.rowButtons}>
                      <Text style={[styles.label, { flex: 1, marginBottom: 0 }]}>
                        Available Networks
                      </Text>
                      <Pressable onPress={loadWifiNetworks} style={styles.secondaryButton}>
                        {isLoadingWifi ? (
                          <ActivityIndicator color={theme.colors.foreground} />
                        ) : (
                          <Text style={styles.secondaryButtonText}>Refresh</Text>
                        )}
                      </Pressable>
                    </View>

                    {wifiError ? <Text style={styles.helperText}>{wifiError}</Text> : null}

                    {isLoadingWifi ? (
                      <View style={styles.searchingCard}>
                        <ActivityIndicator size="large" color={theme.colors.primary} />
                        <Text style={styles.searchingText}>Scanning nearby WiFi networks...</Text>
                      </View>
                    ) : (
                      <View style={styles.listWrap}>
                        {availableNetworks.map((network) => (
                          <Pressable
                            key={network.id}
                            onPress={() => setSelectedNetwork(network)}
                            style={[
                              styles.networkCard,
                              selectedNetwork?.id === network.id && styles.networkCardActive,
                            ]}
                          >
                            <View style={styles.networkLeft}>
                              <Ionicons name="wifi-outline" size={18} color={theme.colors.primary} />
                              <View>
                                <Text style={styles.networkName}>{network.ssid}</Text>
                                {network.secured && (
                                  <View style={styles.securedRow}>
                                    <Ionicons
                                      name="lock-closed-outline"
                                      size={12}
                                      color={theme.colors.iconMuted || theme.colors.mutedForeground}
                                    />
                                    <Text style={styles.securedText}>Secured</Text>
                                  </View>
                                )}
                              </View>
                            </View>

                            <SignalBars bars={getSignalBars(network.signal)} />
                          </Pressable>
                        ))}
                      </View>
                    )}

                    {selectedNetwork?.secured && (
                      <View>
                        <Text style={styles.label}>Password</Text>
                        <View style={styles.inputWrap}>
                          <Ionicons name="lock-closed-outline" size={18} color={theme.colors.iconMuted || theme.colors.mutedForeground} />
                          <TextInput
                            value={wifiPassword}
                            onChangeText={setWifiPassword}
                            placeholder="Enter WiFi password"
                            placeholderTextColor={theme.colors.placeholder || theme.colors.mutedForeground}
                            secureTextEntry={!showWifiPassword}
                            style={styles.input}
                          />
                          <Pressable onPress={() => setShowWifiPassword(!showWifiPassword)}>
                            <Ionicons
                              name={showWifiPassword ? 'eye-off-outline' : 'eye-outline'}
                              size={18}
                              color={theme.colors.iconMuted || theme.colors.mutedForeground}
                            />
                          </Pressable>
                        </View>
                      </View>
                    )}

                    <Pressable
                      onPress={() => setIsManualEntry(true)}
                      style={styles.manualButton}
                    >
                      <Ionicons name="add-outline" size={18} color={theme.colors.iconMuted || theme.colors.mutedForeground} />
                      <Text style={styles.manualButtonText}>Add network manually</Text>
                    </Pressable>
                  </>
                ) : (
                  <>
                    <View style={styles.fieldWrap}>
                      <Text style={styles.label}>Network Name (SSID)</Text>
                      <View style={styles.inputWrap}>
                        <Ionicons name="wifi-outline" size={18} color={theme.colors.iconMuted || theme.colors.mutedForeground} />
                        <TextInput
                          value={manualSSID}
                          onChangeText={setManualSSID}
                          placeholder="Enter network name"
                          placeholderTextColor={theme.colors.placeholder || theme.colors.mutedForeground}
                          style={styles.input}
                        />
                      </View>
                    </View>

                    <View style={styles.fieldWrap}>
                      <Text style={styles.label}>Password</Text>
                      <View style={styles.inputWrap}>
                        <Ionicons name="lock-closed-outline" size={18} color={theme.colors.iconMuted || theme.colors.mutedForeground} />
                        <TextInput
                          value={manualPassword}
                          onChangeText={setManualPassword}
                          placeholder="Enter password"
                          placeholderTextColor={theme.colors.placeholder || theme.colors.mutedForeground}
                          secureTextEntry={!showWifiPassword}
                          style={styles.input}
                        />
                        <Pressable onPress={() => setShowWifiPassword(!showWifiPassword)}>
                          <Ionicons
                            name={showWifiPassword ? 'eye-off-outline' : 'eye-outline'}
                            size={18}
                            color={theme.colors.iconMuted || theme.colors.mutedForeground}
                          />
                        </Pressable>
                      </View>
                    </View>

                    <Pressable
                      onPress={() => {
                        setIsManualEntry(false);
                        setManualSSID('');
                        setManualPassword('');
                      }}
                    >
                      <Text style={styles.backInline}>← Back to available networks</Text>
                    </Pressable>
                  </>
                )}

                <Pressable
                  onPress={handleWifiContinue}
                  disabled={!canContinueWifi || isSavingWifi}
                  style={[
                    styles.primaryButton,
                    (!canContinueWifi || isSavingWifi) && styles.disabledButton,
                  ]}
                >
                  {isSavingWifi ? (
                    <ActivityIndicator color={theme.colors.white} />
                  ) : (
                    <>
                      <Text style={styles.primaryButtonText}>Continue</Text>
                      <Ionicons name="chevron-forward" size={18} color={theme.colors.white} />
                    </>
                  )}
                </Pressable>
              </View>
            )}

            {currentStep === 2 && (
              <View style={styles.section}>
                <View style={styles.sectionHeader}>
                  <View style={styles.sectionIconWrapSecondary}>
                    <Ionicons name="key-outline" size={24} color={theme.colors.secondary} />
                  </View>
                  <View>
                    <Text style={styles.sectionTitle}>API Key Setup</Text>
                    <Text style={styles.sectionSub}>Connect Koibito to OpenAI</Text>
                  </View>
                </View>

                <View style={styles.infoCard}>
                  <Text style={styles.infoText}>
                    Koibito needs an API key to work. This key will be stored securely
                    on your device and only used to power Koibito&apos;s features.
                  </Text>

                  <View style={styles.infoActions}>
                    <Pressable
                      onPress={() => Linking.openURL('https://platform.openai.com/api-keys')}
                      style={styles.infoPrimaryLink}
                    >
                      <Text style={styles.infoPrimaryLinkText}>Get your API key</Text>
                      <Ionicons name="open-outline" size={14} color={theme.colors.white} />
                    </Pressable>

                    <Pressable
                      onPress={() => Linking.openURL('https://platform.openai.com/docs/quickstart')}
                    >
                      <Text style={styles.infoSecondaryLink}>
                        How to create your own API key
                      </Text>
                    </Pressable>
                  </View>
                </View>

                <View style={styles.fieldWrap}>
                  <Text style={styles.label}>OpenAI API Key</Text>
                  <View style={styles.inputWrap}>
                    <Ionicons name="key-outline" size={18} color={theme.colors.iconMuted || theme.colors.mutedForeground} />
                    <TextInput
                      value={apiKey}
                      onChangeText={setApiKey}
                      placeholder="Paste your API key here"
                      placeholderTextColor={theme.colors.placeholder || theme.colors.mutedForeground}
                      secureTextEntry={!showApiKey}
                      autoCapitalize="none"
                      style={styles.input}
                    />
                    <Pressable onPress={() => setShowApiKey(!showApiKey)}>
                      <Ionicons
                        name={showApiKey ? 'eye-off-outline' : 'eye-outline'}
                        size={18}
                        color={theme.colors.iconMuted || theme.colors.mutedForeground}
                      />
                    </Pressable>
                  </View>
                  <Text style={styles.helperText}>
                    Your API key will be stored securely and never shared
                  </Text>
                </View>

                <View style={styles.rowButtons}>
                  <Pressable
                    onPress={() => setCurrentStep(1)}
                    style={styles.secondaryButton}
                  >
                    <Text style={styles.secondaryButtonText}>Back</Text>
                  </Pressable>

                  <Pressable
                    onPress={handleApiKeyContinue}
                    disabled={!apiKey.trim() || isSavingApiKey}
                    style={[
                      styles.primaryButtonFlex,
                      (!apiKey.trim() || isSavingApiKey) && styles.disabledButton,
                    ]}
                  >
                    {isSavingApiKey ? (
                      <ActivityIndicator color={theme.colors.white} />
                    ) : (
                      <>
                        <Text style={styles.primaryButtonText}>Continue</Text>
                        <Ionicons name="chevron-forward" size={18} color={theme.colors.white} />
                      </>
                    )}
                  </Pressable>
                </View>
              </View>
            )}

            {currentStep === 3 && (
              <View style={styles.section}>
                <View style={styles.sectionHeader}>
                  <View style={styles.sectionIconWrapAccent}>
                    <Ionicons name="bluetooth-outline" size={24} color={theme.colors.accent} />
                  </View>
                  <View>
                    <Text style={styles.sectionTitle}>Device Pairing</Text>
                    <Text style={styles.sectionSub}>Pair your Koibito to Koibito App</Text>
                  </View>
                </View>

                <View style={styles.infoCardAccent}>
                  <Text style={styles.infoText}>
                    Make sure your Koibito device is powered on and ready to pair.
                    Then press the button below to start the Bluetooth pairing process.
                  </Text>
                </View>

                {!pairedDeviceId ? (
                  <>
                    <Pressable
                      onPress={handleFindKoibito}
                      disabled={isSearching}
                      style={styles.primaryButton}
                    >
                      {isSearching ? (
                        <>
                          <ActivityIndicator color={theme.colors.white} />
                          <Text style={styles.primaryButtonText}>Searching...</Text>
                        </>
                      ) : (
                        <>
                          <Ionicons name="bluetooth-outline" size={18} color={theme.colors.white} />
                          <Text style={styles.primaryButtonText}>Find My Koibito</Text>
                        </>
                      )}
                    </Pressable>

                    {isSearching && (
                      <View style={styles.searchingCard}>
                        <ActivityIndicator size="large" color={theme.colors.primary} />
                        <Text style={styles.searchingText}>
                          Searching for Koibito devices...
                        </Text>
                      </View>
                    )}

                    {!isSearching && discoveredDevices.length > 0 && (
                      <View>
                        <Text style={styles.label}>Available Devices</Text>
                        <View style={styles.listWrap}>
                          {discoveredDevices.map((device) => (
                            <Pressable
                              key={device.id}
                              onPress={() => handlePairDevice(device)}
                              style={styles.deviceCard}
                            >
                              <View style={styles.networkLeft}>
                                <View style={styles.deviceIconWrap}>
                                  <Ionicons
                                    name="bluetooth-outline"
                                    size={18}
                                    color={theme.colors.accent}
                                  />
                                </View>
                                <View>
                                  <Text style={styles.networkName}>{device.name}</Text>
                                  <Text style={styles.deviceId}>{device.id}</Text>
                                </View>
                              </View>

                              <View style={styles.deviceRight}>
                                <SignalBars bars={getSignalBars(device.signal)} />
                                <Ionicons
                                  name="chevron-forward"
                                  size={18}
                                  color={theme.colors.iconMuted || theme.colors.mutedForeground}
                                />
                              </View>
                            </Pressable>
                          ))}
                        </View>

                        <Text style={styles.helperCenter}>Tap a device to pair</Text>
                      </View>
                    )}
                  </>
                ) : (
                  <View style={styles.successWrap}>
                    <View style={styles.successIcon}>
                      <Ionicons name="checkmark" size={28} color={theme.colors.success} />
                    </View>
                    <Text style={styles.successTitle}>Device Paired Successfully!</Text>
                    <Text style={styles.successSub}>{selectedDevice?.name}</Text>
                    <Text style={styles.successId}>ID: {pairedDeviceId}</Text>
                    <Text style={styles.helperCenter}>Redirecting to home...</Text>
                  </View>
                )}
              </View>
            )}
          </View>

          <Pressable
  onPress={async () => {
  await AsyncStorage.setItem('setupSkipped', 'true');
  await AsyncStorage.setItem('koibito_setup_skipped', 'true');
  router.replace('/(tabs)' as any);
}}
  style={styles.skipWrap}
>
            <Text style={styles.skipText}>Skip for now →</Text>
          </Pressable>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}



const createStyles = (theme: any) => StyleSheet.create({
    container: {
      flexGrow: 1,
      justifyContent: 'center',
      paddingHorizontal: 18,
      paddingVertical: 28,
      backgroundColor: theme.colors.background,
    },
    bgGradient: {
      ...StyleSheet.absoluteFillObject,
      backgroundColor: theme.colors.background,
    },
    orbTopLeft: {
      position: 'absolute',
      top: 72,
      left: -28,
      width: 210,
      height: 210,
      borderRadius: 999,
      backgroundColor: theme.colors.glowOne,
      opacity: 0.38,
    },
    orbBottomRight: {
      position: 'absolute',
      bottom: 28,
      right: -36,
      width: 260,
      height: 260,
      borderRadius: 999,
      backgroundColor: theme.colors.glowTwo,
      opacity: 0.30,
    },
    content: {
      width: '100%',
      maxWidth: 430,
      alignSelf: 'center',
      zIndex: 1,
    },
    header: {
      alignItems: 'center',
      marginBottom: 18,
    },
    title: {
      fontSize: 30,
      fontWeight: '800',
      textAlign: 'center',
      marginBottom: 5,
      letterSpacing: -0.4,
    },
    titlePrimary: {
      color: theme.colors.primary,
    },
    titleSecondary: {
      color: theme.colors.secondary,
    },
    subtitle: {
      fontSize: 13,
      color: theme.colors.mutedForeground,
      textAlign: 'center',
      fontWeight: '500',
    },
    stepsRow: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      marginBottom: 18,
    },
    stepCircle: {
      width: 34,
      height: 34,
      borderRadius: 999,
      backgroundColor: theme.colors.card,
      borderWidth: 1,
      borderColor: theme.colors.borderGlass || theme.colors.border,
      justifyContent: 'center',
      alignItems: 'center',
    },
    stepCircleActive: {
      backgroundColor: theme.colors.primary,
      borderColor: theme.colors.primary,
      transform: [{ scale: 1.04 }],
    },
    stepCircleDone: {
      backgroundColor: theme.colors.primary,
      borderColor: theme.colors.primary,
    },
    stepCircleText: {
      fontSize: 13,
      fontWeight: '800',
      color: theme.colors.mutedForeground,
    },
    stepCircleTextActive: {
      color: theme.colors.white,
    },
    stepLine: {
      width: 42,
      height: 3,
      borderRadius: 999,
      backgroundColor: theme.colors.borderGlass || theme.colors.border,
      marginHorizontal: 7,
    },
    stepLineActive: {
      backgroundColor: theme.colors.primary,
    },
    card: {
      backgroundColor: theme.colors.card,
      borderRadius: 24,
      padding: 18,
      borderWidth: 1,
      borderColor: theme.colors.borderGlass || theme.colors.border,
      shadowColor: theme.colors.shadowColor || theme.colors.primary,
      shadowOpacity: 0.08,
      shadowRadius: 18,
      shadowOffset: { width: 0, height: 10 },
      elevation: 3,
    },
    section: {
      gap: 13,
    },
    sectionHeader: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 11,
      marginBottom: 2,
    },
    sectionIconWrap: {
      width: 44,
      height: 44,
      borderRadius: 15,
      backgroundColor: theme.colors.softBg,
      justifyContent: 'center',
      alignItems: 'center',
    },
    sectionIconWrapSecondary: {
      width: 44,
      height: 44,
      borderRadius: 15,
      backgroundColor: theme.colors.softPurple,
      justifyContent: 'center',
      alignItems: 'center',
    },
    sectionIconWrapAccent: {
      width: 44,
      height: 44,
      borderRadius: 15,
      backgroundColor: theme.colors.selectedBg,
      justifyContent: 'center',
      alignItems: 'center',
    },
    sectionTitle: {
      fontSize: 20,
      fontWeight: '800',
      color: theme.colors.foreground,
      letterSpacing: -0.2,
    },
    sectionSub: {
      fontSize: 12,
      color: theme.colors.mutedForeground,
      marginTop: 1,
      fontWeight: '500',
    },
    label: {
      fontSize: 12,
      color: theme.colors.foreground,
      fontWeight: '700',
      marginBottom: 7,
    },
    listWrap: {
      gap: 9,
    },
    networkCard: {
      borderRadius: 15,
      borderWidth: 1,
      borderColor: theme.colors.borderGlass || theme.colors.border,
      backgroundColor: theme.colors.inputBackground || theme.colors.card,
      paddingHorizontal: 13,
      paddingVertical: 12,
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
    },
    networkCardActive: {
      borderColor: theme.colors.primary,
      backgroundColor: theme.colors.selectedBg,
    },
    networkLeft: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 10,
      flex: 1,
    },
    networkName: {
      fontSize: 13,
      fontWeight: '800',
      color: theme.colors.foreground,
    },
    securedRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 4,
      marginTop: 2,
    },
    securedText: {
      fontSize: 11,
      color: theme.colors.mutedForeground,
      fontWeight: '500',
    },
    inputWrap: {
      minHeight: 50,
      borderRadius: 15,
      backgroundColor: theme.colors.inputBackground || theme.colors.card,
      borderWidth: 1,
      borderColor: theme.colors.borderGlass || theme.colors.border,
      paddingHorizontal: 13,
      flexDirection: 'row',
      alignItems: 'center',
      gap: 10,
    },
    input: {
      flex: 1,
      fontSize: 14,
      color: theme.colors.foreground,
      paddingVertical: 0,
    },
    manualButton: {
      minHeight: 44,
      borderRadius: 15,
      borderWidth: 1,
      borderStyle: 'dashed',
      borderColor: theme.colors.border,
      backgroundColor: theme.colors.inputBackground || theme.colors.card,
      justifyContent: 'center',
      alignItems: 'center',
      flexDirection: 'row',
      gap: 8,
    },
    manualButtonText: {
      fontSize: 13,
      color: theme.colors.mutedForeground,
      fontWeight: '700',
    },
    backInline: {
      fontSize: 13,
      color: theme.colors.primary,
      fontWeight: '700',
    },
    primaryButton: {
      minHeight: 48,
      borderRadius: 15,
      backgroundColor: theme.colors.primary,
      justifyContent: 'center',
      alignItems: 'center',
      flexDirection: 'row',
      gap: 8,
      marginTop: 2,
      shadowColor: theme.colors.primary,
      shadowOpacity: 0.14,
      shadowRadius: 10,
      shadowOffset: { width: 0, height: 6 },
      elevation: 3,
    },
    primaryButtonFlex: {
      flex: 1,
      minHeight: 48,
      borderRadius: 15,
      backgroundColor: theme.colors.primary,
      justifyContent: 'center',
      alignItems: 'center',
      flexDirection: 'row',
      gap: 8,
    },
    primaryButtonText: {
      fontSize: 14,
      fontWeight: '800',
      color: theme.colors.white,
    },
    disabledButton: {
      opacity: 0.55,
    },
    fieldWrap: {
      gap: 7,
    },
    infoCard: {
      borderRadius: 17,
      padding: 13,
      backgroundColor: theme.colors.softBg,
      borderWidth: 1,
      borderColor: theme.colors.borderGlass || theme.colors.border,
    },
    infoCardAccent: {
      borderRadius: 17,
      padding: 13,
      backgroundColor: theme.colors.softBg,
      borderWidth: 1,
      borderColor: theme.colors.borderGlass || theme.colors.border,
    },
    infoText: {
      fontSize: 12,
      lineHeight: 19,
      color: theme.colors.foreground,
      fontWeight: '500',
    },
    infoActions: {
      marginTop: 11,
      gap: 9,
    },
    infoPrimaryLink: {
      minHeight: 42,
      borderRadius: 14,
      backgroundColor: theme.colors.primary,
      justifyContent: 'center',
      alignItems: 'center',
      flexDirection: 'row',
      gap: 6,
    },
    infoPrimaryLinkText: {
      color: theme.colors.white,
      fontSize: 13,
      fontWeight: '800',
    },
    infoSecondaryLink: {
      fontSize: 13,
      color: theme.colors.primary,
      fontWeight: '700',
      textAlign: 'center',
    },
    helperText: {
      fontSize: 11,
      color: theme.colors.mutedForeground,
      marginTop: 5,
      lineHeight: 16,
    },
    rowButtons: {
      flexDirection: 'row',
      gap: 10,
    },
    secondaryButton: {
      minWidth: 86,
      minHeight: 48,
      borderRadius: 15,
      borderWidth: 1,
      borderColor: theme.colors.borderGlass || theme.colors.border,
      backgroundColor: theme.colors.inputBackground || theme.colors.card,
      justifyContent: 'center',
      alignItems: 'center',
      paddingHorizontal: 16,
    },
    secondaryButtonText: {
      fontSize: 14,
      fontWeight: '800',
      color: theme.colors.foreground,
    },
    searchingCard: {
      borderRadius: 17,
      padding: 18,
      backgroundColor: theme.colors.softBg,
      alignItems: 'center',
      gap: 10,
      borderWidth: 1,
      borderColor: theme.colors.borderGlass || theme.colors.border,
    },
    searchingText: {
      fontSize: 13,
      color: theme.colors.foreground,
      fontWeight: '500',
    },
    deviceCard: {
      borderRadius: 15,
      borderWidth: 1,
      borderColor: theme.colors.borderGlass || theme.colors.border,
      backgroundColor: theme.colors.inputBackground || theme.colors.card,
      paddingHorizontal: 13,
      paddingVertical: 12,
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
    },
    deviceIconWrap: {
      width: 38,
      height: 38,
      borderRadius: 12,
      backgroundColor: theme.colors.selectedBg,
      justifyContent: 'center',
      alignItems: 'center',
    },
    deviceId: {
      fontSize: 11,
      color: theme.colors.mutedForeground,
      marginTop: 2,
      fontWeight: '500',
    },
    deviceRight: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 10,
    },
    helperCenter: {
      textAlign: 'center',
      fontSize: 12,
      color: theme.colors.mutedForeground,
      marginTop: 9,
      fontWeight: '600',
    },
    successWrap: {
      alignItems: 'center',
      paddingVertical: 14,
    },
    successIcon: {
      width: 60,
      height: 60,
      borderRadius: 999,
      backgroundColor: theme.colors.softBg,
      justifyContent: 'center',
      alignItems: 'center',
      marginBottom: 13,
      borderWidth: 1,
      borderColor: theme.colors.borderGlass || theme.colors.border,
    },
    successTitle: {
      fontSize: 19,
      fontWeight: '800',
      color: theme.colors.foreground,
      marginBottom: 6,
      textAlign: 'center',
    },
    successSub: {
      fontSize: 14,
      color: theme.colors.foreground,
      marginBottom: 4,
      fontWeight: '600',
    },
    successId: {
      fontSize: 11,
      color: theme.colors.mutedForeground,
      marginBottom: 8,
    },
    skipWrap: {
      marginTop: 15,
      alignItems: 'center',
    },
    skipText: {
      fontSize: 13,
      color: theme.colors.mutedForeground,
      fontWeight: '800',
    },
    signalBars: {
      flexDirection: 'row',
      alignItems: 'flex-end',
      gap: 2,
      height: 18,
    },
    signalBar: {
      width: 3,
      borderRadius: 999,
    },
    signalBarActive: {
      backgroundColor: theme.colors.success,
    },
    signalBarInactive: {
      backgroundColor: theme.colors.border,
    },
  });
