// Спільні UI-компоненти
import { Ionicons } from '@expo/vector-icons';
import { useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { colors, fonts, radius } from '../constants/theme';

export function PrimaryButton({ title, onPress, icon, variant = 'primary', loading, disabled, style }) {
  const danger = variant === 'danger';
  const outline = variant === 'outline';
  const ghostDanger = variant === 'outline-danger';
  const inactive = disabled || loading;
  const fg = outline ? colors.text : ghostDanger ? colors.red : '#fff';
  return (
    <Pressable
      onPress={onPress}
      disabled={inactive}
      accessibilityRole="button"
      accessibilityState={{ disabled: !!inactive, busy: !!loading }}
      style={({ pressed }) => [
        styles.button,
        danger && { backgroundColor: colors.red },
        outline && styles.outline,
        ghostDanger && [styles.outline, { borderColor: '#F3B5AA' }],
        inactive && { opacity: 0.55 },
        pressed && !inactive && { opacity: 0.85 },
        style,
      ]}
    >
      {loading ? (
        <ActivityIndicator color={fg} />
      ) : icon ? (
        <Ionicons name={icon} size={18} color={fg} />
      ) : null}
      <Text style={[styles.buttonText, { color: fg }]}>{title}</Text>
    </Pressable>
  );
}

export function LinkButton({ title, onPress, align = 'center' }) {
  return (
    <Pressable onPress={onPress} accessibilityRole="link" hitSlop={8} style={{ alignSelf: align === 'center' ? 'center' : 'flex-end' }}>
      {({ pressed }) => <Text style={[styles.link, pressed && { opacity: 0.6 }]}>{title}</Text>}
    </Pressable>
  );
}

// Поле введення з підписом, іконкою, повідомленням про помилку
// і кнопкою показу пароля
export function TextField({ label, icon, error, secure, hint, style, ...inputProps }) {
  const [hidden, setHidden] = useState(true);
  return (
    <View style={[{ gap: 6 }, style]}>
      <Text style={styles.label}>{label}</Text>
      <View style={[styles.inputWrap, error && { borderColor: colors.red }]}>
        {icon ? <Ionicons name={icon} size={18} color={colors.textMuted} /> : null}
        <TextInput
          style={styles.input}
          placeholderTextColor={colors.placeholder}
          secureTextEntry={secure && hidden}
          aria-label={label}
          autoCorrect={false}
          {...inputProps}
        />
        {secure ? (
          <Pressable
            onPress={() => setHidden((h) => !h)}
            hitSlop={8}
            accessibilityLabel={hidden ? 'Показати пароль' : 'Сховати пароль'}
          >
            <Ionicons name={hidden ? 'eye-outline' : 'eye-off-outline'} size={20} color={colors.textMuted} />
          </Pressable>
        ) : null}
      </View>
      {error ? (
        <Text style={styles.error}>{error}</Text>
      ) : hint ? (
        <Text style={styles.hint}>{hint}</Text>
      ) : null}
    </View>
  );
}

const BANNER = {
  error: { bg: '#FCE3DE', fg: '#B42A13', icon: 'alert-circle' },
  success: { bg: '#E3F4E0', fg: '#2F7D22', icon: 'checkmark-circle' },
  info: { bg: '#E8EEF9', fg: colors.blue, icon: 'information-circle' },
  warning: { bg: '#FDEBDC', fg: '#B5550C', icon: 'warning' },
};

export function Banner({ type = 'info', text }) {
  if (!text) return null;
  const c = BANNER[type];
  return (
    <View style={[styles.banner, { backgroundColor: c.bg }]} accessibilityRole="alert">
      <Ionicons name={c.icon} size={18} color={c.fg} />
      <Text style={[styles.bannerText, { color: c.fg }]}>{text}</Text>
    </View>
  );
}

export function Avatar({ name, size = 56, color = colors.blue }) {
  const initials =
    name
      .split(/[\s@._-]+/)
      .filter(Boolean)
      .map((p) => p[0])
      .join('')
      .slice(0, 2)
      .toUpperCase() || '?';
  return (
    <View style={{ width: size, height: size, borderRadius: size / 2, backgroundColor: color, alignItems: 'center', justifyContent: 'center' }}>
      <Text style={{ fontFamily: fonts.bold, color: '#fff', fontSize: size * 0.36 }}>{initials}</Text>
    </View>
  );
}

// Нативний діалог підтвердження Alert.alert(). У web-версії react-native-web
// він не реалізований, тому в браузері використовується window.confirm.
export function confirmAction(title, message, onConfirm, confirmText = 'Видалити') {
  if (Platform.OS === 'web') {
    if (window.confirm(`${title}\n\n${message}`)) onConfirm();
    return;
  }
  Alert.alert(title, message, [
    { text: 'Скасувати', style: 'cancel' },
    { text: confirmText, style: 'destructive', onPress: onConfirm },
  ]);
}

export function Loader({ text }) {
  return (
    <View style={styles.loader}>
      <ActivityIndicator size="large" color={colors.blue} />
      {text ? <Text style={styles.hint}>{text}</Text> : null}
    </View>
  );
}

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
  link: { fontFamily: fonts.semibold, fontSize: 14, color: colors.blue },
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
  input: { flex: 1, height: '100%', fontFamily: fonts.regular, fontSize: 15, color: colors.text, outlineStyle: 'none' },
  error: { fontFamily: fonts.medium, fontSize: 12, color: colors.red },
  hint: { fontFamily: fonts.regular, fontSize: 12, color: colors.textMuted },
  banner: { flexDirection: 'row', alignItems: 'flex-start', gap: 8, padding: 12, borderRadius: radius.sm },
  bannerText: { flex: 1, fontFamily: fonts.medium, fontSize: 13, lineHeight: 19 },
  loader: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 12, backgroundColor: colors.background },
});
