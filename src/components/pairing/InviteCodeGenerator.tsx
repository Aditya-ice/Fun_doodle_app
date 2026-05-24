import * as Clipboard from 'expo-clipboard';
import * as Haptics from 'expo-haptics';
import { Copy, Heart, Share2 } from 'lucide-react-native';
import { useEffect, useState } from 'react';
import { Pressable, Share, StyleSheet, Text, View } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withSequence,
  withTiming,
} from 'react-native-reanimated';
import { Button } from '@/components/shared/Button';
import { colors, radii, shadows, spacing, typography } from '@/constants/theme';
import { createInviteCode } from '@/services/pairing';
import { useAuthStore } from '@/stores/authStore';

interface InviteCodeGeneratorProps {
  onSwitchToEntry: () => void;
}

export function InviteCodeGenerator({ onSwitchToEntry }: InviteCodeGeneratorProps) {
  const userId = useAuthStore((state) => state.user?.uid ?? 'demo-user');
  const [code, setCode] = useState('');
  const pulse = useSharedValue(1);

  useEffect(() => {
    void createInviteCode(userId).then(setCode);
    pulse.value = withRepeat(
      withSequence(withTiming(1.05, { duration: 900 }), withTiming(1, { duration: 900 })),
      -1,
      false,
    );
  }, [pulse, userId]);

  const pulseStyle = useAnimatedStyle(() => ({
    transform: [{ scale: pulse.value }],
    opacity: 0.6 + (pulse.value - 1) * 8,
  }));

  const copyCode = async () => {
    if (!code) return;

    await Clipboard.setStringAsync(code);
    void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
  };

  const shareCode = async () => {
    if (!code) return;

    try {
      await Share.share({
        message: `Join me on Ours. Use invite code ${code} to connect our shared canvas.`,
      });
    } catch {
      // The share sheet can be dismissed; no user-facing error is needed.
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.codeCard}>
        <Text style={styles.code}>{code || '······'}</Text>
        <View style={styles.actions}>
          <Pressable
            style={[styles.chipPrimary, !code && styles.chipDisabled]}
            onPress={copyCode}
            disabled={!code}
            accessibilityRole="button"
            accessibilityLabel="Copy invite code"
          >
            <Copy size={16} color={colors.white} strokeWidth={1.75} />
            <Text style={styles.chipPrimaryText}>Copy code</Text>
          </Pressable>
          <Pressable
            style={[styles.chipSecondary, !code && styles.chipDisabled]}
            onPress={shareCode}
            disabled={!code}
            accessibilityRole="button"
            accessibilityLabel="Share invite code"
          >
            <Share2 size={16} color={colors.mocha} strokeWidth={1.75} />
            <Text style={styles.chipSecondaryText}>Share</Text>
          </Pressable>
        </View>
      </View>

      <View style={styles.waitingBlock}>
        <Animated.View style={[styles.waitingCircle, pulseStyle]}>
          <Heart size={22} color={colors.blushDeep} fill={colors.blushDeep} strokeWidth={1.75} />
        </Animated.View>
        <Text style={styles.waitingText}>Waiting for your partner…</Text>
      </View>

      <Button title="Or enter their code instead" variant="ghost" onPress={onSwitchToEntry} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: spacing.xl,
    alignItems: 'center',
  },
  codeCard: {
    width: '100%',
    backgroundColor: 'rgba(255, 255, 255, 0.7)',
    borderRadius: radii.xl,
    borderWidth: 1,
    borderColor: 'rgba(212, 83, 126, 0.15)',
    padding: spacing.xl,
    alignItems: 'center',
    ...shadows.card,
  },
  code: {
    fontFamily: 'DMMono_400Regular',
    fontSize: 30,
    letterSpacing: 8,
    color: colors.espresso,
  },
  actions: {
    flexDirection: 'row',
    gap: spacing.md,
    marginTop: spacing.lg,
  },
  chipPrimary: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: colors.blushDeep,
    borderRadius: radii.full,
    paddingHorizontal: 16,
    paddingVertical: 10,
    ...shadows.glow(colors.blushDeep),
  },
  chipPrimaryText: {
    ...typography.label,
    color: colors.white,
  },
  chipSecondary: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    borderWidth: 1,
    borderColor: colors.silk,
    borderRadius: radii.full,
    paddingHorizontal: 16,
    paddingVertical: 10,
  },
  chipSecondaryText: {
    ...typography.label,
    color: colors.mocha,
  },
  chipDisabled: {
    opacity: 0.5,
  },
  waitingBlock: {
    alignItems: 'center',
    gap: spacing.md,
  },
  waitingCircle: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: colors.blushLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  waitingText: {
    ...typography.body,
    color: colors.mocha,
  },
});
