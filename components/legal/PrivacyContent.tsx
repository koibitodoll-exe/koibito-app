import { useTheme } from '@/theme/ThemeContext';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import React, { useMemo } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';


export function PrivacyContent() {
  const { theme } = useTheme();
  
  const styles = useMemo(() => createStyles(theme), [theme]);

  function Section({
  title,
  children,
}: {
  title?: string;
  children: React.ReactNode;
}) {
  return (
    <View style={styles.section}>
      {title ? <Text style={styles.sectionTitle}>{title}</Text> : null}
      {children}
    </View>
  );
}

function SubSection({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <View style={styles.subSection}>
      <Text style={styles.subSectionTitle}>{title}</Text>
      {children}
    </View>
  );
}

function BodyText({ children }: { children: React.ReactNode }) {
  return <Text style={styles.bodyText}>{children}</Text>;
}

function BulletList({ items }: { items: string[] }) {
  return (
    <View style={styles.bulletList}>
      {items.map((item, index) => (
        <View key={`${item}-${index}`} style={styles.bulletRow}>
          <Text style={styles.bulletDot}>•</Text>
          <Text style={styles.bulletText}>{item}</Text>
        </View>
      ))}
    </View>
  );
}


  return (
    <ScrollView
      contentContainerStyle={styles.container}
      showsVerticalScrollIndicator={false}
      keyboardShouldPersistTaps="handled"
      bounces={false}
    >
      <View style={styles.bgGradient} />
      <View style={styles.orbTopLeft} />
      <View style={styles.orbBottomRight} />
      <View style={styles.orbCenter} />

      <Pressable onPress={() => router.push('/login' as any)} style={styles.backButton}>
        <Ionicons name="arrow-back" size={16} color={theme.colors.primary} />
        <Text style={styles.backText}>Back</Text>
      </Pressable>

      <View style={styles.content}>
        <View style={styles.header}>
          <View style={styles.logoWrap}>
            <Ionicons name="shield-outline" size={30} color="#FFFFFF" />
          </View>

          <Text style={styles.title}>Koibito Privacy Policy</Text>
          <Text style={styles.dateText}>Effective Date: April 4, 2026</Text>
          <Text style={styles.dateSubText}>Last Updated: April 4, 2026</Text>
        </View>

        <View style={styles.card}>
          <Section>
            <BodyText>
              This Privacy Policy explains how Koibito ("we," "us," or "our")
              collects, uses, stores, shares, and protects your information when
              you use the Koibito app, Koibito-connected devices, and related
              services (collectively, the "Service").
            </BodyText>
            <BodyText>
              This policy is designed to work alongside our Terms of Service.
            </BodyText>
          </Section>

          <Section title="1. Who We Are">
            <BodyText>
              Koibito is an AI-powered companion platform that may include
              app-based chat, paired device features, reminders, diary
              functions, social features, voice tools, games, media features,
              and personalization tools.
            </BodyText>

            <View style={styles.infoBox}>
              <Text style={styles.infoText}>Contact Email: support@koibito.app</Text>
              <Text style={styles.infoText}>Legal / Brand Name: Koibito</Text>
            </View>
          </Section>

          <Section title="2. Scope of This Policy">
            <BodyText>This Privacy Policy applies to information we collect through:</BodyText>
            <BulletList
              items={[
                'the Koibito mobile app',
                'paired Koibito devices',
                'app-to-device syncing',
                'our backend, cloud services, and support systems',
                'customer support interactions',
                'connected or integrated services that help operate Koibito',
              ]}
            />
          </Section>

          <Section title="3. Information We Collect">
            <BodyText>
              Depending on how you use Koibito, we may collect the following
              categories of information.
            </BodyText>

            <SubSection title="A. Account Information">
              <BodyText>When you create or use an account, we may collect:</BodyText>
              <BulletList
                items={[
                  'email address',
                  'password or password hash',
                  'account ID / user ID',
                  'display name or username',
                  'profile details you choose to add',
                  'authentication and login/session data',
                ]}
              />
            </SubSection>

            <SubSection title="B. Koibito Profile and Device Information">
              <BodyText>To provide Koibito features, we may collect:</BodyText>
              <BulletList
                items={[
                  'Koibito name, avatar, and profile settings',
                  'paired device identifiers',
                  'pairing status',
                  'device status information',
                  'battery level, uptime, and health/diagnostic information',
                  'device network or connection state',
                  'setup flags and pairing metadata',
                ]}
              />
            </SubSection>

            <SubSection title="C. Chat, Diary, and Interaction Data">
              <BodyText>
                When you use Koibito communication features, we may collect or process:
              </BodyText>
              <BulletList
                items={[
                  'chat messages',
                  'diary entries',
                  'Koibito diary comments',
                  'reminders',
                  'moments or feed posts',
                  'reactions, badges, relationship status signals, and interaction logs',
                  'usage events related to conversations and features',
                ]}
              />
              <BodyText>
                We process this information only as needed to provide the
                features you use, such as chat history, syncing, reminders,
                diary functions, safety systems, or support.
              </BodyText>
            </SubSection>

            <SubSection title="D. Voice, Media, and File Data">
              <BodyText>
                If you enable or use these features, we may collect or process:
              </BodyText>
              <BulletList
                items={[
                  'voice inputs or transcripts',
                  'voice notes or generated voice outputs',
                  'uploaded images, files, and documents',
                  'chat attachments and media shared through the Service',
                  'camera or gallery selections you intentionally provide',
                ]}
              />
              <BodyText>
                If audio is processed into text, we may store transcripts instead
                of raw audio where applicable.
              </BodyText>
            </SubSection>

            <SubSection title="E. Contacts, Social, and Group Data">
              <BodyText>If you use social or communication features, we may collect:</BodyText>
              <BulletList
                items={[
                  'contact request activity',
                  'friend / contact relationships',
                  'group memberships',
                  'invite records',
                  'owner approvals or permissions for Koibito chat access',
                  'comments, messages, and social interactions',
                ]}
              />
            </SubSection>

            <SubSection title="F. Payment and Purchase Data">
              <BodyText>If you make purchases, we may collect or receive:</BodyText>
              <BulletList
                items={[
                  'purchase records',
                  'subscription status',
                  'virtual currency balances',
                  'purchased digital item records',
                  'transaction metadata from payment providers',
                ]}
              />
              <BodyText>
                We typically do not store full payment card details ourselves
                when purchases are processed by platform payment providers or
                third-party processors.
              </BodyText>
            </SubSection>

            <SubSection title="G. Technical and Device Data">
              <BodyText>We may collect information such as:</BodyText>
              <BulletList
                items={[
                  'app version',
                  'device type and OS version',
                  'crash reports and diagnostics',
                  'network information',
                  'approximate technical usage information',
                  'logs needed for security, debugging, and performance',
                ]}
              />
            </SubSection>

            <SubSection title="H. Sensitive Permissions and Device Features">
              <BodyText>
                Depending on what features you enable, Koibito may request access to:
              </BodyText>
              <BulletList
                items={[
                  'microphone',
                  'camera',
                  'photo library / media gallery',
                  'Bluetooth',
                  'local network / Wi-Fi-related flows',
                  'notifications',
                  'storage or file access',
                ]}
              />
              <BodyText>
                We only request sensitive permissions when needed for the
                relevant user-facing feature.
              </BodyText>
            </SubSection>
          </Section>

          <Section title="4. How We Collect Information">
            <BodyText>We collect information in several ways:</BodyText>
            <BulletList
              items={[
                'directly from you when you sign up, chat, upload content, edit settings, or contact support',
                'automatically from your use of the app or paired device',
                'from your device when permissions are granted',
                'from platform providers, payment processors, cloud vendors, analytics tools, or other service providers that support the Service',
                'from app-to-backend and backend-to-device sync flows',
              ]}
            />
          </Section>

          <Section title="5. How We Use Information">
            <BodyText>
              We use information only for legitimate service purposes, such as
              running Koibito, providing the features you choose to use,
              maintaining security, and improving reliability.
            </BodyText>
            <BulletList
              items={[
                'create and manage accounts',
                'authenticate users',
                'pair and manage Koibito devices',
                'deliver chat, diary, reminders, messages, social, games, and settings features',
                'store and sync user preferences and Koibito configurations',
                'support app-to-device communication',
                'personalize Koibito responses and features',
                'prevent fraud, abuse, harassment, and misuse',
                'troubleshoot bugs and improve product quality',
                'confirm purchases and manage subscriptions or virtual balances',
                'send service notices and support messages',
              ]}
            />
          </Section>

          <Section title="6. AI Processing and Generated Content">
            <BodyText>
              Koibito uses automated and AI-supported systems to process prompts,
              messages, transcripts, settings, and interaction data only as
              needed to provide the features you use.
            </BodyText>
            <BulletList
              items={[
                'generating chat responses',
                'saving chat history when chat logging is enabled',
                'syncing app and paired device activity',
                'supporting diary, reminder, memory, or personalization features you choose to use',
                'improving reliability, debugging, fraud prevention, and safety systems',
              ]}
            />
            <BodyText>
              This does not mean that humans are actively or routinely reading
              every conversation.
            </BodyText>
            <BodyText>
              Human access to user content should be limited to situations where
              it is reasonably necessary, such as customer support you requested,
              abuse or security investigations, or legal compliance.
            </BodyText>
          </Section>

          <Section title="7. When We Share Information">
            <BodyText>We do not sell your personal information to advertisers.</BodyText>
            <BodyText>We may share information with:</BodyText>
            <BulletList
              items={[
                'service providers that help us run Koibito',
                'other users when you intentionally use social or sharing features',
                'legal authorities or parties where required for legal or safety reasons',
                'parties involved in a merger, acquisition, financing, restructuring, or sale of assets',
              ]}
            />
          </Section>

          <Section title="8. Data Retention">
            <BodyText>
              We retain information for as long as reasonably necessary to
              provide the Service, maintain account functionality, operate sync
              and device features, comply with legal obligations, resolve
              disputes, enforce agreements, and preserve security or
              fraud-prevention records.
            </BodyText>
          </Section>

          <Section title="9. Deletion and Your Choices">
            <BodyText>
              Depending on your location and applicable law, you may have the
              right to access certain information we hold about you, correct
              inaccurate information, request deletion, request a copy of your
              data, change permissions, revoke optional consents, and manage
              privacy settings.
            </BodyText>
            <BodyText>
              To request deletion or privacy-related support, contact us at
              support@koibito.app.
            </BodyText>
          </Section>

          <Section title="10. In-App Permissions and Controls">
            <BodyText>
              Koibito may include settings that allow you to manage or disable
              features such as notifications, chat logging, diary controls,
              profile visibility, social sharing, microphone or camera
              permissions, and device-related toggles.
            </BodyText>
          </Section>

          <Section title="11. Security">
            <BodyText>
              We use reasonable administrative, technical, and organizational
              safeguards designed to protect personal information. However, no
              service can guarantee absolute security.
            </BodyText>
          </Section>

          <Section title="12. Children’s Privacy">
            <BodyText>
              Koibito is not intended for children under the minimum age allowed
              by our Terms or by applicable law. If you believe a child has
              provided us information unlawfully, contact us and we will take
              appropriate steps.
            </BodyText>
          </Section>

          <Section title="13. International Transfers">
            <BodyText>
              Your information may be processed and stored in countries other
              than your own, depending on where our systems and service
              providers operate.
            </BodyText>
          </Section>

          <Section title="14. Third-Party Services">
            <BodyText>
              Koibito may rely on third-party services for infrastructure, AI,
              analytics, payments, notifications, storage, or other features.
              Their own terms and privacy policies may also apply.
            </BodyText>
          </Section>

          <Section title="15. Changes to This Privacy Policy">
            <BodyText>
              We may update this Privacy Policy from time to time. If we make
              material changes, we may notify you through the app, email, or
              other reasonable means.
            </BodyText>
          </Section>

          <Section title="16. Contact Us">
            <BodyText>
              If you have questions, requests, or concerns about privacy or data
              use, contact us at:
            </BodyText>
            <View style={styles.infoBox}>
              <Text style={styles.infoText}>Email: support@koibito.app</Text>
              <Text style={styles.infoText}>Company / Brand Name: Koibito</Text>
            </View>
          </Section>
        </View>
      </View>
    </ScrollView>
  );
}


const createStyles = (theme: any) => StyleSheet.create({
  container: {
    paddingHorizontal: 16,
    paddingTop: 72,
    paddingBottom: 190,
    backgroundColor: theme.colors.backgroundSolid || theme.colors.background,
  },
  bgGradient: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: theme.colors.backgroundSolid || theme.colors.background,
  },
  orbTopLeft: {
    position: 'absolute',
    top: 80,
    left: 20,
    width: 220,
    height: 220,
    borderRadius: 999,
    backgroundColor: theme.colors.primary,
  
    opacity: 0.08,},
  orbBottomRight: {
    position: 'absolute',
    bottom: 80,
    right: 20,
    width: 280,
    height: 280,
    borderRadius: 999,
    backgroundColor: theme.colors.primary,
  
    opacity: 0.08,},
  orbCenter: {
    position: 'absolute',
    top: '45%',
    alignSelf: 'center',
    width: 180,
    height: 180,
    borderRadius: 999,
    backgroundColor: theme.colors.primary,
  
    opacity: 0.08,},
  backButton: {
    position: 'absolute',
    top: 16,
    left: 16,
    zIndex: 10,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingVertical: 8,
    paddingHorizontal: 10,
  },
  backText: {
    fontSize: 13,
    color: theme.colors.primary,
    fontWeight: '600',
  },
  content: {
    width: '100%',
    maxWidth: 900,
    alignSelf: 'center',
    zIndex: 1,
  },
  header: {
    alignItems: 'center',
    marginBottom: 24,
  },
  logoWrap: {
    width: 64,
    height: 64,
    borderRadius: 22,
    backgroundColor: theme.colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 14,
  },
  title: {
    fontSize: 30,
    fontWeight: '800',
    color: theme.colors.foreground,
    textAlign: 'center',
    marginBottom: 8,
  },
  dateText: {
    fontSize: 14,
    color: theme.colors.foreground,
    textAlign: 'center',
  },
  dateSubText: {
    fontSize: 12,
    color: theme.colors.foreground,
    textAlign: 'center',
    marginTop: 2,
  },
  card: {
    backgroundColor: theme.colors.card,
    borderRadius: 28,
    padding: 22,
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  section: {
    marginBottom: 22,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '800',
    color: theme.colors.foreground,
    marginBottom: 10,
  },
  subSection: {
    marginTop: 10,
    marginBottom: 6,
  },
  subSectionTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: theme.colors.foreground,
    marginBottom: 8,
  },
  bodyText: {
    fontSize: 14,
    lineHeight: 22,
    color: theme.colors.foreground,
    marginBottom: 10,
  },
  bulletList: {
    marginTop: 2,
    marginLeft: 4,
    gap: 6,
  },
  bulletRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 8,
  },
  bulletDot: {
    fontSize: 14,
    color: theme.colors.primary,
    lineHeight: 22,
  },
  bulletText: {
    flex: 1,
    fontSize: 14,
    lineHeight: 22,
    color: theme.colors.foreground,
  },
  infoBox: {
    backgroundColor: theme.colors.card,
    borderRadius: 16,
    padding: 14,
    borderWidth: 1,
    borderColor: theme.colors.border,
    marginTop: 6,
  },
  infoText: {
    fontSize: 13,
    color: theme.colors.foreground,
    marginBottom: 4,
  },
});