import { Redirect } from 'expo-router';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';
import { GradientBackground } from '@/components/shared/GradientBackground';
import { colors, typography } from '@/constants/theme';
import { useAuthStore } from '@/stores/authStore';

export default function IndexScreen() {
  const user = useAuthStore((state) => state.user);
  const isLoading = useAuthStore((state) => state.isLoading);
  const isDemoMode = useAuthStore((state) => state.isDemoMode);

  if (isLoading) {
    return (
      <GradientBackground style={styles.container}>
        <Text style={styles.logo}>Ours</Text>
        <ActivityIndicator color={colors.blushDeep} />
      </GradientBackground>
    );
  }

  if (!user) {
    return <Redirect href="/(auth)/login" />;
  }

  if (!user.coupleId && !isDemoMode) {
    return <Redirect href="/(auth)/pair" />;
  }

  return <Redirect href="/(app)/canvas" />;
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
    gap: 24,
  },
  logo: {
    ...typography.displayLarge,
    color: colors.espresso,
  },
});
