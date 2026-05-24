import { router } from 'expo-router';
import { Alert, Pressable, ScrollView, StyleSheet, Switch, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Bell, Download, Heart, User } from 'lucide-react-native';
import { Avatar } from '@/components/shared/Avatar';
import { GradientBackground } from '@/components/shared/GradientBackground';
import { colors, radii, shadows, spacing, typography } from '@/constants/theme';
import { useCoupleStats } from '@/hooks/useCoupleStats';
import { usePartner } from '@/hooks/usePartner';
import { unpairCouple } from '@/services/pairing';
import { signOut } from '@/services/auth';
import { useAuthStore } from '@/stores/authStore';
import { useDrawingStore } from '@/stores/drawingStore';
import { useSettingsStore } from '@/stores/settingsStore';

function SettingsRow({
  icon: Icon,
  label,
  detail,
  trailing,
  onPress,
}: {
  icon: typeof User;
  label: string;
  detail?: string;
  trailing?: React.ReactNode;
  onPress?: () => void;
}) {
  const content = (
    <>
      <View style={styles.iconWrap}>
        <Icon size={20} color={colors.mocha} strokeWidth={1.75} />
      </View>
      <View style={styles.rowCopy}>
        <Text style={styles.rowLabel}>{label}</Text>
        {detail ? <Text style={styles.rowDetail}>{detail}</Text> : null}
      </View>
      {trailing}
    </>
  );

  if (onPress) {
    return (
      <Pressable style={styles.row} onPress={onPress} accessibilityRole="button">
        {content}
      </Pressable>
    );
  }

  return (
    <View style={styles.row}>
      {content}
    </View>
  );
}

export default function SettingsScreen() {
  const user = useAuthStore((state) => state.user);
  const signOutStore = useAuthStore((state) => state.signOut);
  const partnerName = usePartner();
  const coupleId = user?.coupleId ?? null;
  const { drawingCount, daysPaired, pairedSinceLabel } = useCoupleStats(coupleId);
  const clearCanvas = useDrawingStore((state) => state.clearCanvas);
  const darkMode = useSettingsStore((state) => state.darkMode);
  const hapticsEnabled = useSettingsStore((state) => state.hapticsEnabled);
  const notificationsEnabled = useSettingsStore((state) => state.notificationsEnabled);
  const privateGallery = useSettingsStore((state) => state.privateGallery);
  const setDarkMode = useSettingsStore((state) => state.setDarkMode);
  const setHapticsEnabled = useSettingsStore((state) => state.setHapticsEnabled);
  const setNotificationsEnabled = useSettingsStore((state) => state.setNotificationsEnabled);
  const setPrivateGallery = useSettingsStore((state) => state.setPrivateGallery);

  const displayName = user?.displayName ?? 'Jordan';
  const showComingSoon = (feature: string) => {
    Alert.alert(feature, 'This setting is coming in the next polish pass.');
  };

  const handleUnpair = () => {
    if (!coupleId) return;

    Alert.alert(
      `Unpair from ${partnerName}?`,
      'Your shared canvas will be cleared on this device. You can pair again with a new invite code.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Unpair',
          style: 'destructive',
          onPress: () => {
            void (async () => {
              try {
                await unpairCouple(coupleId);
                clearCanvas();
                signOutStore();
                await signOut();
                router.replace('/(auth)/login');
              } catch (err) {
                Alert.alert(
                  'Unable to unpair',
                  err instanceof Error ? err.message : 'Please try again.',
                );
              }
            })();
          },
        },
      ],
    );
  };

  return (
    <GradientBackground>
      <SafeAreaView style={styles.safeArea} edges={['top']}>
        <ScrollView contentContainerStyle={styles.content}>
          <Text style={styles.title}>Settings</Text>

          <View style={styles.coupleCard}>
            <View style={styles.avatarPair}>
              <Avatar name={displayName} size={56} bordered />
              <View style={styles.partnerAvatar}>
                <Avatar name={partnerName} size={56} />
              </View>
            </View>
            <Text style={styles.coupleName}>
              {displayName} & {partnerName}
            </Text>
            <Text style={styles.pairedSince}>{pairedSinceLabel}</Text>

            <View style={styles.statsRow}>
              <View style={styles.stat}>
                <Text style={styles.statNumber}>{drawingCount}</Text>
                <Text style={styles.statLabel}>drawings</Text>
              </View>
              <View style={styles.stat}>
                <Text style={styles.statNumber}>—</Text>
                <Text style={styles.statLabel}>hours together</Text>
              </View>
              <View style={styles.stat}>
                <Text style={styles.statNumber}>{daysPaired}</Text>
                <Text style={styles.statLabel}>days paired</Text>
              </View>
            </View>
          </View>

          <Text style={styles.sectionLabel}>preferences</Text>
          <View style={styles.sectionCard}>
            <SettingsRow
              icon={User}
              label="Your name"
              detail={displayName}
              onPress={() => showComingSoon('Edit name')}
            />
            <SettingsRow
              icon={Bell}
              label="Notifications"
              trailing={
                <Switch
                  value={notificationsEnabled}
                  onValueChange={setNotificationsEnabled}
                  trackColor={{ false: colors.dust, true: colors.blushDeep }}
                />
              }
            />
            <SettingsRow
              icon={Heart}
              label="Dark mode"
              trailing={
                <Switch
                  value={darkMode}
                  onValueChange={setDarkMode}
                  trackColor={{ false: colors.dust, true: colors.blushDeep }}
                />
              }
            />
            <SettingsRow
              icon={Heart}
              label="Private gallery"
              detail="Only you two can see saved drawings"
              trailing={
                <Switch
                  value={privateGallery}
                  onValueChange={setPrivateGallery}
                  trackColor={{ false: colors.dust, true: colors.blushDeep }}
                />
              }
            />
            <SettingsRow
              icon={Heart}
              label="Haptics"
              trailing={
                <Switch
                  value={hapticsEnabled}
                  onValueChange={setHapticsEnabled}
                  trackColor={{ false: colors.dust, true: colors.blushDeep }}
                />
              }
            />
          </View>

          <Text style={styles.sectionLabel}>canvas</Text>
          <View style={styles.sectionCard}>
            <SettingsRow
              icon={Download}
              label="Export drawing"
              detail="Save the current canvas to your device"
              onPress={() => showComingSoon('Export drawing')}
            />
          </View>

          <View style={styles.sectionCard}>
            <Pressable accessibilityRole="button" onPress={handleUnpair}>
              <Text style={styles.danger}>Unpair from {partnerName}</Text>
            </Pressable>
          </View>

          <Text style={styles.version}>Ours v1.0.0</Text>
        </ScrollView>
      </SafeAreaView>
    </GradientBackground>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1 },
  content: {
    paddingHorizontal: 20,
    paddingBottom: spacing.xxxl,
    gap: spacing.lg,
  },
  title: {
    ...typography.displaySmall,
    color: colors.espresso,
  },
  coupleCard: {
    backgroundColor: 'rgba(255, 255, 255, 0.65)',
    borderRadius: radii.xl,
    borderWidth: 1,
    borderColor: 'rgba(232, 160, 180, 0.25)',
    padding: spacing.lg,
    alignItems: 'center',
    ...shadows.card,
  },
  avatarPair: {
    flexDirection: 'row',
    marginBottom: spacing.md,
  },
  partnerAvatar: {
    marginLeft: -16,
  },
  coupleName: {
    ...typography.displaySmall,
    color: colors.espresso,
  },
  pairedSince: {
    ...typography.bodySmall,
    color: colors.mocha,
    marginTop: 4,
  },
  statsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    width: '100%',
    marginTop: spacing.lg,
    paddingTop: spacing.lg,
    borderTopWidth: 1,
    borderTopColor: colors.silk,
  },
  stat: {
    alignItems: 'center',
    flex: 1,
  },
  statNumber: {
    ...typography.displaySmall,
    color: colors.blushDeep,
  },
  statLabel: {
    ...typography.caption,
    color: colors.latte,
  },
  sectionLabel: {
    ...typography.bodySmall,
    color: colors.latte,
    letterSpacing: 0.6,
    textTransform: 'lowercase',
    marginLeft: 4,
  },
  sectionCard: {
    backgroundColor: 'rgba(255, 255, 255, 0.6)',
    borderRadius: 18,
    paddingHorizontal: spacing.lg,
    ...shadows.subtle,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: spacing.md,
    gap: spacing.md,
  },
  iconWrap: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: 'rgba(253, 232, 224, 0.88)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  rowCopy: {
    flex: 1,
  },
  rowLabel: {
    ...typography.body,
    color: colors.espresso,
  },
  rowDetail: {
    ...typography.caption,
    color: colors.latte,
    marginTop: 2,
  },
  danger: {
    ...typography.body,
    color: colors.error,
    paddingVertical: spacing.lg,
    textAlign: 'center',
  },
  version: {
    ...typography.caption,
    color: colors.dust,
    textAlign: 'center',
  },
});
