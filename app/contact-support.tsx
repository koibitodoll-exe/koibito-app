// Figma-UI enforced cleaned version

import { LinearGradient } from "expo-linear-gradient";
import { router } from "expo-router";
import { ArrowLeft, CheckCircle, Mail, MessageCircle, Send } from "lucide-react-native";
import React, { useMemo, useState } from "react";
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";

import { useTheme } from "@/theme/ThemeContext";

export default function ContactSupportScreen() {
  const { theme } = useTheme();
  const styles = useMemo(() => createStyles(theme), [theme]);

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [isSubmitted, setIsSubmitted] = useState(false);

  const handleSubmit = () => {
    setIsSubmitted(true);
  };

  return (
    <ScrollView contentContainerStyle={styles.container} showsVerticalScrollIndicator={false}
      keyboardShouldPersistTaps="handled">

      <Pressable onPress={() => router.back()} style={styles.backBtn}>
        <ArrowLeft size={18} color={theme.colors.primary} />
        <Text style={styles.backText}>Back</Text>
      </Pressable>

      {!isSubmitted ? (
        <>
          <View style={styles.header}>
            <LinearGradient
              colors={[theme.colors.primary, theme.colors.secondary]}
              style={styles.iconWrap}
            >
              <MessageCircle size={28} color={theme.colors.white || theme.colors.primaryForeground} />
            </LinearGradient>

            <Text style={styles.title}>Contact Support</Text>
            <Text style={styles.subtitle}>
              Tell us what’s broken, confusing, or annoying 😌
            </Text>
          </View>

          <View style={styles.card}>
            <Text style={styles.label}>Name</Text>
            <TextInput value={name} onChangeText={setName} style={styles.input} />

            <Text style={styles.label}>Email</Text>
            <View style={styles.inputRow}>
              <Mail size={18} color={theme.colors.mutedForeground} />
              <TextInput value={email} onChangeText={setEmail} style={styles.inputFlex} />
            </View>

            <Text style={styles.label}>Subject</Text>
            <TextInput value={subject} onChangeText={setSubject} style={styles.input} />

            <Text style={styles.label}>Message</Text>
            <TextInput
              value={message}
              onChangeText={setMessage}
              multiline
              style={[styles.input, { height: 120 }]}
            />

            <Pressable onPress={handleSubmit}>
              <LinearGradient
                colors={[theme.colors.primary, theme.colors.secondary]}
                style={styles.button}
              >
                <Text style={styles.buttonText}>Send Message</Text>
                <Send size={16} color={theme.colors.white || theme.colors.primaryForeground} />
              </LinearGradient>
            </Pressable>
          </View>
        </>
      ) : (
        <>
          <View style={styles.header}>
            <LinearGradient
              colors={[theme.colors.primary, theme.colors.secondary]}
              style={styles.iconWrap}
            >
              <CheckCircle size={28} color={theme.colors.white || theme.colors.primaryForeground} />
            </LinearGradient>

            <Text style={styles.title}>Sent!</Text>
            <Text style={styles.subtitle}>We’ll get back to you.</Text>
          </View>

          <View style={styles.card}>
            <Pressable onPress={() => setIsSubmitted(false)}>
              <View style={styles.secondaryBtn}>
                <Text style={styles.secondaryText}>Send Another</Text>
              </View>
            </Pressable>

            <Pressable onPress={() => router.back()}>
              <LinearGradient
                colors={[theme.colors.primary, theme.colors.secondary]}
                style={styles.button}
              >
                <ArrowLeft size={16} color={theme.colors.white || theme.colors.primaryForeground} />
                <Text style={styles.buttonText}>Back</Text>
              </LinearGradient>
            </Pressable>
          </View>
        </>
      )}
    </ScrollView>
  );
}

const createStyles = (theme: any) => StyleSheet.create({
  container: {
    flexGrow: 1,
    padding: 20,
    paddingBottom: 190,
    backgroundColor: theme.colors.backgroundSolid || theme.colors.background,
  },
  backBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginBottom: 10,
  },
  backText: { color: theme.colors.foreground },
  header: { alignItems: "center", marginBottom: 20 },
  iconWrap: {
    width: 60,
    height: 60,
    borderRadius: 20,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 10,
  },
  title: {
    fontSize: 26,
    fontWeight: "800",
    color: theme.colors.foreground || theme.colors.foreground,
  },
  subtitle: {
    color: theme.colors.mutedForeground || theme.colors.muted,
    textAlign: "center",
  },
  card: {
    backgroundColor: theme.colors.card,
    padding: 20,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  label: {
    marginTop: 10,
    color: theme.colors.foreground || theme.colors.foreground,
  },
  input: {
    backgroundColor: theme.colors.inputBackground || theme.colors.card,
    padding: 12,
    borderRadius: 10,
    marginTop: 5,
    color: theme.colors.foreground || theme.colors.foreground,
  },
  inputRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    backgroundColor: theme.colors.inputBackground || theme.colors.card,
    padding: 12,
    borderRadius: 10,
  },
  inputFlex: {
    flex: 1,
    color: theme.colors.foreground || theme.colors.foreground,
  },
  button: {
    marginTop: 15,
    padding: 14,
    borderRadius: 12,
    flexDirection: "row",
    justifyContent: "center",
    gap: 8,
  },
  buttonText: { color: theme.colors.white || theme.colors.primaryForeground, fontWeight: "700" },
  secondaryBtn: {
    marginTop: 10,
    padding: 14,
    borderRadius: 12,
    backgroundColor: theme.colors.softBg || theme.colors.card,
    alignItems: "center",
  },
  secondaryText: { color: theme.colors.foreground },
});
