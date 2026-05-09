import { useTheme } from '@/theme/ThemeContext';
import { ArrowLeft, Key, UserPlus, Volume2 } from 'lucide-react-native';
import React, { useMemo } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

interface ProviderCard {
  title: string;
  description: string;
  colors: {
    background: string;
    border: string;
  };
}

interface StepBullet {
  text: string;
}

interface StepCardProps {
  number: string;
  title: string;
  icon: React.ReactNode;
  description?: string;
  bullets?: StepBullet[];
  providerCards?: ProviderCard[];
  footerNote?: {
    text: string;
    tone: 'warning' | 'success';
  };
}

interface CustomVoiceGuideScreenProps {
  onBack: () => void;
}

const providerCards: ProviderCard[] = [
  {
    title: 'ElevenLabs',
    description: 'High-quality AI voice generation with realistic voices',
    colors: {
      background: 'softBg',
      border: 'border',
    },
  },
  {
    title: 'Hume.ai',
    description: 'Empathic voice AI with emotional understanding',
    colors: {
      background: 'softBg',
      border: 'border',
    },
  },
  {
    title: 'Fish Audio',
    description: 'Voice cloning and synthesis technology',
    colors: {
      background: 'softBg',
      border: 'border',
    },
  },
  {
    title: 'OpenAI TTS',
    description: 'Natural-sounding text-to-speech API',
    colors: {
      background: 'softBg',
      border: 'border',
    },
  },
];

const stepTwoBullets: StepBullet[] = [
  { text: 'Go to the provider\'s website and tap “Sign Up” or “Get Started”.' },
  { text: 'Complete registration with your email and details.' },
  { text: 'Verify your email address if required.' },
  { text: 'Choose a plan that fits your usage. Most offer free trials.' },
];

const stepThreeBullets: StepBullet[] = [
  { text: 'Log in to your provider dashboard or account settings.' },
  { text: 'Go to API Keys or Developer Settings.' },
  { text: 'Generate a new API key and copy it right away.' },
  { text: 'Return to Koibito app > Edit Profile > Voice > Custom Voice.' },
  { text: 'Tap Connect next to your chosen provider.' },
  { text: 'Paste your API key and tap Save.' },
];

function StepCard({
  number,
  title,
  icon,
  description,
  bullets,
  providerCards,
  footerNote,
}: StepCardProps) {
  const { theme } = useTheme();
  const styles = useMemo(() => createStyles(theme), [theme]);

  return (
    <View style={styles.card}>
      <View style={styles.stepRow}>
        <View style={styles.stepNumberWrap}>
          <View style={styles.stepNumberCircle}>
            <Text style={styles.stepNumberText}>{number}</Text>
          </View>
        </View>

        <View style={styles.stepContent}>
          <View style={styles.stepTitleRow}>
            {icon}
            <Text style={styles.stepTitle}>{title}</Text>
          </View>

          {description ? <Text style={styles.stepDescription}>{description}</Text> : null}

          {providerCards ? (
            <View style={styles.providerList}>
              {providerCards.map((provider) => (
                <View
                  key={provider.title}
                  style={[
                    styles.providerCard,
                    {
                      backgroundColor: theme.colors.softBg || theme.colors.softBg || theme.colors.card,
                      borderColor: theme.colors.border || theme.colors.border,
                    },
                  ]}
                >
                  <Text style={styles.providerTitle}>{provider.title}</Text>
                  <Text style={styles.providerDescription}>{provider.description}</Text>
                </View>
              ))}
            </View>
          ) : null}

          {bullets ? (
            <View style={styles.bulletList}>
              {bullets.map((bullet, index) => (
                <View key={`${bullet.text}-${index}`} style={styles.bulletRow}>
                  <Text style={styles.bulletDot}>•</Text>
                  <Text style={styles.bulletText}>{bullet.text}</Text>
                </View>
              ))}
            </View>
          ) : null}

          {footerNote ? (
            <View
              style={[
                styles.noteBox,
                footerNote.tone === 'warning' ? styles.warningBox : styles.successBox,
              ]}
            >
              <Text
                style={[
                  styles.noteText,
                  footerNote.tone === 'warning' ? styles.warningText : styles.successText,
                ]}
              >
                {footerNote.text}
              </Text>
            </View>
          ) : null}
        </View>
      </View>
    </View>
  );
}

export default function CustomVoiceGuideScreen({ onBack }: CustomVoiceGuideScreenProps) {
  const { theme } = useTheme();
  const styles = useMemo(() => createStyles(theme), [theme]);

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <View style={styles.page}>
        <View style={styles.header}>
          <Pressable onPress={onBack} style={styles.backButton}>
            <ArrowLeft size={20} color={theme.colors.foreground} />
          </Pressable>

          <View style={styles.headerCenter}>
            <Text style={styles.headerTitle}>Custom Voice Setup</Text>
          </View>

          <View style={styles.headerSpacer} />
        </View>

        <ScrollView
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={styles.contentContainer}
        >
          <View style={styles.card}>
            <View style={styles.introHeaderRow}>
              <View style={styles.introIconWrap}>
                <Volume2 size={24} color={theme.colors.white || theme.colors.primaryForeground} />
              </View>
              <View style={styles.introTextWrap}>
                <Text style={styles.introTitle}>How to Set Custom Voice</Text>
                <Text style={styles.introSubtitle}>Follow these simple steps</Text>
              </View>
            </View>

            <Text style={styles.introDescription}>
              Customize your Koibito&apos;s voice by connecting a third-party text-to-speech provider. This guide walks you through the setup.
            </Text>
          </View>

          <StepCard
            number="1"
            title="Choose Your Preferred TTS Provider"
            icon={<Volume2 size={20} color={theme.colors.primary} />}
            description="Select a text-to-speech provider that best suits your needs. Popular options include:"
            providerCards={providerCards}
          />

          <StepCard
            number="2"
            title="Sign Up / Create Account"
            icon={<UserPlus size={20} color={theme.colors.primary} />}
            description="Visit your chosen provider's website and create an account:"
            bullets={stepTwoBullets}
            footerNote={{
              tone: 'warning',
              text: 'Note: Most providers offer a free tier or trial period. Monthly charges may apply depending on your usage.',
            }}
          />

          <StepCard
            number="3"
            title="Connect and Paste API Key"
            icon={<Key size={20} color={theme.colors.primary} />}
            description="After creating your account, get your API key and connect it to Koibito:"
            bullets={stepThreeBullets}
            footerNote={{
              tone: 'success',
              text: 'Success! Your custom voice is now connected. You can start using it with your Koibito.',
            }}
          />

          <View style={styles.footerWrap}>
            <Pressable onPress={onBack} style={styles.footerButton}>
              <Text style={styles.footerButtonText}>Back to Edit Profile</Text>
            </Pressable>
          </View>
        </ScrollView>
      </View>
    </SafeAreaView>
  );
}

const createStyles = (theme: any) => StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: theme.colors.backgroundSolid || theme.colors.background,
  },
  page: {
    flex: 1,
    backgroundColor: theme.colors.backgroundSolid || theme.colors.background,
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
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: theme.colors.softBg || theme.colors.card,
  },
  headerCenter: {
    flex: 1,
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: '900',
    color: theme.colors.foreground,
  },
  headerSpacer: {
    width: 40,
  },
  contentContainer: {
    paddingHorizontal: 16,
    paddingTop: 20,
    paddingBottom: 190,
    gap: 20,
  },
  card: {
    backgroundColor: theme.colors.card,
    borderRadius: 24,
    padding: 20,
    borderWidth: 1,
    borderColor: theme.colors.border,
    shadowColor: theme.colors.shadowColor || theme.colors.primary,
    shadowOpacity: 0.06,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
    elevation: 2,
  },
  introHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 14,
  },
  introIconWrap: {
    width: 48,
    height: 48,
    borderRadius: 14,
    backgroundColor: theme.colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  introTextWrap: {
    flex: 1,
  },
  introTitle: {
    fontSize: 20,
    fontWeight: '800',
    color: theme.colors.foreground,
  },
  introSubtitle: {
    marginTop: 2,
    fontSize: 13,
    color: theme.colors.mutedForeground || theme.colors.muted,
  },
  introDescription: {
    fontSize: 14,
    lineHeight: 22,
    color: theme.colors.mutedForeground || theme.colors.muted,
  },
  stepRow: {
    flexDirection: 'row',
    gap: 14,
  },
  stepNumberWrap: {
    paddingTop: 2,
  },
  stepNumberCircle: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: theme.colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepNumberText: {
    color: theme.colors.white || theme.colors.primaryForeground,
    fontSize: 16,
    fontWeight: '900',
  },
  stepContent: {
    flex: 1,
  },
  stepTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 10,
  },
  stepTitle: {
    flex: 1,
    fontSize: 18,
    fontWeight: '800',
    color: theme.colors.foreground,
  },
  stepDescription: {
    fontSize: 14,
    lineHeight: 22,
    color: theme.colors.mutedForeground || theme.colors.muted,
    marginBottom: 12,
  },
  providerList: {
    gap: 8,
  },
  providerCard: {
    borderWidth: 1,
    borderRadius: 14,
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  providerTitle: {
    fontSize: 14,
    fontWeight: '800',
    color: theme.colors.foreground,
    marginBottom: 2,
  },
  providerDescription: {
    fontSize: 12,
    lineHeight: 18,
    color: theme.colors.mutedForeground || theme.colors.muted,
  },
  bulletList: {
    gap: 8,
    marginBottom: 12,
  },
  bulletRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 8,
  },
  bulletDot: {
    fontSize: 16,
    lineHeight: 20,
    color: '#8B5CF6',
    fontWeight: '900',
  },
  bulletText: {
    flex: 1,
    fontSize: 14,
    lineHeight: 21,
    color: theme.colors.mutedForeground || theme.colors.muted,
  },
  noteBox: {
    borderWidth: 1,
    borderRadius: 14,
    paddingHorizontal: 12,
    paddingVertical: 10,
    marginTop: 4,
  },
  warningBox: {
    backgroundColor: theme.colors.softBg || theme.colors.card,
    borderColor: theme.colors.border,
  },
  successBox: {
    backgroundColor: theme.colors.softBg || theme.colors.card,
    borderColor: theme.colors.border,
  },
  noteText: {
    fontSize: 12,
    lineHeight: 18,
    fontWeight: '600',
  },
  warningText: {
    color: theme.colors.foreground,
  },
  successText: {
    color: theme.colors.foreground,
  },
  footerWrap: {
    alignItems: 'center',
    paddingTop: 4,
    paddingBottom: 8,
  },
  footerButton: {
    minHeight: 48,
    borderRadius: 14,
    backgroundColor: theme.colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 20,
  },
  footerButtonText: {
    color: theme.colors.white || theme.colors.primaryForeground,
    fontSize: 15,
    fontWeight: '800',
  },
});

/*
Example Expo Router page wrapper:

import { router } from 'expo-router';
import CustomVoiceGuideScreen from '@/components/CustomVoiceGuide_RN';

export default function CustomVoiceGuidePage() {
  return <CustomVoiceGuideScreen onBack={() => router.back()} />;
}
*/