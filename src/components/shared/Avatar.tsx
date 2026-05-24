import { StyleSheet, Text, View } from 'react-native';
import { colors, radii, typography } from '@/constants/theme';

interface AvatarProps {
  name: string;
  size?: number;
  bordered?: boolean;
}

function getInitials(name: string): string {
  return name
    .split(' ')
    .map((part) => part[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();
}

export function Avatar({ name, size = 56, bordered = false }: AvatarProps) {
  return (
    <View
      style={[
        styles.container,
        {
          width: size,
          height: size,
          borderRadius: size / 2,
          borderWidth: bordered ? 2 : 0,
        },
      ]}
    >
      <Text style={[styles.initials, { fontSize: size * 0.32 }]}>{getInitials(name)}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: colors.blushLight,
    borderColor: colors.blush,
    alignItems: 'center',
    justifyContent: 'center',
  },
  initials: {
    ...typography.titleMedium,
    color: colors.blushDeep,
  },
});
