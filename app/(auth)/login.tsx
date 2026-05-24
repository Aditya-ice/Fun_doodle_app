import { Link, router } from 'expo-router';
import { useState } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Button } from '@/components/shared/Button';
import { GradientBackground } from '@/components/shared/GradientBackground';
import { TextField } from '@/components/shared/TextField';
import { colors, spacing, typography } from '@/constants/theme';
import { createDemoUser, signIn } from '@/services/auth';
import { config } from '@/constants/config';
import { useAuthStore } from '@/stores/authStore';

export default function LoginScreen() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const setUser = useAuthStore((state) => state.setUser);
  const setDemoMode = useAuthStore((state) => state.setDemoMode);
  const isDemoMode = useAuthStore((state) => state.isDemoMode) || config.demoMode;

  const handleLogin = async () => {
    setLoading(true);
    setError('');

    try {
      const user = await signIn(email.trim(), password);
      setUser(user);
      router.replace(user.coupleId ? '/(app)/canvas' : '/(auth)/pair');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to sign in');
    } finally {
      setLoading(false);
    }
  };

  const handleDemo = () => {
    setDemoMode(true);
    setUser(createDemoUser('Jordan'));
    router.replace('/(auth)/pair');
  };

  return (
    <GradientBackground>
      <SafeAreaView style={styles.safeArea}>
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
          style={styles.flex}
        >
          <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
            <View style={styles.header}>
              <Text style={styles.title}>Welcome back</Text>
              <Text style={styles.subtitle}>Your shared canvas is waiting.</Text>
            </View>

            <View style={styles.form}>
              <TextField
                value={email}
                onChangeText={setEmail}
                placeholder="Email"
                autoCapitalize="none"
                keyboardType="email-address"
                error={Boolean(error)}
              />
              <TextField
                value={password}
                onChangeText={setPassword}
                placeholder="Password"
                secureTextEntry
                error={Boolean(error)}
              />
              {error ? <Text style={styles.error}>{error}</Text> : null}
            </View>

            <View style={styles.actions}>
              <Button title="Sign in" loading={loading} onPress={handleLogin} />
              {isDemoMode ? (
                <Button title="Try demo mode" variant="secondary" onPress={handleDemo} />
              ) : null}
              <Link href="/(auth)/signup" asChild>
                <Button title="Create an account" variant="ghost" />
              </Link>
            </View>
          </ScrollView>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </GradientBackground>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1 },
  flex: { flex: 1 },
  content: {
    flexGrow: 1,
    paddingHorizontal: 20,
    paddingVertical: spacing.xxxl,
    justifyContent: 'center',
    gap: spacing.xxl,
  },
  header: {
    alignItems: 'center',
    gap: spacing.sm,
  },
  title: {
    ...typography.displaySmall,
    color: colors.espresso,
  },
  subtitle: {
    ...typography.body,
    color: colors.mocha,
    textAlign: 'center',
  },
  form: {
    gap: spacing.md,
  },
  actions: {
    gap: spacing.md,
    alignItems: 'center',
  },
  error: {
    ...typography.bodySmall,
    color: colors.error,
  },
});
