import { useTheme } from '@/theme/ThemeContext';

import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import React, { useMemo } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

export function TermsContent() {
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
            <Ionicons name="document-text-outline" size={30} color={theme.colors.white || theme.colors.primaryForeground} />
          </View>

          <Text style={styles.title}>Koibito Terms of Service</Text>
          <Text style={styles.dateText}>Effective Date: April 4, 2026</Text>
          <Text style={styles.dateSubText}>Last Updated: April 4, 2026</Text>
        </View>

        <View style={styles.card}>
          <Section>
            <BodyText>
              Welcome to Koibito. These Terms of Service ("Terms") govern your
              access to and use of the Koibito app, Koibito-connected devices,
              related software, websites, and services (collectively, the
              "Service"). By creating an account, accessing the Service, or
              using a Koibito device, you agree to these Terms.
            </BodyText>
            <BodyText>
              If you do not agree, do not use the Service.
            </BodyText>
          </Section>

          <Section title="1. What Koibito Is">
            <BodyText>
              Koibito is an AI-powered companion platform that may include
              app-based chat, paired device interactions, reminders, diary
              features, social features, games, voice features, media tools, and
              customization options.
            </BodyText>
            <BodyText>
              Koibito is designed for companionship, entertainment,
              organization, and interactive experiences.
            </BodyText>
          </Section>

          <Section title="2. What Koibito Is Not">
            <BodyText>
              Koibito is not a human being, therapist, doctor, lawyer,
              emergency responder, financial advisor, or other licensed
              professional.
            </BodyText>
            <BodyText>
              Koibito does not provide medical, mental health, crisis, legal,
              emergency, or other professional advice. Do not rely on Koibito
              for situations involving safety, health, self-harm, violence,
              abuse, emergency response, or legal rights.
            </BodyText>
            <BodyText>
              AI-generated responses may be inaccurate, incomplete, delayed,
              inappropriate, repetitive, or mistaken.
            </BodyText>
          </Section>

          <Section title="3. Eligibility">
            <BodyText>
              You must be at least 13 years old to use Koibito, or older if
              required by the laws in your location. If you are under the age
              of majority in your jurisdiction, you may use Koibito only with
              permission from a parent or legal guardian.
            </BodyText>
          </Section>

          <Section title="4. Your Account">
            <BodyText>
              To access some features, you may need to create an account. You
              agree to:
            </BodyText>
            <BulletList
              items={[
                'provide accurate and current account information',
                'keep your login credentials secure',
                'keep your contact information updated',
                'accept responsibility for activity under your account',
              ]}
            />
          </Section>

          <Section title="5. Paired Devices and Setup">
            <BodyText>
              Some Koibito features depend on a paired physical device,
              Bluetooth or Wi-Fi setup, internet access, cloud services,
              user-provided API keys, battery power, and compatible hardware.
            </BodyText>
            <BulletList
              items={[
                'some features may not work without successful pairing or setup',
                'service quality may depend on your network, hardware, or third-party provider availability',
                'device overheating, power loss, offline states, failed pairing, or hardware issues may interrupt the experience',
                'certain device-side features may require ongoing syncing between the app, backend, and paired device',
              ]}
            />
          </Section>

          <Section title="6. User Content">
            <BodyText>
              You may submit or upload content to Koibito, including text,
              profile details, diary entries, comments, images, files, settings,
              prompts, voice transcripts, chat history, and other content.
            </BodyText>
            <BodyText>
              You retain ownership of your User Content, but you grant Koibito a
              limited, non-exclusive, worldwide license to host, store, process,
              transmit, display, reproduce, and use that content only as
              reasonably necessary to operate, improve, secure, moderate, and
              provide the Service.
            </BodyText>
          </Section>

          <Section title="7. AI Features and Generated Content">
            <BodyText>
              Koibito may generate text, diary content, comments, reactions,
              suggestions, reminders, summaries, media-related outputs, or
              other AI-generated content.
            </BodyText>
            <BulletList
              items={[
                'generated outputs may not be unique',
                'generated outputs may resemble content generated for other users',
                'generated outputs may be incorrect or unsuitable for your intended purpose',
                'you are responsible for reviewing outputs before relying on them',
              ]}
            />
          </Section>

          <Section title="8. Acceptable Use">
            <BodyText>You agree not to use Koibito to:</BodyText>
            <BulletList
              items={[
                'break the law or encourage unlawful conduct',
                'harass, threaten, stalk, exploit, or abuse others',
                'impersonate another person or misrepresent your identity',
                'commit fraud, phishing, scams, or deceptive activity',
                'infringe intellectual property, privacy, publicity, or other rights',
                'bypass safety features, access controls, or technical restrictions',
                'use Koibito to promote violence, self-harm, terrorism, or illegal activity',
                'upload or distribute content that is hateful, defamatory, obscene, or abusive',
              ]}
            />
          </Section>

          <Section title="9. Social, Contacts, and Group Features">
            <BodyText>
              Koibito may include social and communication features such as
              contacts, requests, group chats, Koibito-to-user chat sessions,
              comments, feed or moments-style posts, game invites, and chat
              permissions.
            </BodyText>
            <BodyText>
              If you use these features, you agree not to send spam, unwanted
              invitations, or harassing messages.
            </BodyText>
          </Section>

          <Section title="10. Diary, Memory, and Emotional Features">
            <BodyText>
              Koibito may include diary entries, memory systems, mood systems,
              relationship mapping, badges, affection systems, EQ features, or
              other emotionally themed interactions.
            </BodyText>
            <BodyText>
              These features are fictional, entertainment-oriented, and
              system-generated. They are not statements of fact, diagnosis, or
              evidence of consciousness, sentience, or real emotional
              dependency.
            </BodyText>
          </Section>

          <Section title="11. Voice, Audio, Camera, and Media Features">
            <BodyText>
              If enabled, Koibito may offer voice input, voice output,
              camera-linked features, image features, media sharing, or
              transcript-based functions.
            </BodyText>
            <BodyText>
              You are responsible for ensuring you have permission before
              recording, uploading, or sharing another person’s voice, likeness,
              or content.
            </BodyText>
          </Section>

          <Section title="12. API Keys and Third-Party Services">
            <BodyText>
              Some Koibito features may rely on third-party providers,
              including AI, storage, voice, media, push notifications,
              analytics, payment, or infrastructure services. Some users may
              also provide their own API keys.
            </BodyText>
            <BodyText>
              Pricing, quotas, outages, feature changes, or deprecations from
              third parties may affect Koibito functionality.
            </BodyText>
          </Section>

          <Section title="13. Purchases, Digital Goods, and Virtual Currency">
            <BodyText>
              Koibito may offer paid features, subscriptions, digital items,
              themes, sticker packs, cosmetic content, unlocks, or virtual
              currency such as in-app points or tokens.
            </BodyText>
            <BulletList
              items={[
                'digital purchases may be final and non-refundable once delivered or consumed, unless required by law',
                'virtual items have no cash value and are not redeemable for money',
                'you may not sell, transfer, or trade virtual currency or digital goods outside authorized systems',
                'prices, availability, and item listings may change at any time',
              ]}
            />
          </Section>

          <Section title="14. Beta Features and Experimental Tools">
            <BodyText>
              Some Koibito features may be marked as beta, experimental,
              preview, early access, or similar.
            </BodyText>
            <BodyText>
              These features may be incomplete, unstable, changed, or removed at
              any time without notice.
            </BodyText>
          </Section>

          <Section title="15. Privacy">
            <BodyText>
              Your use of Koibito is also governed by our Privacy Policy. Please
              read it carefully to understand how we collect, use, store, and
              protect your information.
            </BodyText>
          </Section>

          <Section title="16. Content Moderation and Safety">
            <BodyText>
              We may monitor, filter, review, block, remove, restrict, or report
              content or behavior where reasonably necessary to:
            </BodyText>
            <BulletList
              items={[
                'enforce these Terms',
                'comply with legal obligations',
                'protect users, third parties, and the platform',
                'reduce abuse, fraud, harassment, or harmful conduct',
              ]}
            />
          </Section>

          <Section title="17. Suspension and Termination">
            <BodyText>
              We may suspend, restrict, or terminate your access to the Service
              if you violate these Terms, create legal or safety risk, engage in
              fraud or abuse, or where required by law.
            </BodyText>
          </Section>

          <Section title="18. Service Changes">
            <BodyText>
              We may modify, suspend, discontinue, replace, or update any part of
              the Service, including features, design, pricing, technical
              requirements, supported devices, and availability.
            </BodyText>
          </Section>

          <Section title="19. Intellectual Property">
            <BodyText>
              The Service, including Koibito branding, software, designs,
              graphics, interfaces, code, and related materials, is owned by us
              or our licensors and protected by applicable intellectual property
              laws.
            </BodyText>
          </Section>

          <Section title="20. Disclaimers">
            <BodyText>
              The Service is provided "as is" and "as available." To the fullest
              extent permitted by law, we disclaim all warranties, express or
              implied, including warranties of merchantability, fitness for a
              particular purpose, non-infringement, availability, accuracy, and
              reliability.
            </BodyText>
          </Section>

          <Section title="21. Limitation of Liability">
            <BodyText>
              To the fullest extent permitted by law, Koibito and its affiliates,
              officers, employees, contractors, licensors, and partners will not
              be liable for indirect, incidental, special, consequential,
              exemplary, or punitive damages, or for any loss of data, goodwill,
              profits, or business opportunity arising from your use of the
              Service.
            </BodyText>
          </Section>

          <Section title="22. Indemnification">
            <BodyText>
              You agree to indemnify and hold harmless Koibito and its
              affiliates, officers, employees, licensors, and service providers
              from claims, damages, losses, and expenses arising out of your use
              of the Service, your User Content, your violation of these Terms,
              or your violation of another person’s rights.
            </BodyText>
          </Section>

          <Section title="23. Governing Law">
            <BodyText>
              These Terms are governed by the laws of [Insert Jurisdiction],
              excluding conflict-of-law rules, unless applicable local consumer
              law requires otherwise.
            </BodyText>
          </Section>

          <Section title="24. Disputes">
            <BodyText>
              Any disputes arising out of or relating to these Terms or the
              Service will be resolved in the courts located in [Insert
              Jurisdiction], unless applicable law requires a different forum.
            </BodyText>
          </Section>

          <Section title="25. Changes to These Terms">
            <BodyText>
              We may update these Terms from time to time. If we make material
              changes, we may provide notice through the app, website, email, or
              other reasonable methods.
            </BodyText>
          </Section>

          <Section title="26. Contact">
            <BodyText>If you have questions about these Terms, contact us at:</BodyText>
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