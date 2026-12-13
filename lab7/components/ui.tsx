// Спільні UI-компоненти магазину
import { Ionicons } from '@expo/vector-icons';
import { useState, type ComponentProps, type ReactNode } from 'react';
import {
  ActivityIndicator,
  Alert,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
  type StyleProp,
  type TextInputProps,
  type ViewStyle,
} from 'react-native';
import { colors, fonts, radius } from '../constants/theme';

type IconName = ComponentProps<typeof Ionicons>['name'];

type ButtonProps = {
  title: string;
  onPress?: () => void;
  icon?: IconName;
  variant?: 'primary' | 'outline' | 'danger' | 'ghost';
  loading?: boolean;
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
  compact?: boolean;
};

export function Button({ title, onPress, icon, variant = 'primary', loading, disabled, style, compact }: ButtonProps) {
  const inactive = disabled || loading;
  const fg = variant === 'primary' || variant === 'danger' ? '#fff' : variant === 'ghost' ? colors.blue : colors.text;
  return (
    <Pressable
      onPress={onPress}
      disabled={inactive}
      accessibilityRole="button"
      accessibilityState={{ disabled: !!inactive, busy: !!loading }}
      style={({ pressed }) => [
        styles.button,
        compact && { height: 40, paddingHorizontal: 12 },
        variant === 'danger' && { backgroundColor: colors.red },
        variant === 'outline' && styles.outline,
        variant === 'ghost' && { backgroundColor: 'transparent' },
        inactive && { opacity: 0.5 },
        pressed && !inactive && { opacity: 0.85 },
        style,
      ]}
    >
      {loading ? <ActivityIndicator color={fg} /> : icon ? <Ionicons name={icon} size={18} color={fg} /> : null}
      <Text style={[styles.buttonText, { color: fg }, compact && { fontSize: 13 }]}>{title}</Text>
    </Pressable>
  );
}

type FieldProps = TextInputProps & {
  label: string;
  icon?: IconName;
  error?: string | null;
  hint?: string;
  secure?: boolean;
  containerStyle?: StyleProp<ViewStyle>;
};

export function TextField({ label, icon, error, hint, secure, containerStyle, style, ...input }: FieldProps) {
  const [hidden, setHidden] = useState(true);
  return (
    <View style={[{ gap: 6 }, containerStyle]}>
      <Text style={styles.label}>{label}</Text>
      <View style={[styles.inputWrap, input.multiline && { height: undefined, minHeight: 84, alignItems: 'flex-start', paddingVertical: 10 }, !!error && { borderColor: colors.red }]}>
        {icon ? <Ionicons name={icon} size={18} color={colors.textMuted} style={input.multiline ? { marginTop: 2 } : undefined} /> : null}
        <TextInput
          style={[styles.input, input.multiline && { textAlignVertical: 'top' }, style]}
          placeholderTextColor={colors.placeholder}
          secureTextEntry={secure && hidden}
          aria-label={label}
          autoCorrect={false}
          {...input}
        />
        {secure ? (
          <Pressable onPress={() => setHidden((h) => !h)} hitSlop={8} accessibilityLabel={hidden ? 'Показати пароль' : 'Сховати пароль'}>
            <Ionicons name={hidden ? 'eye-outline' : 'eye-off-outline'} size={20} color={colors.textMuted} />
          </Pressable>
        ) : null}
      </View>
      {error ? <Text style={styles.error}>{error}</Text> : hint ? <Text style={styles.hint}>{hint}</Text> : null}
    </View>
  );
}

const BANNER = {
  error: { bg: '#FCE3DE', fg: '#B42A13', icon: 'alert-circle' as IconName },
  success: { bg: '#E3F4E0', fg: '#2F7D22', icon: 'checkmark-circle' as IconName },
  info: { bg: '#E8EEF9', fg: colors.blue, icon: 'information-circle' as IconName },
};

export function Banner({ type = 'info', text, action }: { type?: keyof typeof BANNER; text?: string | null; action?: ReactNode }) {
  if (!text) return null;
  const c = BANNER[type];
  return (
    <View style={[styles.banner, { backgroundColor: c.bg }]} accessibilityRole="alert">
      <Ionicons name={c.icon} size={18} color={c.fg} />
      <Text style={[styles.bannerText, { color: c.fg }]}>{text}</Text>
      {action}
    </View>
  );
}

export function Chip({ label, selected, onPress }: { label: string; selected?: boolean; onPress?: () => void }) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="checkbox"
      accessibilityState={{ checked: !!selected }}
      style={[styles.chip, selected && styles.chipOn]}
    >
      {selected ? <Ionicons name="checkmark" size={14} color="#fff" /> : null}
      <Text style={[styles.chipText, selected && { color: '#fff' }]}>{label}</Text>
    </Pressable>
  );
}

export function QtyStepper({ value, onChange, min = 1, max = 99, small }: { value: number; onChange: (v: number) => void; min?: number; max?: number; small?: boolean }) {
  const size = small ? 32 : 42;
  return (
    <View style={styles.stepper}>
      <Pressable
        onPress={() => onChange(value - 1)}
        disabled={value <= min}
        accessibilityLabel="Зменшити кількість"
        style={[styles.stepBtn, { width: size, height: size }, value <= min && { opacity: 0.35 }]}
      >
        <Ionicons name="remove" size={18} color={colors.text} />
      </Pressable>
      <Text style={[styles.stepValue, small && { minWidth: 28, fontSize: 15 }]} accessibilityLabel={`Кількість ${value}`}>
        {value}
      </Text>
      <Pressable
        onPress={() => onChange(value + 1)}
        disabled={value >= max}
        accessibilityLabel="Збільшити кількість"
        style={[styles.stepBtn, { width: size, height: size }, value >= max && { opacity: 0.35 }]}
      >
        <Ionicons name="add" size={18} color={colors.text} />
      </Pressable>
    </View>
  );
}

export function Loader({ text }: { text?: string }) {
  return (
    <View style={styles.center}>
      <ActivityIndicator size="large" color={colors.blue} />
      {text ? <Text style={styles.hint}>{text}</Text> : null}
    </View>
  );
}

export function EmptyState({ icon, title, text, action }: { icon: IconName; title: string; text?: string; action?: ReactNode }) {
  return (
    <View style={[styles.center, { padding: 32 }]}>
      <View style={styles.emptyIcon}>
        <Ionicons name={icon} size={34} color={colors.blue} />
      </View>
      <Text style={styles.emptyTitle}>{title}</Text>
      {text ? <Text style={[styles.hint, { textAlign: 'center', fontSize: 14 }]}>{text}</Text> : null}
      {action}
    </View>
  );
}

// Нативний діалог Alert.alert(); у браузері — window.confirm
export function confirmAction(title: string, message: string, onConfirm: () => void, confirmText = 'Так') {
  if (Platform.OS === 'web') {
    if (window.confirm(`${title}\n\n${message}`)) onConfirm();
    return;
  }
  Alert.alert(title, message, [
    { text: 'Скасувати', style: 'cancel' },
    { text: confirmText, style: 'destructive', onPress: onConfirm },
  ]);
}

export const card = {
  backgroundColor: colors.surface,
  borderRadius: radius.lg,
  borderWidth: 1,
  borderColor: colors.border,
} as const;

const styles = StyleSheet.create({
  button: {
    flexDirection: 'row',
    gap: 8,
    height: 50,
    borderRadius: radius.sm,
    backgroundColor: colors.blue,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 16,
  },
  outline: { backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border },
  buttonText: { fontFamily: fonts.bold, fontSize: 15 },
  label: { fontFamily: fonts.semibold, fontSize: 13, color: colors.text },
  inputWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    height: 50,
    paddingHorizontal: 14,
    borderRadius: radius.sm,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  input: { flex: 1, minHeight: 24, fontFamily: fonts.regular, fontSize: 15, color: colors.text, outlineStyle: 'none' } as never,
  error: { fontFamily: fonts.medium, fontSize: 12, color: colors.red },
  hint: { fontFamily: fonts.regular, fontSize: 12, color: colors.textMuted },
  banner: { flexDirection: 'row', alignItems: 'center', gap: 8, padding: 12, borderRadius: radius.sm },
  bannerText: { flex: 1, fontFamily: fonts.medium, fontSize: 13, lineHeight: 19 },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 12,
    height: 34,
    borderRadius: 17,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  chipOn: { backgroundColor: colors.blue, borderColor: colors.blue },
  chipText: { fontFamily: fonts.semibold, fontSize: 13, color: colors.text },
  stepper: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  stepBtn: {
    borderRadius: radius.sm,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepValue: { minWidth: 36, textAlign: 'center', fontFamily: fonts.bold, fontSize: 17, color: colors.text },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 12, backgroundColor: colors.background },
  emptyIcon: { width: 72, height: 72, borderRadius: 36, backgroundColor: '#E8EEF9', alignItems: 'center', justifyContent: 'center' },
  emptyTitle: { fontFamily: fonts.bold, fontSize: 18, color: colors.text, textAlign: 'center' },
});
