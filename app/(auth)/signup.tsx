import { Link, router } from 'expo-router';
import { useState } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Button } from '@/components/shared/Button';
import { GradientBackground } from '@/components/shared/GradientBackground';
import { TextField } from '@/components/shared/TextField';
import { colors, spacing, typography } from '@/constants/theme';
import { signUp } from '@/services/auth';
import { useAuthStore } from '@/stores/authStore';

export default function SignupScreen() {
  const [displayName, setDisplayName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const setUser = useAuthStore((state) => state.setUser);

  const handleSignup = async () => {
    setLoading(true);
    setError('');

    try {
      const user = await signUp(email.trim(), password, displayName.trim() || 'Artist');
      setUser(user);
      router.replace('/(auth)/pair');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to create account');
    } finally {
      setLoading(false);
    }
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
              <Text style={styles.title}>Create your space</Text>
              <Text style={styles.subtitle}>A quiet little canvas, just for the two of you.</Text>
            </View>

            <View style={styles.form}>
              <TextField value={displayName} onChangeText={setDisplayName} placeholder="Your name" />
              <TextField
                value={email}
                onChangeText={setEmail}
                placeholder="Email"
                autoCapitalize="none"
                keyboardType="email-address"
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
              <Button title="Create account" loading={loading} onPress={handleSignup} />
              <Link href="/(auth)/login" asChild>
                <Button title="Already have an account?" variant="ghost" />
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
    textAlign: 'center',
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
