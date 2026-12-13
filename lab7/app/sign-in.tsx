import { router } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import AuthHeader from '../components/AuthHeader';
import Screen from '../components/Screen';
import { Banner, Button, card, TextField } from '../components/ui';
import { colors, fonts, student } from '../constants/theme';
import { errorText } from '../lib/errors';
import { supabase } from '../lib/supabase';

export default function SignInScreen() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function submit() {
    if (!email.trim() || !password) {
      setError('Введіть email і пароль');
      return;
    }
    setError(null);
    setLoading(true);
    const { error: err } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
    setLoading(false);
    // успішний вхід → onAuthStateChange → Stack.Protected відкриває магазин
    if (err) setError(errorText(err));
  }

  return (
    <Screen topInset contentStyle={{ justifyContent: 'center' }}>
      <AuthHeader title="Вхід" subtitle="Увійдіть, щоб переглядати каталог і робити замовлення" />
      <Banner type="error" text={error} />
      <View style={styles.card}>
        <TextField
          label="Email"
          icon="mail-outline"
          value={email}
          onChangeText={setEmail}
          placeholder="name@example.com"
          keyboardType="email-address"
          autoCapitalize="none"
          autoComplete="email"
        />
        <TextField
          label="Пароль"
          icon="lock-closed-outline"
          value={password}
          onChangeText={setPassword}
          placeholder="Ваш пароль"
          secure
          autoCapitalize="none"
          autoComplete="current-password"
          returnKeyType="go"
          onSubmitEditing={submit}
        />
        <Button title="Увійти" icon="log-in-outline" onPress={submit} loading={loading} />
      </View>
      <View style={styles.footer}>
        <Text style={styles.muted}>Ще немає акаунта?</Text>
        <Button title="Зареєструватися" variant="ghost" compact onPress={() => router.push('/sign-up')} />
      </View>
      <Text style={styles.student}>
        {student.fullName} · {student.group}
      </Text>
    </Screen>
  );
}

const styles = StyleSheet.create({
  card: { ...card, gap: 14, padding: 18 },
  footer: { alignItems: 'center' },
  muted: { fontFamily: fonts.regular, fontSize: 14, color: colors.textMuted },
  student: { textAlign: 'center', fontFamily: fonts.medium, fontSize: 12, color: colors.placeholder },
});
