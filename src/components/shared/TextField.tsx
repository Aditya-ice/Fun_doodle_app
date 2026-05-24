import { StyleSheet, TextInput, View } from 'react-native';
import { colors, radii, typography } from '@/constants/theme';

interface TextFieldProps {
  value: string;
  onChangeText: (text: string) => void;
  placeholder?: string;
  secureTextEntry?: boolean;
  autoCapitalize?: 'none' | 'sentences' | 'words' | 'characters';
  keyboardType?: 'default' | 'email-address';
  error?: boolean;
}

export function TextField({
  value,
  onChangeText,
  placeholder,
  secureTextEntry,
  autoCapitalize = 'sentences',
  keyboardType = 'default',
  error = false,
}: TextFieldProps) {
  return (
    <View style={[styles.container, error && styles.error]}>
      <TextInput
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor={colors.dust}
        secureTextEntry={secureTextEntry}
        autoCapitalize={autoCapitalize}
        keyboardType={keyboardType}
        style={styles.input}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    height: 48,
    backgroundColor: colors.white,
    borderWidth: 1.5,
    borderColor: colors.silk,
    borderRadius: radii.md,
    paddingHorizontal: 16,
    justifyContent: 'center',
  },
  error: {
    borderColor: colors.error,
  },
  input: {
    ...typography.body,
    color: colors.espresso,
  },
});
