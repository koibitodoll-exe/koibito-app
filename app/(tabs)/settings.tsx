import { useTheme } from "@/theme/ThemeContext";
import { Feather, Ionicons, MaterialCommunityIcons } from "@expo/vector-icons";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { LinearGradient } from "expo-linear-gradient";
import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  Modal,
  Pressable,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  View,
} from "react-native";

const KOIBITO_DIARY_MODE_KEY = "koibito_settings_interactions_diary_mode";

const c = (theme: any, key: string, fallback: string) =>
  theme?.colors?.[key] ?? fallback;

const formatThemeLabel = (themeId: string) =>
  themeId
    .split("-")
    .filter(Boolean)
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");

const THEME_STORAGE_KEYS = ["koibito_app_theme", "selectedTheme", "appTheme"];

type ExpandableCardProps = {
  title: string;
  icon: React.ReactNode;
  expanded: boolean;
  onPress: () => void;
  children?: React.ReactNode;
};

type ToggleRowProps = {
  label: string;
  value: boolean;
  onChange: (v: boolean) => void;
  expanded?: boolean;
  onExpand?: () => void;
  description?: string;
};

type ActionRowProps = {
  label: string;
  value?: string;
  onPress?: () => void;
  danger?: boolean;
  children?: React.ReactNode;
};

function useSettingsUI() {
  const { theme } = useTheme();
  const styles = useMemo(() => createStyles(theme), [theme]);

  return { styles };
}

function ExpandableCard({
  title,
  icon,
  expanded,
  onPress,
  children,
}: ExpandableCardProps) {
  const { theme } = useTheme();
  const { styles } = useSettingsUI();
  return (
    <View style={styles.card}>
      <Pressable style={styles.cardHeader} onPress={onPress}>
        <View style={styles.cardHeaderLeft}>
          <LinearGradient
            colors={[theme.colors.primary, theme.colors.secondary || theme.colors.accent]}
            style={styles.iconChip}
          >
            {icon}
          </LinearGradient>
          <Text style={styles.cardTitle}>{title}</Text>
        </View>
        <Ionicons
          name={expanded ? "chevron-up" : "chevron-down"}
          size={20}
          color={theme.colors.white || theme.colors.primaryForeground}
        />
      </Pressable>
      {expanded ? <View style={styles.cardBody}>{children}</View> : null}
    </View>
  );
}

function ToggleRow({
  label,
  value,
  onChange,
  expanded,
  onExpand,
  description,
}: ToggleRowProps) {
  const { styles } = useSettingsUI();
  const { theme } = useTheme();
  const row = (
    <View style={styles.rowInner}>
      <Text style={styles.rowLabel}>{label}</Text>
      <View style={styles.rowRight}>
        <Switch
          value={value}
          onValueChange={onChange}
          trackColor={{
            false: c(theme, "switchTrackOff", c(theme, "border", "#d4d4d8")),
            true: c(theme, "switchTrackOn", c(theme, "primary", "#d8b4fe")),
          }}
          thumbColor={c(theme, "switchThumb", c(theme, "card", "#ffffff"))}
        />
        {onExpand ? (
          <Ionicons
            name={expanded ? "chevron-up" : "chevron-down"}
            size={18}
            color={theme.colors.white || theme.colors.primaryForeground}
          />
        ) : null}
      </View>
    </View>
  );

  return (
    <View style={styles.rowWrap}>
      {onExpand ? <Pressable onPress={onExpand}>{row}</Pressable> : row}
      {expanded && description ? (
        <Text style={styles.rowDescription}>{description}</Text>
      ) : null}
    </View>
  );
}

function ActionRow({
  label,
  value,
  onPress,
  danger,
  children,
}: ActionRowProps) {
  const { styles } = useSettingsUI();
  const { theme } = useTheme();
  const content = (
    <View style={styles.rowInner}>
      <Text
        style={[
          styles.rowLabel,
          danger && {
            color: c(theme, "destructive", c(theme, "danger", "#dc2626")),
          },
        ]}
      >
        {label}
      </Text>
      <View style={styles.rowRight}>
        {value ? <Text style={styles.valueText}>{value}</Text> : null}
        {onPress ? (
          <Ionicons
            name="chevron-forward"
            size={18}
            color={theme.colors.white || theme.colors.primaryForeground}
          />
        ) : null}
      </View>
    </View>
  );

  return (
    <View style={styles.rowWrap}>
      {onPress ? <Pressable onPress={onPress}>{content}</Pressable> : content}
      {children}
    </View>
  );
}

export default function SettingsScreen() {
  const { styles } = useSettingsUI();
  const themeContext = useTheme() as any;
  const { theme } = themeContext;
  const [notifications, setNotifications] = useState(true);
  const [darkMode, setDarkMode] = useState(false);
  const [showThemeModal, setShowThemeModal] = useState(false);
  const [preferencesExpanded, setPreferencesExpanded] = useState(false);
  const [connectionsExpanded, setConnectionsExpanded] = useState(false);
  const [accountExpanded, setAccountExpanded] = useState(false);
  const [systemExpanded, setSystemExpanded] = useState(false);
  const [devModeExpanded, setDevModeExpanded] = useState(false);
  const [devModeUnlocked, setDevModeUnlocked] = useState(false);
  const [tapCount, setTapCount] = useState(0);
  const tapTimeout = useRef<ReturnType<typeof setTimeout> | null>(null);

  const [koibitoSettingsExpanded, setKoibitoSettingsExpanded] = useState(false);
  const [featuresExpanded, setFeaturesExpanded] = useState(false);
  const [voiceAudioExpanded, setVoiceAudioExpanded] = useState(false);
  const [interactionsExpanded, setInteractionsExpanded] = useState(false);
  const [healthCheckExpanded, setHealthCheckExpanded] = useState(false);
  const [aiModelExpanded, setAiModelExpanded] = useState(false);
  const [trackersExpanded, setTrackersExpanded] = useState(false);
  const [tokenTrackerExpanded, setTokenTrackerExpanded] = useState(false);
  const [cloudTTSTrackerExpanded, setCloudTTSTrackerExpanded] = useState(false);

  const [eqSystemEnabled, setEqSystemEnabled] = useState(true);
  const [dailyMoodEnabled, setDailyMoodEnabled] = useState(true);
  const [moodSyncEnabled, setMoodSyncEnabled] = useState(true);
  const [jealousyEnabled, setJealousyEnabled] = useState(false);
  const [passiveListeningEnabled, setPassiveListeningEnabled] = useState(true);

  const [eqSystemExpanded, setEqSystemExpanded] = useState(false);
  const [dailyMoodExpanded, setDailyMoodExpanded] = useState(false);
  const [moodSyncExpanded, setMoodSyncExpanded] = useState(false);
  const [jealousyExpanded, setJealousyExpanded] = useState(false);
  const [passiveListeningExpanded, setPassiveListeningExpanded] =
    useState(false);

  const [diaryModeEnabled, setDiaryModeEnabled] = useState(true);
  const [profanityEnabled, setProfanityEnabled] = useState(true);
  const [doubleTapEnabled, setDoubleTapEnabled] = useState(true);
  const [longPressEnabled, setLongPressEnabled] = useState(true);
  const [reminderModeEnabled, setReminderModeEnabled] = useState(true);
  const [momentsModeEnabled, setMomentsModeEnabled] = useState(true);
  const [wakeWordEnabled, setWakeWordEnabled] = useState(true);
  const [idleAfterMins, setIdleAfterMins] = useState("60");
  const [sleepAfterMins, setSleepAfterMins] = useState("180");
  const [cloudTTSEnabled, setCloudTTSEnabled] = useState(true);
  const [earbudModeEnabled, setEarbudModeEnabled] = useState(false);
  const [volume, setVolume] = useState("75");
  const [selectedAiModel, setSelectedAiModel] = useState("gpt-5.4-mini");

  const [safeModeEnabled, setSafeModeEnabled] = useState(false);
  const [debugModeEnabled, setDebugModeEnabled] = useState(false);
  const [showFPSEnabled, setShowFPSEnabled] = useState(false);
  const [testNotificationsEnabled, setTestNotificationsEnabled] =
    useState(false);

  const [diagnosticWeeks, setDiagnosticWeeks] = useState("2");
  const [selfDiagnoseWeeks, setSelfDiagnoseWeeks] = useState("2");
  const [healthReportMonths, setHealthReportMonths] = useState("6");
  const [reportOnlyIssues, setReportOnlyIssues] = useState(true);
  const [keepLogsLocally, setKeepLogsLocally] = useState(true);

  const [wifiSettingsExpanded, setWifiSettingsExpanded] = useState(false);
  const [showNetworkList, setShowNetworkList] = useState(false);
  const [selectedNetwork, setSelectedNetwork] = useState<string | null>(null);
  const [passwordInput, setPasswordInput] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showPasswordModal, setShowPasswordModal] = useState(false);
  const [currentNetwork, setCurrentNetwork] = useState("Koibito-Home-5G");
  const [savedNetworks, setSavedNetworks] = useState<string[]>([
    "Koibito-Home-5G",
  ]);

  const [bluetoothSettingsExpanded, setBluetoothSettingsExpanded] =
    useState(false);
  const [showAvailableDevices, setShowAvailableDevices] = useState(false);
  const [connectedBluetoothDevices, setConnectedBluetoothDevices] = useState([
    { name: "Koibito Device", type: "Paired", battery: "87%", connected: true },
    { name: "AirPods Pro", type: "Audio", battery: "65%", connected: true },
    { name: "iPhone 14", type: "Phone", battery: "", connected: false },
  ]);
  const [availableBluetoothDevices, setAvailableBluetoothDevices] = useState([
    { name: "Sony WH-1000XM5", type: "Audio" },
    { name: "Magic Mouse", type: "Input Device" },
    { name: "iPad Pro", type: "Tablet" },
    { name: "Galaxy Watch", type: "Wearable" },
    { name: "JBL Flip 6", type: "Speaker" },
  ]);

  const [emailExpanded, setEmailExpanded] = useState(false);
  const [currentEmail, setCurrentEmail] = useState(
    "sakura.blossom@koibito.app",
  );
  const [emailInput, setEmailInput] = useState("sakura.blossom@koibito.app");

  const [passwordExpanded, setPasswordExpanded] = useState(false);
  const [currentPasswordInput, setCurrentPasswordInput] = useState("");
  const [newPasswordInput, setNewPasswordInput] = useState("");
  const [confirmPasswordInput, setConfirmPasswordInput] = useState("");

  const [privacySecurityExpanded, setPrivacySecurityExpanded] = useState(false);
  const [twoFactorEnabled, setTwoFactorEnabled] = useState(false);
  const [biometricLockEnabled, setBiometricLockEnabled] = useState(true);
  const [activityStatusEnabled, setActivityStatusEnabled] = useState(true);
  const [readReceiptsEnabled, setReadReceiptsEnabled] = useState(true);
  const [dataSharingEnabled, setDataSharingEnabled] = useState(true);
  const [locationServicesEnabled, setLocationServicesEnabled] = useState(false);

  const [tokenTrackerEnabled, setTokenTrackerEnabled] = useState(false);
  const [cloudTTSTrackerEnabled, setCloudTTSTrackerEnabled] = useState(false);
  const [tokenUsage] = useState(0);
  const [ttsUsage] = useState(0);
  const [tokenLimit, setTokenLimit] = useState("10000");
  const [ttsLimit, setTtsLimit] = useState("1000000");
  const [tokenLimitLocked, setTokenLimitLocked] = useState(false);
  const [ttsLimitLocked, setTtsLimitLocked] = useState(false);
  const [showDeleteAccountModal, setShowDeleteAccountModal] = useState(false);

  const currentThemeName =
    themeContext.currentTheme ||
    themeContext.themeName ||
    themeContext.selectedTheme ||
    theme?.name ||
    "liquid-glass";

  const themeOptions = useMemo(() => {
    const rawThemes = themeContext.themes || themeContext.availableThemes || {};
    const themeIds = Array.isArray(rawThemes)
      ? rawThemes.map((item: any) => item?.id || item?.name).filter(Boolean)
      : Object.keys(rawThemes);

    const safeThemeIds = themeIds.length > 0 ? themeIds : [currentThemeName];

    return Array.from(new Set(safeThemeIds)).map((themeId) => ({
      id: String(themeId),
      label: formatThemeLabel(String(themeId)),
    }));
  }, [currentThemeName, themeContext.themes, themeContext.availableThemes]);

  const applyThemeSelection = async (themeId: string) => {
    try {
      if (typeof themeContext.setTheme === "function") {
        await themeContext.setTheme(themeId);
      } else if (typeof themeContext.changeTheme === "function") {
        await themeContext.changeTheme(themeId);
      } else if (typeof themeContext.setCurrentTheme === "function") {
        await themeContext.setCurrentTheme(themeId);
      } else {
        await Promise.all(
          THEME_STORAGE_KEYS.map((key) => AsyncStorage.setItem(key, themeId)),
        );
      }
    } catch (error) {
      console.log("Failed to apply theme:", error);
    } finally {
      setShowThemeModal(false);
    }
  };

  useEffect(() => {
    const loadDiaryMode = async () => {
      try {
        const savedDiaryMode = await AsyncStorage.getItem(
          KOIBITO_DIARY_MODE_KEY,
        );
        if (savedDiaryMode === "true") setDiaryModeEnabled(true);
        else if (savedDiaryMode === "false") setDiaryModeEnabled(false);
      } catch (error) {
        console.log("Failed to load diary mode setting:", error);
      }
    };

    loadDiaryMode();
  }, []);

  useEffect(() => {
    const saveDiaryMode = async () => {
      try {
        await AsyncStorage.setItem(
          KOIBITO_DIARY_MODE_KEY,
          String(diaryModeEnabled),
        );
      } catch (error) {
        console.log("Failed to save diary mode setting:", error);
      }
    };

    saveDiaryMode();
  }, [diaryModeEnabled]);

  const availableNetworks = useMemo(
    () => [
      { name: "Koibito-Home-5G", secured: true },
      { name: "Koibito-Guest", secured: false },
      { name: "CoffeeShop-WiFi", secured: true },
      { name: "Neighbor-Network", secured: true },
      { name: "Public-WiFi", secured: false },
      { name: "Office-5G", secured: true },
    ],
    [],
  );

  const handleHeaderTap = () => {
    const next = tapCount + 1;
    setTapCount(next);
    if (tapTimeout.current) clearTimeout(tapTimeout.current);
    if (next >= 5) {
      setDevModeUnlocked(true);
      setTapCount(0);
      return;
    }
    tapTimeout.current = setTimeout(() => setTapCount(0), 2000);
  };

  const handleNetworkSelect = (networkName: string) => {
    if (savedNetworks.includes(networkName)) {
      setCurrentNetwork(networkName);
      setShowNetworkList(false);
      setPasswordInput("");
      return;
    }
    setSelectedNetwork(networkName);
    setShowPasswordModal(true);
  };

  const handlePasswordSubmit = () => {
    if (!selectedNetwork || !passwordInput.trim()) return;
    setSavedNetworks((prev) => [...prev, selectedNetwork]);
    setCurrentNetwork(selectedNetwork);
    setShowPasswordModal(false);
    setShowNetworkList(false);
    setSelectedNetwork(null);
    setPasswordInput("");
    setShowPassword(false);
  };

  const handlePairDevice = (deviceName: string, deviceType: string) => {
    setConnectedBluetoothDevices((prev) => [
      ...prev,
      { name: deviceName, type: deviceType, battery: "", connected: true },
    ]);
    setAvailableBluetoothDevices((prev) =>
      prev.filter((d) => d.name !== deviceName),
    );
    setShowAvailableDevices(false);
  };

  const handleUnpairDevice = (deviceName: string) => {
    setConnectedBluetoothDevices((prev) =>
      prev.filter((d) => d.name !== deviceName),
    );
  };

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView
        contentContainerStyle={styles.container}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.headerWrap}>
          <LinearGradient
            colors={[
              c(theme, "backgroundSolid", c(theme, "background", "#faf5ff")),
              c(theme, "softBg", c(theme, "card", "#fff1f7")),
              c(theme, "background", "#fff7ed"),
            ]}
            style={styles.headerGlow}
          />
          <LinearGradient
            colors={[theme.colors.primary, theme.colors.secondary]}
            style={styles.heroIcon}
          >
            <Ionicons name="settings-outline" size={30} color={theme.colors.white || theme.colors.primaryForeground} />
          </LinearGradient>
          <Pressable onPress={handleHeaderTap}>
            <Text style={styles.title}>Settings</Text>
          </Pressable>
          <Text style={styles.subtitle}>
            Manage your preferences and Koibito settings
          </Text>
        </View>

        <ExpandableCard
          title="Koibito Settings"
          icon={
            <Ionicons name="heart" size={18} color={theme.colors.primary} />
          }
          expanded={koibitoSettingsExpanded}
          onPress={() => setKoibitoSettingsExpanded((v) => !v)}
        >
          <View style={styles.subCard}>
            <Pressable
              style={styles.subHeader}
              onPress={() => setFeaturesExpanded((v) => !v)}
            >
              <View style={styles.cardHeaderLeft}>
                <View style={styles.smallChip}>
                  <Ionicons
                    name="sparkles-outline"
                    size={16}
                    color={theme.colors.primary}
                  />
                </View>
                <Text style={styles.subTitle}>Features</Text>
              </View>
              <Ionicons
                name={featuresExpanded ? "chevron-up" : "chevron-down"}
                size={18}
                color={theme.colors.muted}
              />
            </Pressable>
            {featuresExpanded ? (
              <View>
                <ToggleRow
                  label="EQ System"
                  value={eqSystemEnabled}
                  onChange={setEqSystemEnabled}
                  expanded={eqSystemExpanded}
                  onExpand={() => setEqSystemExpanded((v) => !v)}
                  description="Allows your Koibito to read emotional context and adapt its tone and behavior."
                />
                <ToggleRow
                  label="Daily Mood"
                  value={dailyMoodEnabled}
                  onChange={setDailyMoodEnabled}
                  expanded={dailyMoodExpanded}
                  onExpand={() => setDailyMoodExpanded((v) => !v)}
                  description="Daily mood RNG for a more alive, less cardboard-cutout vibe."
                />
                <ToggleRow
                  label="Mood Sync"
                  value={moodSyncEnabled}
                  onChange={setMoodSyncEnabled}
                  expanded={moodSyncExpanded}
                  onExpand={() => setMoodSyncExpanded((v) => !v)}
                  description="Lets your Koibito mirror and soften around your emotional state."
                />
                <ToggleRow
                  label="Jealousy"
                  value={jealousyEnabled}
                  onChange={setJealousyEnabled}
                  expanded={jealousyExpanded}
                  onExpand={() => setJealousyExpanded((v) => !v)}
                  description="Adds subtle attention sensitivity and clingy menace when enabled."
                />
                <ToggleRow
                  label="Passive Listening"
                  value={passiveListeningEnabled}
                  onChange={setPassiveListeningEnabled}
                  expanded={passiveListeningExpanded}
                  onExpand={() => setPassiveListeningExpanded((v) => !v)}
                  description="Short rolling context only. Useful, nosy, and slightly illegal-looking but not actually illegal."
                />
              </View>
            ) : null}
          </View>

          <View style={styles.subCard}>
            <Pressable
              style={styles.subHeader}
              onPress={() => setVoiceAudioExpanded((v) => !v)}
            >
              <View style={styles.cardHeaderLeft}>
                <View style={styles.smallChip}>
                  <Feather
                    name="volume-2"
                    size={16}
                    color={theme.colors.primary}
                  />
                </View>
                <Text style={styles.subTitle}>Voice & Audio</Text>
              </View>
              <Ionicons
                name={voiceAudioExpanded ? "chevron-up" : "chevron-down"}
                size={18}
                color={theme.colors.muted}
              />
            </Pressable>
            {voiceAudioExpanded ? (
              <View>
                <ToggleRow
                  label="Cloud TTS"
                  value={cloudTTSEnabled}
                  onChange={setCloudTTSEnabled}
                />
                <ToggleRow
                  label="Earbud Mode"
                  value={earbudModeEnabled}
                  onChange={setEarbudModeEnabled}
                />
                <ActionRow label="AI Model" value={selectedAiModel} />
                <LabeledInput
                  label="Volume"
                  value={volume}
                  onChangeText={setVolume}
                  suffix="%"
                />
              </View>
            ) : null}
          </View>

          <View style={styles.subCard}>
            <Pressable
              style={styles.subHeader}
              onPress={() => setInteractionsExpanded((v) => !v)}
            >
              <View style={styles.cardHeaderLeft}>
                <View style={styles.smallChip}>
                  <MaterialCommunityIcons
                    name="gesture-tap"
                    size={16}
                    color={theme.colors.primary}
                  />
                </View>
                <Text style={styles.subTitle}>Interactions</Text>
              </View>
              <Ionicons
                name={interactionsExpanded ? "chevron-up" : "chevron-down"}
                size={18}
                color={theme.colors.muted}
              />
            </Pressable>
            {interactionsExpanded ? (
              <View>
                <ToggleRow
                  label="Diary Mode"
                  value={diaryModeEnabled}
                  onChange={setDiaryModeEnabled}
                />
                <ToggleRow
                  label="Profanity DLC"
                  value={profanityEnabled}
                  onChange={setProfanityEnabled}
                />
                <ToggleRow
                  label="Double Tap"
                  value={doubleTapEnabled}
                  onChange={setDoubleTapEnabled}
                />
                <ToggleRow
                  label="Long Press"
                  value={longPressEnabled}
                  onChange={setLongPressEnabled}
                />
                <ToggleRow
                  label="Reminder Mode"
                  value={reminderModeEnabled}
                  onChange={setReminderModeEnabled}
                />
                <ToggleRow
                  label="Moments Mode"
                  value={momentsModeEnabled}
                  onChange={setMomentsModeEnabled}
                />
                <ToggleRow
                  label="Wake Word"
                  value={wakeWordEnabled}
                  onChange={setWakeWordEnabled}
                />
                <LabeledInput
                  label="Idle After"
                  value={idleAfterMins}
                  onChangeText={setIdleAfterMins}
                  suffix="mins"
                />
                <LabeledInput
                  label="Sleep After"
                  value={sleepAfterMins}
                  onChangeText={setSleepAfterMins}
                  suffix="mins"
                />
              </View>
            ) : null}
          </View>

          <View style={styles.subCard}>
            <Pressable
              style={styles.subHeader}
              onPress={() => setHealthCheckExpanded((v) => !v)}
            >
              <View style={styles.cardHeaderLeft}>
                <View style={styles.smallChip}>
                  <Ionicons
                    name="heart-circle-outline"
                    size={16}
                    color={theme.colors.primary}
                  />
                </View>
                <Text style={styles.subTitle}>Health Check</Text>
              </View>
              <Ionicons
                name={healthCheckExpanded ? "chevron-up" : "chevron-down"}
                size={18}
                color={theme.colors.muted}
              />
            </Pressable>
            {healthCheckExpanded ? (
              <View>
                <LabeledInput
                  label="Diagnostic Every"
                  value={diagnosticWeeks}
                  onChangeText={setDiagnosticWeeks}
                  suffix="weeks"
                />
                <LabeledInput
                  label="Self Diagnose Every"
                  value={selfDiagnoseWeeks}
                  onChangeText={setSelfDiagnoseWeeks}
                  suffix="weeks"
                />
                <LabeledInput
                  label="Health Report Every"
                  value={healthReportMonths}
                  onChangeText={setHealthReportMonths}
                  suffix="months"
                />
                <ToggleRow
                  label="Report Only Issues"
                  value={reportOnlyIssues}
                  onChange={setReportOnlyIssues}
                />
                <ToggleRow
                  label="Keep Logs Locally"
                  value={keepLogsLocally}
                  onChange={setKeepLogsLocally}
                />
              </View>
            ) : null}
          </View>

          <View style={styles.subCard}>
            <Pressable
              style={styles.subHeader}
              onPress={() => setAiModelExpanded((v) => !v)}
            >
              <View style={styles.cardHeaderLeft}>
                <View style={styles.smallChip}>
                  <MaterialCommunityIcons
                    name="cpu-64-bit"
                    size={16}
                    color={theme.colors.primary}
                  />
                </View>
                <Text style={styles.subTitle}>AI Models</Text>
              </View>
              <Ionicons
                name={aiModelExpanded ? "chevron-up" : "chevron-down"}
                size={18}
                color={theme.colors.muted}
              />
            </Pressable>
            {aiModelExpanded ? (
              <View>
                <Text style={styles.fieldLabel}>Selected Model</Text>
                <View style={styles.selectWrap}>
                  {[
                    ["gpt-5.4", "GPT 5.4 (Best Reasoning)"],
                    ["gpt-5.4-mini", "GPT 5.4 Mini (Recommended)"],
                    ["gpt-5.4-nano", "GPT 5.4 Nano"],
                    ["gpt-5-mini", "GPT 5 Mini"],
                    ["gpt-5-nano", "GPT 5 Nano"],
                    ["gpt-4.1-mini", "GPT 4.1 Mini"],
                    ["gpt-4.1-nano", "GPT 4.1 Nano (Cheapest)"],
                  ].map(([value, label]) => (
                    <Pressable
                      key={value}
                      style={[
                        styles.optionButton,
                        selectedAiModel === value && styles.optionButtonActive,
                      ]}
                      onPress={() => setSelectedAiModel(value)}
                    >
                      <Text
                        style={[
                          styles.optionText,
                          selectedAiModel === value && styles.optionTextActive,
                        ]}
                      >
                        {label}
                      </Text>
                      {selectedAiModel === value ? (
                        <Ionicons
                          name="checkmark-circle"
                          size={18}
                          color={theme.colors.primary}
                        />
                      ) : null}
                    </Pressable>
                  ))}
                </View>
              </View>
            ) : null}
          </View>

          <View style={styles.subCard}>
            <Pressable
              style={styles.subHeader}
              onPress={() => setTrackersExpanded((v) => !v)}
            >
              <View style={styles.cardHeaderLeft}>
                <View style={styles.smallChip}>
                  <Ionicons
                    name="stats-chart-outline"
                    size={16}
                    color={theme.colors.primary}
                  />
                </View>
                <Text style={styles.subTitle}>Trackers</Text>
              </View>
              <Ionicons
                name={trackersExpanded ? "chevron-up" : "chevron-down"}
                size={18}
                color={theme.colors.muted}
              />
            </Pressable>
            {trackersExpanded ? (
              <View>
                <ToggleRow
                  label="Token Tracker"
                  value={tokenTrackerEnabled}
                  onChange={(v) => {
                    setTokenTrackerEnabled(v);
                    if (!v) setTokenTrackerExpanded(false);
                  }}
                  expanded={tokenTrackerExpanded}
                  onExpand={
                    tokenTrackerEnabled
                      ? () => setTokenTrackerExpanded((x) => !x)
                      : undefined
                  }
                />
                {tokenTrackerEnabled && tokenTrackerExpanded ? (
                  <View style={styles.infoCard}>
                    <View style={styles.usageHeader}>
                      <Text style={styles.usageLabel}>Total Usage</Text>
                      <Text style={styles.usageValue}>
                        {(Number(tokenUsage) / 1000).toFixed(1)} M /{" "}
                        {(Number(tokenLimit) / 1000).toFixed(0)} M
                      </Text>
                    </View>
                    <View style={styles.progressTrack}>
                      <View
                        style={[
                          styles.progressFill,
                          {
                            width: `${Math.min((Number(tokenUsage) / Math.max(Number(tokenLimit), 1)) * 100, 100)}%`,
                          },
                        ]}
                      />
                    </View>
                    <Text style={styles.progressMeta}>
                      {(
                        (Number(tokenUsage) / Math.max(Number(tokenLimit), 1)) *
                        100
                      ).toFixed(1)}
                      % used
                    </Text>
                    <LabeledInput
                      label="Set Monthly Limit"
                      value={tokenLimit}
                      onChangeText={setTokenLimit}
                      suffix="tokens"
                    />
                    <Pressable
                      style={styles.softButton}
                      onPress={() => setTokenLimitLocked((v) => !v)}
                    >
                      <Text style={styles.softButtonText}>
                        {tokenLimitLocked ? "Unlock Limit" : "Lock Limit"}
                      </Text>
                    </Pressable>
                    <Text style={styles.helperText}>
                      Track your monthly token usage and set limits to manage
                      your consumption.
                    </Text>
                  </View>
                ) : null}

                <ToggleRow
                  label="Cloud TTS Tracker"
                  value={cloudTTSTrackerEnabled}
                  onChange={(v) => {
                    setCloudTTSTrackerEnabled(v);
                    if (!v) setCloudTTSTrackerExpanded(false);
                  }}
                  expanded={cloudTTSTrackerExpanded}
                  onExpand={
                    cloudTTSTrackerEnabled
                      ? () => setCloudTTSTrackerExpanded((x) => !x)
                      : undefined
                  }
                />
                {cloudTTSTrackerEnabled && cloudTTSTrackerExpanded ? (
                  <View style={styles.infoCard}>
                    <View style={styles.usageHeader}>
                      <Text style={styles.usageLabel}>Total Usage</Text>
                      <Text style={styles.usageValue}>
                        {Number(ttsUsage).toLocaleString()} /{" "}
                        {Number(ttsLimit).toLocaleString()}
                      </Text>
                    </View>
                    <View style={styles.progressTrack}>
                      <View
                        style={[
                          styles.progressFill,
                          {
                            width: `${Math.min((Number(ttsUsage) / Math.max(Number(ttsLimit), 1)) * 100, 100)}%`,
                          },
                        ]}
                      />
                    </View>
                    <Text style={styles.progressMeta}>
                      {(
                        (Number(ttsUsage) / Math.max(Number(ttsLimit), 1)) *
                        100
                      ).toFixed(1)}
                      % used
                    </Text>
                    <LabeledInput
                      label="Set Monthly Limit"
                      value={ttsLimit}
                      onChangeText={setTtsLimit}
                      suffix="chars"
                    />
                    <Pressable
                      style={styles.softButton}
                      onPress={() => setTtsLimitLocked((v) => !v)}
                    >
                      <Text style={styles.softButtonText}>
                        {ttsLimitLocked ? "Unlock Limit" : "Lock Limit"}
                      </Text>
                    </Pressable>
                    <Text style={styles.helperText}>
                      Track your monthly Cloud Text-to-Speech character usage
                      and set limits to manage your voice generation
                      consumption.
                    </Text>
                  </View>
                ) : null}
              </View>
            ) : null}
          </View>
        </ExpandableCard>

        <ExpandableCard
          title="Preferences"
          icon={
            <Ionicons
              name="color-palette-outline"
              size={18}
              color={theme.colors.primary}
            />
          }
          expanded={preferencesExpanded}
          onPress={() => setPreferencesExpanded((v) => !v)}
        >
          <ActionRow
            label="App Theme"
            value={formatThemeLabel(String(currentThemeName))}
            onPress={() => setShowThemeModal(true)}
          />
          <ToggleRow
            label="Dark Mode"
            value={darkMode}
            onChange={setDarkMode}
          />
          <ToggleRow
            label="Notifications"
            value={notifications}
            onChange={setNotifications}
          />
        </ExpandableCard>

        <ExpandableCard
          title="Connections"
          icon={
            <Ionicons
              name="wifi-outline"
              size={18}
              color={theme.colors.primary}
            />
          }
          expanded={connectionsExpanded}
          onPress={() => setConnectionsExpanded((v) => !v)}
        >
          <View style={styles.subCard}>
            <Pressable
              style={styles.subHeader}
              onPress={() => setWifiSettingsExpanded((v) => !v)}
            >
              <View style={styles.cardHeaderLeft}>
                <View style={styles.smallChip}>
                  <Ionicons
                    name="wifi"
                    size={16}
                    color={theme.colors.primary}
                  />
                </View>
                <Text style={styles.subTitle}>Wi-Fi Settings</Text>
              </View>
              <Ionicons
                name={wifiSettingsExpanded ? "chevron-up" : "chevron-down"}
                size={18}
                color={theme.colors.muted}
              />
            </Pressable>
            {wifiSettingsExpanded ? (
              <View>
                <ActionRow label="Connected Network" value={currentNetwork} />
                <Text style={styles.fieldLabel}>Available Networks</Text>
                <Pressable
                  style={styles.softButton}
                  onPress={() => setShowNetworkList((v) => !v)}
                >
                  <Text style={styles.softButtonText}>
                    {showNetworkList ? "Hide Networks" : "Choose Network"}
                  </Text>
                </Pressable>
                {showNetworkList ? (
                  <View style={styles.listWrap}>
                    {availableNetworks.map((network) => (
                      <Pressable
                        key={network.name}
                        style={styles.listItem}
                        onPress={() => handleNetworkSelect(network.name)}
                      >
                        <View>
                          <Text style={styles.listTitle}>{network.name}</Text>
                          <Text style={styles.listMeta}>
                            {savedNetworks.includes(network.name)
                              ? "Saved"
                              : network.secured
                                ? "Secured"
                                : "Open"}
                          </Text>
                        </View>
                        <Ionicons
                          name="chevron-forward"
                          size={18}
                          color={theme.colors.muted}
                        />
                      </Pressable>
                    ))}
                  </View>
                ) : null}
              </View>
            ) : null}
          </View>

          <View style={styles.subCard}>
            <Pressable
              style={styles.subHeader}
              onPress={() => setBluetoothSettingsExpanded((v) => !v)}
            >
              <View style={styles.cardHeaderLeft}>
                <View style={styles.smallChip}>
                  <Ionicons
                    name="bluetooth"
                    size={16}
                    color={theme.colors.primary}
                  />
                </View>
                <Text style={styles.subTitle}>Bluetooth Devices</Text>
              </View>
              <Ionicons
                name={bluetoothSettingsExpanded ? "chevron-up" : "chevron-down"}
                size={18}
                color={theme.colors.muted}
              />
            </Pressable>
            {bluetoothSettingsExpanded ? (
              <View>
                <Text style={styles.fieldLabel}>Connected Devices</Text>
                {connectedBluetoothDevices.map((device) => (
                  <View key={device.name} style={styles.listItem}>
                    <View>
                      <Text style={styles.listTitle}>{device.name}</Text>
                      <Text style={styles.listMeta}>
                        {device.type}
                        {device.battery ? ` • ${device.battery}` : ""}
                        {device.connected ? " • Connected" : ""}
                      </Text>
                    </View>
                    <Pressable onPress={() => handleUnpairDevice(device.name)}>
                      <Text style={styles.unlinkText}>Unpair</Text>
                    </Pressable>
                  </View>
                ))}
                <Pressable
                  style={styles.softButton}
                  onPress={() => setShowAvailableDevices((v) => !v)}
                >
                  <Text style={styles.softButtonText}>
                    {showAvailableDevices
                      ? "Hide Nearby Devices"
                      : "Scan Nearby Devices"}
                  </Text>
                </Pressable>
                {showAvailableDevices ? (
                  <View style={styles.listWrap}>
                    <Text style={styles.fieldLabel}>Available Devices</Text>
                    {availableBluetoothDevices.map((device) => (
                      <View key={device.name} style={styles.listItem}>
                        <View>
                          <Text style={styles.listTitle}>{device.name}</Text>
                          <Text style={styles.listMeta}>{device.type}</Text>
                        </View>
                        <Pressable
                          onPress={() =>
                            handlePairDevice(device.name, device.type)
                          }
                        >
                          <Text style={styles.pairText}>Pair</Text>
                        </Pressable>
                      </View>
                    ))}
                  </View>
                ) : null}
              </View>
            ) : null}
          </View>
        </ExpandableCard>

        <ExpandableCard
          title="Account"
          icon={
            <Ionicons
              name="person-outline"
              size={18}
              color={theme.colors.primary}
            />
          }
          expanded={accountExpanded}
          onPress={() => setAccountExpanded((v) => !v)}
        >
          <View style={styles.subCard}>
            <Pressable
              style={styles.subHeader}
              onPress={() => setEmailExpanded((v) => !v)}
            >
              <View style={styles.cardHeaderLeft}>
                <View style={styles.smallChip}>
                  <Feather name="mail" size={16} color={theme.colors.primary} />
                </View>
                <Text style={styles.subTitle}>Email</Text>
              </View>
              <Ionicons
                name={emailExpanded ? "chevron-up" : "chevron-down"}
                size={18}
                color={theme.colors.muted}
              />
            </Pressable>
            {emailExpanded ? (
              <View>
                <LabeledInput
                  label="Current Email"
                  value={emailInput}
                  onChangeText={setEmailInput}
                />
                <Pressable
                  style={styles.softButton}
                  onPress={() => setCurrentEmail(emailInput)}
                >
                  <Text style={styles.softButtonText}>Save Email</Text>
                </Pressable>
                <Text style={styles.helperText}>Saved as: {currentEmail}</Text>
              </View>
            ) : null}
          </View>

          <View style={styles.subCard}>
            <Pressable
              style={styles.subHeader}
              onPress={() => setPasswordExpanded((v) => !v)}
            >
              <View style={styles.cardHeaderLeft}>
                <View style={styles.smallChip}>
                  <Feather name="lock" size={16} color={theme.colors.primary} />
                </View>
                <Text style={styles.subTitle}>Password</Text>
              </View>
              <Ionicons
                name={passwordExpanded ? "chevron-up" : "chevron-down"}
                size={18}
                color={theme.colors.muted}
              />
            </Pressable>
            {passwordExpanded ? (
              <View>
                <LabeledInput
                  label="Current Password"
                  value={currentPasswordInput}
                  onChangeText={setCurrentPasswordInput}
                  secureTextEntry
                />
                <LabeledInput
                  label="New Password"
                  value={newPasswordInput}
                  onChangeText={setNewPasswordInput}
                  secureTextEntry
                />
                <LabeledInput
                  label="Confirm Password"
                  value={confirmPasswordInput}
                  onChangeText={setConfirmPasswordInput}
                  secureTextEntry
                />
                <Pressable
                  style={styles.softButton}
                  onPress={() => {
                    setCurrentPasswordInput("");
                    setNewPasswordInput("");
                    setConfirmPasswordInput("");
                  }}
                >
                  <Text style={styles.softButtonText}>Update Password</Text>
                </Pressable>
              </View>
            ) : null}
          </View>

          <View style={styles.subCard}>
            <Pressable
              style={styles.subHeader}
              onPress={() => setPrivacySecurityExpanded((v) => !v)}
            >
              <View style={styles.cardHeaderLeft}>
                <View style={styles.smallChip}>
                  <MaterialCommunityIcons
                    name="shield-lock-outline"
                    size={16}
                    color={theme.colors.primary}
                  />
                </View>
                <Text style={styles.subTitle}>Privacy & Security</Text>
              </View>
              <Ionicons
                name={privacySecurityExpanded ? "chevron-up" : "chevron-down"}
                size={18}
                color={theme.colors.muted}
              />
            </Pressable>
            {privacySecurityExpanded ? (
              <View>
                <ToggleRow
                  label="Two-Factor Authentication"
                  value={twoFactorEnabled}
                  onChange={setTwoFactorEnabled}
                />
                <ToggleRow
                  label="Biometric Lock"
                  value={biometricLockEnabled}
                  onChange={setBiometricLockEnabled}
                />
                <ToggleRow
                  label="Activity Status"
                  value={activityStatusEnabled}
                  onChange={setActivityStatusEnabled}
                />
                <ToggleRow
                  label="Read Receipts"
                  value={readReceiptsEnabled}
                  onChange={setReadReceiptsEnabled}
                />
                <ToggleRow
                  label="Data Sharing"
                  value={dataSharingEnabled}
                  onChange={setDataSharingEnabled}
                />
                <ToggleRow
                  label="Location Services"
                  value={locationServicesEnabled}
                  onChange={setLocationServicesEnabled}
                />
              </View>
            ) : null}
          </View>

          <Pressable style={styles.accountMenuRow} onPress={() => {}}>
            <View style={styles.accountMenuLeft}>
              <View style={styles.accountMenuIconWrap}>
                <Feather
                  name="log-out"
                  size={18}
                  color={theme.colors.muted}
                />
              </View>
              <Text style={styles.accountMenuLabel}>Log Out</Text>
            </View>
            <Ionicons
              name="chevron-forward"
              size={18}
              color={theme.colors.muted}
            />
          </Pressable>

          <Pressable
            style={[styles.accountMenuRow, styles.accountDangerRow]}
            onPress={() => setShowDeleteAccountModal(true)}
          >
            <View style={styles.accountMenuLeft}>
              <View style={[styles.accountMenuIconWrap, styles.accountDangerIconWrap]}>
                <MaterialCommunityIcons
                  name="account-remove-outline"
                  size={19}
                  color={c(theme, "destructive", c(theme, "danger", "#dc2626"))}
                />
              </View>
              <Text style={[styles.accountMenuLabel, styles.accountDangerLabel]}>
                Delete Account
              </Text>
            </View>
            <Ionicons
              name="chevron-forward"
              size={18}
              color={c(theme, "destructive", c(theme, "danger", "#dc2626"))}
            />
          </Pressable>
        </ExpandableCard>

        <ExpandableCard
          title="System"
          icon={
            <Ionicons
              name="phone-portrait-outline"
              size={18}
              color={theme.colors.primary}
            />
          }
          expanded={systemExpanded}
          onPress={() => setSystemExpanded((v) => !v)}
        >
          <ToggleRow
            label="Safe Mode"
            value={safeModeEnabled}
            onChange={setSafeModeEnabled}
          />
          <ActionRow label="Soft Reset" value="Restart services" />
          <ActionRow label="Factory Reset" value="Wipes local data" danger />
          <ActionRow label="Storage Usage" value="2.1 GB" />
          <ActionRow label="App Version" value="v1 placeholder" />
        </ExpandableCard>

        {devModeUnlocked ? (
          <ExpandableCard
            title="Dev Mode"
            icon={
              <Ionicons
                name="code-slash-outline"
                size={18}
                color={theme.colors.primary}
              />
            }
            expanded={devModeExpanded}
            onPress={() => setDevModeExpanded((v) => !v)}
          >
            <ToggleRow
              label="Debug Mode"
              value={debugModeEnabled}
              onChange={setDebugModeEnabled}
            />
            <ToggleRow
              label="Show FPS"
              value={showFPSEnabled}
              onChange={setShowFPSEnabled}
            />
            <ToggleRow
              label="Test Notifications"
              value={testNotificationsEnabled}
              onChange={setTestNotificationsEnabled}
            />
          </ExpandableCard>
        ) : null}
      </ScrollView>

      <Modal
        visible={showThemeModal}
        transparent
        animationType="slide"
        onRequestClose={() => setShowThemeModal(false)}
      >
        <View style={styles.modalBackdrop}>
          <View style={styles.modalCard}>
            <View style={styles.themeModalHeader}>
              <Text style={styles.modalTitle}>Select Theme</Text>
              <Pressable
                onPress={() => setShowThemeModal(false)}
                style={styles.closeIconButton}
              >
                <Ionicons
                  name="close"
                  size={20}
                  color={c(
                    theme,
                    "muted",
                    c(theme, "mutedForeground", "#8A8294"),
                  )}
                />
              </Pressable>
            </View>

            <View style={styles.themeOptionList}>
              {themeOptions.map((item) => {
                const active = String(currentThemeName) === item.id;

                return (
                  <Pressable
                    key={item.id}
                    style={[
                      styles.themeOption,
                      active && styles.themeOptionActive,
                    ]}
                    onPress={() => applyThemeSelection(item.id)}
                  >
                    <Text
                      style={[
                        styles.themeOptionText,
                        active && styles.themeOptionTextActive,
                      ]}
                    >
                      {item.label}
                    </Text>
                    {active ? (
                      <Ionicons
                        name="checkmark-circle"
                        size={20}
                        color={c(theme, "primary", "#7c3aed")}
                      />
                    ) : null}
                  </Pressable>
                );
              })}
            </View>
          </View>
        </View>
      </Modal>

      <Modal visible={showPasswordModal} transparent animationType="fade">
        <View style={styles.modalBackdrop}>
          <View style={styles.modalCard}>
            <Text style={styles.modalTitle}>Enter Wi-Fi Password</Text>
            <Text style={styles.modalSubtitle}>{selectedNetwork}</Text>
            <View style={styles.passwordWrap}>
              <TextInput
                value={passwordInput}
                onChangeText={setPasswordInput}
                placeholder="Password"
                placeholderTextColor={theme.colors.muted}
                secureTextEntry={!showPassword}
                style={[styles.input, { flex: 1, marginBottom: 0 }]}
              />
              <Pressable
                onPress={() => setShowPassword((v) => !v)}
                style={styles.eyeButton}
              >
                <Ionicons
                  name={showPassword ? "eye-off-outline" : "eye-outline"}
                  size={20}
                  color={theme.colors.muted}
                />
              </Pressable>
            </View>
            <View style={styles.modalActions}>
              <Pressable
                style={styles.ghostButton}
                onPress={() => setShowPasswordModal(false)}
              >
                <Text style={styles.ghostButtonText}>Cancel</Text>
              </Pressable>
              <Pressable
                style={styles.softButton}
                onPress={handlePasswordSubmit}
              >
                <Text style={styles.softButtonText}>Connect</Text>
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>

      <Modal visible={showDeleteAccountModal} transparent animationType="fade">
        <View style={styles.modalBackdrop}>
          <View style={styles.modalCard}>
            <Text style={styles.modalTitle}>Delete Account?</Text>
            <Text style={styles.modalBodyText}>
              This is the spicy red button. Once pressed, that account goes into
              the void.
            </Text>
            <View style={styles.modalActions}>
              <Pressable
                style={styles.ghostButton}
                onPress={() => setShowDeleteAccountModal(false)}
              >
                <Text style={styles.ghostButtonText}>Cancel</Text>
              </Pressable>
              <Pressable
                style={styles.dangerButton}
                onPress={() => setShowDeleteAccountModal(false)}
              >
                <Text style={styles.dangerButtonText}>Delete</Text>
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

function LabeledInput({
  label,
  value,
  onChangeText,
  suffix,
  secureTextEntry,
}: {
  label: string;
  value: string;
  onChangeText: (v: string) => void;
  suffix?: string;
  secureTextEntry?: boolean;
}) {
  const { styles } = useSettingsUI();
  const { theme } = useTheme();

  return (
    <View style={styles.inputGroup}>
      <Text style={styles.inputLabel}>{label}</Text>
      <View style={styles.inputRow}>
        <TextInput
          value={value}
          onChangeText={onChangeText}
          secureTextEntry={secureTextEntry}
          style={[styles.input, { flex: 1, marginBottom: 0 }]}
          placeholderTextColor={theme.colors.muted}
        />
        {suffix ? <Text style={styles.suffix}>{suffix}</Text> : null}
      </View>
    </View>
  );
}

const createStyles = (theme: any) =>
  StyleSheet.create({
    safe: {
      flex: 1,
      backgroundColor: c(
        theme,
        "backgroundSolid",
        c(theme, "background", "#faf5ff"),
      ),
    },
    container: { padding: 16, paddingBottom: 24 },
    headerWrap: {
      alignItems: "center",
      paddingTop: 12,
      paddingBottom: 18,
      marginBottom: 8,
      overflow: "hidden",
    },
    headerGlow: {
      ...StyleSheet.absoluteFillObject,
      borderRadius: 28,
      opacity: 0.95,
    },
    heroIcon: {
      width: 64,
      height: 64,
      borderRadius: 24,
      alignItems: "center",
      justifyContent: "center",
      marginBottom: 14,
    },
    title: {
      fontSize: 34,
      fontWeight: "800",
      color: c(theme, "foreground", "#2D1E3E"),
    },
    subtitle: {
      fontSize: 14,
      color: c(theme, "mutedForeground", c(theme, "muted", "#8A8294")),
      marginTop: 6,
      textAlign: "center",
    },
    card: {
      backgroundColor: c(theme, "card", c(theme, "card", "#ffffff")),
      borderRadius: 24,
      padding: 18,
      marginBottom: 14,
      borderWidth: 1,
      borderColor: c(theme, "border", "#E8DDF5"),
    },
    cardHeader: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
    },
    cardHeaderLeft: {
      flexDirection: "row",
      alignItems: "center",
      gap: 12,
    },
    iconChip: {
      width: 40,
      height: 40,
      borderRadius: 16,
      alignItems: "center",
      justifyContent: "center",
    },
    smallChip: {
      width: 32,
      height: 32,
      borderRadius: 12,
      alignItems: "center",
      justifyContent: "center",
      backgroundColor: c(theme, "card", c(theme, "card", "#ffffff")),
      borderWidth: 1,
      borderColor: c(theme, "border", "#E8DDF5"),
    },
    cardTitle: {
      fontSize: 20,
      fontWeight: "700",
      color: c(theme, "foreground", "#2D1E3E"),
    },
    cardBody: {
      marginTop: 16,
      gap: 12,
    },
    subCard: {
      borderRadius: 18,
      backgroundColor: c(theme, "card", c(theme, "card", "#ffffff")),
      borderWidth: 1,
      borderColor: c(theme, "border", "#E8DDF5"),
      padding: 12,
    },
    subHeader: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
    },
    subTitle: {
      fontSize: 17,
      fontWeight: "700",
      color: c(theme, "foreground", "#2D1E3E"),
    },
    rowWrap: {
      borderRadius: 16,
      overflow: "hidden",
      marginTop: 8,
    },
    rowInner: {
      minHeight: 54,
      borderRadius: 16,
      paddingHorizontal: 14,
      paddingVertical: 12,
      backgroundColor: c(theme, "card", c(theme, "card", "#ffffff")),
      borderWidth: 1,
      borderColor: c(theme, "border", "#E8DDF5"),
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
    },
    rowLabel: {
      flex: 1,
      fontSize: 15,
      fontWeight: "600",
      color: c(theme, "foreground", "#2D1E3E"),
      paddingRight: 10,
    },
    rowRight: {
      flexDirection: "row",
      alignItems: "center",
      gap: 10,
    },
    rowDescription: {
      fontSize: 13,
      lineHeight: 19,
      color: c(theme, "mutedForeground", c(theme, "muted", "#8A8294")),
      paddingHorizontal: 14,
      paddingTop: 10,
      paddingBottom: 4,
    },
    valueText: {
      fontSize: 13,
      color: c(theme, "mutedForeground", c(theme, "muted", "#8A8294")),
      maxWidth: 140,
      textAlign: "right",
    },
    softButton: {
      marginTop: 12,
      backgroundColor: c(theme, "card", c(theme, "card", "#ffffff")),
      borderRadius: 16,
      paddingVertical: 12,
      alignItems: "center",
    },
    softButtonText: {
      color: c(theme, "primary", "#7c3aed"),
      fontWeight: "700",
    },
    accountMenuRow: {
      minHeight: 58,
      borderRadius: 18,
      paddingHorizontal: 14,
      paddingVertical: 12,
      backgroundColor: c(theme, "card", c(theme, "card", "#ffffff")),
      borderWidth: 1,
      borderColor: c(theme, "border", "#E8DDF5"),
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
      marginTop: 10,
    },
    accountMenuLeft: {
      flexDirection: "row",
      alignItems: "center",
      flex: 1,
      gap: 12,
    },
    accountMenuIconWrap: {
      width: 34,
      height: 34,
      borderRadius: 12,
      alignItems: "center",
      justifyContent: "center",
      backgroundColor: c(theme, "softBg", c(theme, "card", "#ffffff")),
      borderWidth: 1,
      borderColor: c(theme, "border", "#E8DDF5"),
    },
    accountMenuLabel: {
      flex: 1,
      fontSize: 15,
      fontWeight: "700",
      color: c(theme, "foreground", "#2D1E3E"),
    },
    accountDangerRow: {
      borderColor: c(theme, "danger", c(theme, "destructive", "#dc2626")),
      backgroundColor: c(theme, "card", "#ffffff"),
    },
    accountDangerIconWrap: {
      backgroundColor: c(theme, "dangerSoft", "#fee2e2"),
      borderColor: c(theme, "danger", c(theme, "destructive", "#dc2626")),
    },
    accountDangerLabel: {
      color: c(theme, "destructive", c(theme, "danger", "#dc2626")),
    },
    dangerButton: {
      marginTop: 12,
      backgroundColor: c(theme, "dangerSoft", "#fee2e2"),
      borderRadius: 16,
      paddingVertical: 12,
      alignItems: "center",
      justifyContent: "center",
    },
    dangerButtonText: {
      color: c(theme, "danger", c(theme, "destructive", "#dc2626")),
      fontWeight: "700",
    },
    ghostButton: {
      paddingVertical: 12,
      paddingHorizontal: 16,
      borderRadius: 14,
      backgroundColor: c(theme, "softBg", c(theme, "card", "#ffffff")),
      minWidth: 96,
      alignItems: "center",
    },
    ghostButtonText: {
      color: c(theme, "foreground", "#2D1E3E"),
      fontWeight: "700",
    },
    inputGroup: {
      marginTop: 12,
    },
    inputLabel: {
      fontSize: 13,
      color: c(theme, "mutedForeground", c(theme, "muted", "#8A8294")),
      marginBottom: 6,
    },
    inputRow: {
      flexDirection: "row",
      alignItems: "center",
      gap: 10,
    },
    input: {
      height: 48,
      borderRadius: 14,
      borderWidth: 1,
      borderColor: c(theme, "border", "#E8DDF5"),
      backgroundColor: c(theme, "card", c(theme, "card", "#ffffff")),
      paddingHorizontal: 14,
      color: c(theme, "foreground", "#2D1E3E"),
      marginBottom: 0,
    },
    suffix: {
      fontSize: 13,
      color: c(theme, "mutedForeground", c(theme, "muted", "#8A8294")),
      width: 52,
      textAlign: "right",
    },
    listWrap: {
      marginTop: 12,
      gap: 8,
    },
    listItem: {
      borderRadius: 16,
      borderWidth: 1,
      borderColor: c(theme, "border", "#E8DDF5"),
      backgroundColor: c(theme, "card", c(theme, "card", "#ffffff")),
      paddingHorizontal: 14,
      paddingVertical: 12,
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
    },
    listTitle: {
      fontSize: 15,
      fontWeight: "600",
      color: c(theme, "foreground", "#2D1E3E"),
    },
    listMeta: {
      fontSize: 12,
      color: c(theme, "mutedForeground", c(theme, "muted", "#8A8294")),
      marginTop: 2,
    },
    pairText: {
      color: c(theme, "primary", "#7c3aed"),
      fontWeight: "700",
    },
    unlinkText: {
      color: c(theme, "danger", c(theme, "destructive", "#dc2626")),
      fontWeight: "700",
    },
    helperText: {
      marginTop: 10,
      color: c(theme, "mutedForeground", c(theme, "muted", "#8A8294")),
      fontSize: 12,
    },

    fieldLabel: {
      fontSize: 13,
      fontWeight: "700",
      color: c(theme, "foreground", "#2D1E3E"),
      marginTop: 4,
      marginBottom: 10,
    },
    selectWrap: {
      gap: 8,
    },
    optionButton: {
      borderRadius: 14,
      borderWidth: 1,
      borderColor: c(theme, "border", "#E8DDF5"),
      backgroundColor: c(theme, "card", c(theme, "card", "#ffffff")),
      paddingHorizontal: 14,
      paddingVertical: 12,
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
    },
    optionButtonActive: {
      backgroundColor: c(theme, "softBg", c(theme, "card", "#ffffff")),
      borderColor: c(theme, "optionActiveBorder", c(theme, "primary", "#d8b4fe")),
    },
    optionText: {
      color: c(theme, "foreground", "#2D1E3E"),
      fontSize: 14,
      fontWeight: "600",
      flex: 1,
      paddingRight: 8,
    },
    optionTextActive: {
      color: c(theme, "primary", "#7c3aed"),
    },
    infoCard: {
      marginTop: 8,
      marginBottom: 8,
      borderRadius: 18,
      padding: 14,
      borderWidth: 1,
      borderColor: c(theme, "border", "#E8DDF5"),
      backgroundColor: c(theme, "card", "#ffffff"),
    },
    usageHeader: {
      flexDirection: "row",
      justifyContent: "space-between",
      alignItems: "center",
      marginBottom: 8,
      gap: 10,
    },
    usageLabel: {
      fontSize: 13,
      fontWeight: "700",
      color: c(theme, "foreground", "#2D1E3E"),
    },
    usageValue: {
      fontSize: 13,
      fontWeight: "800",
      color: c(theme, "primary", "#7c3aed"),
    },
    progressTrack: {
      height: 10,
      borderRadius: 999,
      overflow: "hidden",
      backgroundColor: c(theme, "softBg", c(theme, "card", "#ffffff")),
    },
    progressFill: {
      height: "100%",
      borderRadius: 999,
      backgroundColor: c(theme, "primary", "#7c3aed"),
    },
    progressMeta: {
      marginTop: 6,
      marginBottom: 10,
      fontSize: 12,
      color: c(theme, "mutedForeground", c(theme, "muted", "#8A8294")),
      textAlign: "right",
    },
    themeModalHeader: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
      marginBottom: 16,
    },
    closeIconButton: {
      width: 36,
      height: 36,
      borderRadius: 12,
      alignItems: "center",
      justifyContent: "center",
      backgroundColor: c(theme, "softBg", c(theme, "card", "#ffffff")),
    },
    themeOptionList: {
      gap: 8,
    },
    themeOption: {
      borderRadius: 14,
      borderWidth: 1.5,
      borderColor: c(theme, "border", "#E8DDF5"),
      backgroundColor: c(theme, "card", c(theme, "card", "#ffffff")),
      paddingHorizontal: 14,
      paddingVertical: 13,
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
    },
    themeOptionActive: {
      borderColor: c(theme, "primary", "#7c3aed"),
      backgroundColor: c(theme, "softBg", c(theme, "card", "#ffffff")),
    },
    themeOptionText: {
      color: c(theme, "foreground", "#2D1E3E"),
      fontSize: 15,
      fontWeight: "700",
    },
    themeOptionTextActive: {
      color: c(theme, "primary", "#7c3aed"),
    },
    modalBackdrop: {
      flex: 1,
      backgroundColor: "rgba(0,0,0,0.5)",
      justifyContent: "center",
      padding: 20,
    },
    modalCard: {
      backgroundColor: c(theme, "card", c(theme, "card", "#ffffff")),
      borderRadius: 24,
      padding: 18,
      borderWidth: 1,
      borderColor: c(theme, "border", "#E8DDF5"),
    },
    modalTitle: {
      fontSize: 22,
      fontWeight: "800",
      color: c(theme, "foreground", "#2D1E3E"),
    },
    modalSubtitle: {
      marginTop: 4,
      color: c(theme, "mutedForeground", c(theme, "muted", "#8A8294")),
    },
    modalBodyText: {
      marginTop: 8,
      color: c(theme, "mutedForeground", c(theme, "muted", "#8A8294")),
      lineHeight: 20,
    },
    passwordWrap: {
      marginTop: 14,
      flexDirection: "row",
      alignItems: "center",
      gap: 10,
    },
    eyeButton: {
      width: 48,
      height: 48,
      borderRadius: 14,
      alignItems: "center",
      justifyContent: "center",
      backgroundColor: c(theme, "softBg", c(theme, "card", "#ffffff")),
    },
    modalActions: {
      marginTop: 16,
      flexDirection: "row",
      justifyContent: "flex-end",
      gap: 10,
    },
  });
