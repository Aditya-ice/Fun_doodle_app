import Animated, { useAnimatedStyle, withTiming } from 'react-native-reanimated';
import { StyleSheet, Text, View } from 'react-native';
import { colors, typography } from '@/constants/theme';
import type { CursorState } from '@/types/drawing';

interface PartnerCursorProps {
  cursor: CursorState;
  partnerName: string;
}

export function PartnerCursor({ cursor, partnerName }: PartnerCursorProps) {
  const animatedStyle = useAnimatedStyle(() => ({
    transform: [
      { translateX: withTiming(cursor.x + 22, { duration: 80 }) },
      { translateY: withTiming(cursor.y - 2, { duration: 80 }) },
    ],
  }));

  return (
    <Animated.View
      style={[styles.container, animatedStyle]}
      accessibilityElementsHidden
      pointerEvents="none"
    >
      <View style={styles.outerRing} />
      <View style={styles.innerDot} />
      <View style={styles.labelWrap}>
        <Text style={styles.label}>{partnerName} ♡</Text>
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    left: 0,
    top: 0,
    width: 16,
    height: 16,
  },
  outerRing: {
    width: 16,
    height: 16,
    borderRadius: 8,
    borderWidth: 2,
    borderColor: 'rgba(212, 83, 126, 0.6)',
  },
  innerDot: {
    position: 'absolute',
    top: 5,
    left: 5,
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: 'rgba(212, 83, 126, 0.8)',
  },
  labelWrap: {
    position: 'absolute',
    top: -18,
    left: 10,
    backgroundColor: 'rgba(255, 255, 255, 0.85)',
    borderRadius: 6,
    paddingHorizontal: 6,
    paddingVertical: 1,
  },
  label: {
    ...typography.caption,
    fontFamily: 'DMSans_500Medium',
    color: colors.blushDeep,
  },
});
