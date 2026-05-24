import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  Text,
  type StyleProp,
  type PressableProps,
  type ViewStyle,
} from 'react-native';
import { colors, radii, shadows, typography } from '@/constants/theme';

type ButtonVariant = 'primary' | 'secondary' | 'ghost';

interface ButtonProps extends Omit<PressableProps, 'style'> {
  title: string;
  variant?: ButtonVariant;
  loading?: boolean;
  style?: StyleProp<ViewStyle>;
}

export function Button({
  title,
  variant = 'primary',
  loading = false,
  disabled,
  style,
  ...props
}: ButtonProps) {
  const isDisabled = disabled || loading;

  return (
    <Pressable
      accessibilityRole="button"
      disabled={isDisabled}
      style={({ pressed }) => [
        styles.base,
        styles[variant],
        isDisabled && styles.disabled,
        pressed && !isDisabled && styles[`${variant}Pressed`],
        style,
      ]}
      {...props}
    >
      {loading ? (
        <ActivityIndicator color={variant === 'primary' ? colors.white : colors.mocha} />
      ) : (
        <Text style={[styles.text, styles[`${variant}Text`], isDisabled && styles.disabledText]}>
          {title}
        </Text>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    height: 48,
    borderRadius: radii.full,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 32,
  },
  primary: {
    backgroundColor: colors.blushDeep,
    ...shadows.glow(colors.blushDeep),
  },
  primaryPressed: {
    backgroundColor: colors.blush,
  },
  secondary: {
    backgroundColor: 'transparent',
    borderWidth: 1,
    borderColor: colors.silk,
  },
  secondaryPressed: {
    backgroundColor: colors.creamDeep,
  },
  ghost: {
    backgroundColor: 'transparent',
    height: 36,
    paddingHorizontal: 8,
  },
  ghostPressed: {
    opacity: 0.7,
  },
  disabled: {
    backgroundColor: colors.dust,
    shadowOpacity: 0,
    elevation: 0,
  },
  text: {
    ...typography.titleMedium,
  },
  primaryText: {
    color: colors.white,
  },
  secondaryText: {
    color: colors.mocha,
  },
  ghostText: {
    ...typography.bodySmall,
    color: colors.latte,
  },
  disabledText: {
    color: colors.white,
  },
});
