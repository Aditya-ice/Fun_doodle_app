import { useRef, useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { Button } from '@/components/shared/Button';
import { colors, radii, spacing, typography } from '@/constants/theme';
import { config } from '@/constants/config';

interface CodeEntryProps {
  onSubmit: (code: string) => void;
  loading?: boolean;
  onSwitchToCreate?: () => void;
}

export function CodeEntry({ onSubmit, loading = false, onSwitchToCreate }: CodeEntryProps) {
  const [code, setCode] = useState('');
  const [isFocused, setIsFocused] = useState(false);
  const inputRef = useRef<TextInput | null>(null);

  const updateCode = (text: string) => {
    const normalized = text
      .replace(/[^a-zA-Z0-9]/g, '')
      .toUpperCase()
      .slice(0, config.inviteCodeLength);
    setCode(normalized);
  };

  const isComplete = code.length === config.inviteCodeLength;
  const values = Array.from({ length: config.inviteCodeLength }, (_, index) => code[index] ?? '');
  const focusedIndex = Math.min(code.length, config.inviteCodeLength - 1);

  return (
    <View style={styles.container}>
      <Pressable style={styles.boxRow} onPress={() => inputRef.current?.focus()}>
        <TextInput
          ref={inputRef}
          value={code}
          onChangeText={updateCode}
          onFocus={() => setIsFocused(true)}
          onBlur={() => setIsFocused(false)}
          maxLength={config.inviteCodeLength}
          autoCapitalize="characters"
          autoCorrect={false}
          keyboardType="default"
          textContentType="oneTimeCode"
          style={styles.hiddenInput}
          selectionColor={colors.blushDeep}
        />
        {values.map((value, index) => {
          const filled = Boolean(value);
          const focused = isFocused && focusedIndex === index;

          return (
            <View key={index} style={[styles.box, filled && styles.boxFilled, focused && styles.boxFocused]}>
              <Text style={styles.boxText}>{value}</Text>
            </View>
          );
        })}
      </Pressable>

      <Button
        title="Connect"
        loading={loading}
        disabled={!isComplete}
        onPress={() => onSubmit(code)}
        style={!isComplete ? styles.disabledButton : undefined}
      />

      {onSwitchToCreate ? (
        <Button title="Don't have a code? Create one instead" variant="ghost" onPress={onSwitchToCreate} />
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: spacing.xl,
    alignItems: 'center',
  },
  boxRow: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  box: {
    width: 44,
    height: 52,
    borderRadius: radii.md,
    borderWidth: 1.5,
    borderColor: colors.silk,
    backgroundColor: colors.white,
    alignItems: 'center',
    justifyContent: 'center',
  },
  boxFilled: {
    borderColor: colors.blush,
  },
  boxFocused: {
    borderColor: colors.blushDeep,
    transform: [{ scale: 1.03 }],
  },
  hiddenInput: {
    position: 'absolute',
    width: 1,
    height: 1,
    opacity: 0,
  },
  boxText: {
    ...typography.code,
    fontSize: 24,
    letterSpacing: 0,
    color: colors.espresso,
    textAlign: 'center',
  },
  disabledButton: {
    opacity: 0.5,
  },
});
