import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Heart } from 'lucide-react-native';
import { CodeEntry } from '@/components/pairing/CodeEntry';
import { InviteCodeGenerator } from '@/components/pairing/InviteCodeGenerator';
import { Button } from '@/components/shared/Button';
import { GradientBackground } from '@/components/shared/GradientBackground';
import { Header } from '@/components/shared/Header';
import { colors, spacing, typography } from '@/constants/theme';
import * as Haptics from 'expo-haptics';
import { formatInviteTtlLabel, PairingError, redeemInviteCode } from '@/services/pairing';
import { getUserProfile } from '@/services/users';
import { useAuthStore } from '@/stores/authStore';
import { useSettingsStore } from '@/stores/settingsStore';

type PairMode = 'welcome' | 'invite' | 'enter';

export default function PairScreen() {
  const [mode, setMode] = useState<PairMode>('welcome');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const user = useAuthStore((state) => state.user);
  const setUser = useAuthStore((state) => state.setUser);
  const isDemoMode = useAuthStore((state) => state.isDemoMode);
  const setPartnerName = useSettingsStore((state) => state.setPartnerName);

  useEffect(() => {
    if (!user?.coupleId) return;
    router.replace('/(app)/canvas');
  }, [user?.coupleId]);

  const completePairing = async (code: string) => {
    if (!user) return;

    setLoading(true);
    setError('');

    try {
      const couple = await redeemInviteCode(code, user.uid);
      if (!couple) {
        setError('That code is invalid or expired.');
        return;
      }

      const partnerId = couple.userA === user.uid ? couple.userB : couple.userA;
      setUser({ ...user, coupleId: couple.id, partnerId });

      const partnerProfile = await getUserProfile(partnerId);
      if (partnerProfile) {
        setPartnerName(partnerProfile.displayName);
      }

      await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      router.replace('/(app)/canvas');
    } catch (err) {
      setError(err instanceof PairingError ? err.message : err instanceof Error ? err.message : 'Unable to connect');
    } finally {
      setLoading(false);
    }
  };

  const skipPairing = () => {
    if (!user) return;
    setUser({ ...user, coupleId: 'demo-couple', partnerId: 'demo-partner' });
    setPartnerName('Maya');
    router.replace('/(app)/canvas');
  };

  return (
    <GradientBackground>
      <SafeAreaView style={styles.safeArea}>
        <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
          {mode === 'welcome' ? (
            <>
              <Pressable style={styles.skip} onPress={skipPairing}>
                <Text style={styles.skipText}>Skip</Text>
              </Pressable>

              <View style={styles.hero}>
                <View style={styles.phoneRow}>
                  <View style={styles.phone} />
                  <Heart size={36} color={colors.blushDeep} fill={colors.blushDeep} strokeWidth={1.5} />
                  <View style={styles.phone} />
                </View>
              </View>

              <View style={styles.copy}>
                <Text style={styles.title}>Connect with{'\n'}your partner</Text>
                <Text style={styles.subtitle}>
                  A quiet little canvas, just for the two of you. Draw together no matter the distance.
                </Text>
              </View>

              <View style={styles.actions}>
                <Button title="Create invite" onPress={() => setMode('invite')} />
                <Button title="Enter code" variant="secondary" onPress={() => setMode('enter')} />
              </View>
            </>
          ) : null}

          {mode === 'invite' ? (
            <>
              <Header
                title={'Share this with\nyour partner'}
                subtitle={`The code expires in ${formatInviteTtlLabel()}.`}
                onBack={() => setMode('welcome')}
              />
              <InviteCodeGenerator onSwitchToEntry={() => setMode('enter')} />
            </>
          ) : null}

          {mode === 'enter' ? (
            <>
              <Header
                title="Enter their code"
                subtitle="Ask your partner for the 6-letter code they got."
                onBack={() => setMode('welcome')}
              />
              <CodeEntry
                loading={loading}
                onSubmit={completePairing}
                onSwitchToCreate={() => setMode('invite')}
              />
              {error ? <Text style={styles.error}>{error}</Text> : null}
              {isDemoMode ? (
                <Button title="Use demo couple" variant="secondary" onPress={skipPairing} />
              ) : null}
            </>
          ) : null}
        </ScrollView>
      </SafeAreaView>
    </GradientBackground>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1 },
  content: {
    flexGrow: 1,
    paddingHorizontal: 28,
    paddingBottom: spacing.xxl,
    gap: spacing.xl,
  },
  skip: {
    alignSelf: 'flex-end',
    paddingVertical: spacing.sm,
  },
  skipText: {
    ...typography.bodySmall,
    color: colors.latte,
  },
  hero: {
    height: 180,
    alignItems: 'center',
    justifyContent: 'center',
  },
  phoneRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.lg,
  },
  phone: {
    width: 72,
    height: 120,
    borderRadius: 16,
    borderWidth: 1.5,
    borderColor: colors.blush,
    backgroundColor: 'rgba(255, 255, 255, 0.8)',
  },
  copy: {
    alignItems: 'center',
    gap: spacing.md,
  },
  title: {
    ...typography.displaySmall,
    color: colors.espresso,
    textAlign: 'center',
  },
  subtitle: {
    ...typography.body,
    color: colors.mocha,
    textAlign: 'center',
  },
  actions: {
    gap: spacing.md,
    marginTop: spacing.xl,
  },
  error: {
    ...typography.bodySmall,
    color: colors.error,
    textAlign: 'center',
  },
});
