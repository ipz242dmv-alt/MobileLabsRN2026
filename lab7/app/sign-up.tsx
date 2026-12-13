import { router } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import AuthHeader from '../components/AuthHeader';
import Screen from '../components/Screen';
import { Banner, Button, card, TextField } from '../components/ui';
import { errorText } from '../lib/errors';
import { supabase } from '../lib/supabase';

type Errors = Partial<Record<'username' | 'email' | 'password' | 'confirm', string>>;

export default function SignUpScreen() {
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [errors, setErrors] = useState<Errors>({});
  const [error, setError] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function submit() {
    const next: Errors = {};
    if (!username.trim()) next.username = "Введіть ім'я";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) next.email = 'Некоректний email';
    if (password.length < 6) next.password = 'Щонайменше 6 символів';
    else if (password !== confirm) next.confirm = 'Паролі не збігаються';
    setErrors(next);
    setError(null);
    if (Object.keys(next).length) return;

    setLoading(true);
    // ім'я передається в options.data → raw_user_meta_data → тригер створює рядок profiles
    const { data, error: err } = await supabase.auth.signUp({
      email: email.trim(),
      password,
      options: { data: { username: username.trim() } },
    });
    setLoading(false);
    if (err) {
      setError(errorText(err));
      return;
    }
    // Confirm email вимкнено → сесія одразу є і Stack.Protected відкриває магазин
    if (!data.session) setInfo('Акаунт створено. Підтвердіть email і увійдіть (у Supabase увімкнено Confirm email).');
  }

  return (
    <Screen>
      <AuthHeader title="Створення акаунта" subtitle="Після реєстрації вхід виконується автоматично" />
      <Banner type="error" text={error} />
      <Banner type="info" text={info} />
      <View style={styles.card}>
        <TextField
          label="Ім'я"
          icon="person-outline"
          value={username}
          onChangeText={setUsername}
          error={errors.username}
          placeholder="Як до вас звертатися"
          autoCapitalize="words"
          maxLength={60}
        />
        <TextField
          label="Email"
          icon="mail-outline"
          value={email}
          onChangeText={setEmail}
          error={errors.email}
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
          error={errors.password}
          hint="Щонайменше 6 символів"
          secure
          autoCapitalize="none"
          autoComplete="new-password"
        />
        <TextField
          label="Повторіть пароль"
          icon="lock-closed-outline"
          value={confirm}
          onChangeText={setConfirm}
          error={errors.confirm}
          secure
          autoCapitalize="none"
          autoComplete="new-password"
          returnKeyType="go"
          onSubmitEditing={submit}
        />
        <Button title="Зареєструватися" icon="person-add-outline" onPress={submit} loading={loading} />
      </View>
      <Button title="Уже маю акаунт" variant="ghost" compact onPress={() => router.back()} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  card: { ...card, gap: 14, padding: 18 },
});
