import { StyleSheet, Text, View } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withSequence,
  withTiming,
} from 'react-native-reanimated';
import { useEffect } from 'react';
import { colors, radii, typography } from '@/constants/theme';
import type { PartnerPresence } from '@/types/drawing';

interface StatusPillProps {
  presence: PartnerPresence;
  partnerName?: string;
}

const LABELS: Record<PartnerPresence, (name: string) => string> = {
  online: (name) => `${name} is here`,
  drawing: (name) => `${name} is drawing…`,
  offline: (name) => `${name} is offline`,
};

const DOT_COLORS: Record<PartnerPresence, string> = {
  online: colors.online,
  drawing: colors.drawing,
  offline: colors.offline,
};

export function StatusPill({ presence, partnerName = 'Partner' }: StatusPillProps) {
  const pulse = useSharedValue(1);

  useEffect(() => {
    if (presence === 'drawing') {
      pulse.value = withRepeat(
        withSequence(withTiming(0.5, { duration: 500 }), withTiming(1, { duration: 500 })),
        -1,
        false,
      );
    } else {
      pulse.value = withTiming(1, { duration: 300 });
    }
  }, [presence, pulse]);

  const dotStyle = useAnimatedStyle(() => ({
    opacity: pulse.value,
  }));

  return (
    <View style={styles.container} accessibilityLiveRegion="polite">
      <Animated.View
        style={[styles.dot, { backgroundColor: DOT_COLORS[presence] }, dotStyle]}
      />
      <Text style={styles.text}>{LABELS[presence](partnerName)}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.7)',
    borderRadius: radii.full,
    borderWidth: 1,
    borderColor: 'rgba(212, 83, 126, 0.15)',
    paddingHorizontal: 16,
    paddingVertical: 6,
    gap: 8,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  text: {
    ...typography.bodySmall,
    fontSize: 12,
    color: colors.mocha,
  },
});
