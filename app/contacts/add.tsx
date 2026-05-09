import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import React, { useMemo, useState } from 'react';
import {
  Alert,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';

import { useTheme } from '@/theme/ThemeContext';

type Contact = {
  id: string;
  name: string;
  avatar: string;
  status: string;
  online: boolean;
  color: string;
  contact_code?: string;
};

const CONTACTS_STORAGE_KEY = 'koibito_contacts';

export default function AddContactScreen() {
  const { theme } = useTheme();
  const styles = useMemo(() => createStyles(theme), [theme]);

  const [contactCode, setContactCode] = useState('');
  const [isScanning, setIsScanning] = useState(false);

  const handleScanQR = async () => {
    setIsScanning(true);

    setTimeout(() => {
      Alert.alert('QR Scanner', 'This will open real scanner later');
      setIsScanning(false);
    }, 500);
  };

  const handleAddContact = async () => {
    const trimmedCode = contactCode.trim();

    if (!trimmedCode) {
      Alert.alert('Missing code', 'Enter a contact code first.');
      return;
    }

    try {
      const stored = await AsyncStorage.getItem(CONTACTS_STORAGE_KEY);
      const contacts: Contact[] = stored ? JSON.parse(stored) : [];

      const alreadyExists = contacts.some(
        (c) => c.contact_code?.toLowerCase() === trimmedCode.toLowerCase()
      );

      if (alreadyExists) {
        Alert.alert('Already added', 'This contact already exists');
        return;
      }

      const newContact: Contact = {
        id: `id_${Date.now()}`,
        name: 'username',
        avatar: '👤',
        status: 'Available',
        online: false,
        color: theme.colors.foreground,
        contact_code: trimmedCode,
      };

      await AsyncStorage.setItem(
        CONTACTS_STORAGE_KEY,
        JSON.stringify([...contacts, newContact])
      );

      Alert.alert('Success', 'Contact added', [
        { text: 'OK', onPress: () => router.replace('/contacts') },
      ]);
    } catch (error) {
      console.log('Failed to add contact:', error);
      Alert.alert('Error', 'Failed to add contact');
    }
  };

  return (
    <ScrollView
      contentContainerStyle={styles.container}
      showsVerticalScrollIndicator={false}
      keyboardShouldPersistTaps="handled"
    >
      <View style={styles.header}>
        <Pressable onPress={() => router.back()} style={styles.backButton}>
          <Ionicons
            name="arrow-back"
            size={22}
            color={theme.colors.foreground}
          />
        </Pressable>

        <Text style={styles.headerTitle}>Add Contact</Text>

        <View style={styles.headerSpacer} />
      </View>

      <View style={styles.heroWrap}>
        <LinearGradient
          colors={[theme.colors.primary, theme.colors.secondary]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.heroIcon}
        >
          <Ionicons
            name="person-add-outline"
            size={30}
            color={theme.colors.white || theme.colors.primaryForeground}
          />
        </LinearGradient>

        <Text style={styles.title}>Find another owner</Text>
        <Text style={styles.subtitle}>
          Enter their Koibito contact code or scan their QR code to send a contact request.
        </Text>
      </View>

      <View style={styles.card}>
        <Text style={styles.label}>Contact Code</Text>

        <View style={styles.inputWrap}>
          <Ionicons
            name="keypad-outline"
            size={18}
            color={theme.colors.mutedForeground}
          />

          <TextInput
            value={contactCode}
            onChangeText={setContactCode}
            placeholder="Example: KBT-1234ABCD"
            placeholderTextColor={theme.colors.mutedForeground}
            autoCapitalize="characters"
            autoCorrect={false}
            style={styles.input}
          />
        </View>

        <Pressable
          style={({ pressed }) => [
            styles.primaryButton,
            pressed && styles.pressed,
            !contactCode.trim() && styles.buttonDisabled,
          ]}
          onPress={handleAddContact}
        >
          <Text style={styles.primaryButtonText}>Add Contact</Text>
        </Pressable>

        <View style={styles.dividerRow}>
          <View style={styles.divider} />
          <Text style={styles.dividerText}>or</Text>
          <View style={styles.divider} />
        </View>

        <Pressable
          style={({ pressed }) => [
            styles.qrButton,
            pressed && styles.pressed,
            isScanning && styles.buttonDisabled,
          ]}
          onPress={handleScanQR}
          disabled={isScanning}
        >
          <View style={styles.qrIconWrap}>
            <Ionicons
              name="qr-code-outline"
              size={20}
              color={theme.colors.primary}
            />
          </View>

          <Text style={styles.qrText}>
            {isScanning ? 'Scanning...' : 'Scan QR Code'}
          </Text>
        </Pressable>
      </View>

      <View style={styles.helperCard}>
        <Ionicons
          name="sparkles-outline"
          size={18}
          color={theme.colors.primary}
        />
        <Text style={styles.helperText}>
          Contacts are human owners only. Paired Koibitos appear directly in Chats.
        </Text>
      </View>
    </ScrollView>
  );
}

const createStyles = (theme: any) =>
  StyleSheet.create({
    container: {
      flexGrow: 1,
      backgroundColor:
        theme.colors.backgroundSolid || theme.colors.background,
      paddingHorizontal: 16,
      paddingTop: 18,
      paddingBottom: 190,
    },
    header: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      marginBottom: 20,
    },
    backButton: {
      width: 42,
      height: 42,
      borderRadius: 16,
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: theme.colors.card,
      borderWidth: 1,
      borderColor: theme.colors.border,
    },
    headerTitle: {
      fontSize: 18,
      fontWeight: '800',
      color: theme.colors.foreground,
    },
    headerSpacer: {
      width: 42,
      height: 42,
    },
    heroWrap: {
      alignItems: 'center',
      marginBottom: 18,
    },
    heroIcon: {
      width: 70,
      height: 70,
      borderRadius: 26,
      alignItems: 'center',
      justifyContent: 'center',
      marginBottom: 14,
      shadowColor: theme.colors.primary,
      shadowOpacity: 0.22,
      shadowRadius: 16,
      shadowOffset: { width: 0, height: 8 },
      elevation: 6,
    },
    title: {
      fontSize: 28,
      fontWeight: '900',
      color: theme.colors.foreground,
      textAlign: 'center',
    },
    subtitle: {
      marginTop: 8,
      maxWidth: 310,
      fontSize: 14,
      lineHeight: 20,
      color: theme.colors.mutedForeground || theme.colors.muted,
      textAlign: 'center',
    },
    card: {
      borderRadius: 28,
      padding: 18,
      backgroundColor: theme.colors.card,
      borderWidth: 1,
      borderColor: theme.colors.border,
      shadowColor: theme.colors.shadowColor || theme.colors.primary,
      shadowOpacity: theme.colors.shadowOpacity ?? 0.14,
      shadowRadius: theme.colors.shadowRadius || 18,
      shadowOffset: theme.colors.shadowOffset || { width: 0, height: 8 },
      elevation: theme.colors.elevation || 5,
    },
    label: {
      fontSize: 13,
      fontWeight: '800',
      color: theme.colors.foreground,
      marginBottom: 8,
    },
    inputWrap: {
      minHeight: 54,
      borderRadius: 18,
      borderWidth: 1.5,
      borderColor: theme.colors.border,
      backgroundColor: theme.colors.inputBackground || theme.colors.card,
      paddingHorizontal: 14,
      flexDirection: 'row',
      alignItems: 'center',
      gap: 10,
      marginBottom: 14,
    },
    input: {
      flex: 1,
      fontSize: 14,
      fontWeight: '600',
      color: theme.colors.foreground,
      paddingVertical: 12,
    },
    primaryButton: {
      minHeight: 52,
      borderRadius: 18,
      backgroundColor: theme.colors.primary,
      alignItems: 'center',
      justifyContent: 'center',
    },
    primaryButtonText: {
      color: theme.colors.white || theme.colors.primaryForeground,
      fontSize: 15,
      fontWeight: '800',
    },
    buttonDisabled: {
      opacity: 0.6,
    },
    dividerRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 10,
      marginVertical: 18,
    },
    divider: {
      flex: 1,
      height: 1,
      backgroundColor: theme.colors.border,
    },
    dividerText: {
      fontSize: 12,
      fontWeight: '700',
      color: theme.colors.mutedForeground || theme.colors.muted,
      textTransform: 'uppercase',
    },
    qrButton: {
      minHeight: 54,
      borderRadius: 18,
      borderWidth: 1.5,
      borderColor: theme.colors.border,
      backgroundColor: theme.colors.card,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: 10,
    },
    qrIconWrap: {
      width: 34,
      height: 34,
      borderRadius: 12,
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: theme.colors.softBg || theme.colors.card,
    },
    qrText: {
      color: theme.colors.primary,
      fontSize: 15,
      fontWeight: '800',
    },
    helperCard: {
      marginTop: 14,
      borderRadius: 20,
      padding: 14,
      backgroundColor: theme.colors.card,
      borderWidth: 1,
      borderColor: theme.colors.border,
      flexDirection: 'row',
      alignItems: 'flex-start',
      gap: 10,
    },
    helperText: {
      flex: 1,
      fontSize: 12,
      lineHeight: 18,
      color: theme.colors.mutedForeground || theme.colors.muted,
      fontWeight: '600',
    },
    pressed: {
      transform: [{ scale: 0.98 }],
    },
  });
