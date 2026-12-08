import { router } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import AuthHeader from '../../components/AuthHeader';
import Screen from '../../components/Screen';
import { Banner, LinkButton, PrimaryButton, TextField } from '../../components/ui';
import { colors, fonts, student } from '../../constants/theme';
import { useAuth } from '../../context/AuthContext';
import { errorMessage } from '../../utils/errors';
import { validateEmail } from '../../utils/validation';

export default function LoginScreen() {
  const { login, notice, clearNotice } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errors, setErrors] = useState({});
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);

  async function submit() {
    const next = {};
    const e = validateEmail(email);
    if (e) next.email = e;
    if (!password) next.password = 'Введіть пароль';
    setErrors(next);
    setError(null);
    clearNotice();
    if (Object.keys(next).length) return;

    setLoading(true);
    try {
      await login(email, password);
      // після входу (auth)/_layout перенаправить до профілю
    } catch (err) {
      setError(errorMessage(err));
      setLoading(false);
    }
  }

  return (
    <Screen withTopInset contentStyle={{ justifyContent: 'center' }}>
      <AuthHeader title="Вхід" subtitle="Увійдіть, щоб переглянути та змінити свій профіль" />

      <Banner type={notice?.type} text={notice?.text} />
      <Banner type="error" text={error} />

      <View style={styles.card}>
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
          textContentType="emailAddress"
          returnKeyType="next"
        />
        <TextField
          label="Пароль"
          icon="lock-closed-outline"
          value={password}
          onChangeText={setPassword}
          error={errors.password}
          placeholder="Ваш пароль"
          secure
          autoCapitalize="none"
          autoComplete="current-password"
          textContentType="password"
          returnKeyType="go"
          onSubmitEditing={submit}
        />
        <LinkButton
          title="Забули пароль?"
          align="end"
          onPress={() => router.push({ pathname: '/forgot-password', params: { email: email.trim() } })}
        />
        <PrimaryButton title="Увійти" icon="log-in-outline" onPress={submit} loading={loading} />
      </View>

      <View style={styles.footer}>
        <Text style={styles.muted}>Немає облікового запису?</Text>
        <LinkButton title="Зареєструватися" onPress={() => router.push('/register')} />
      </View>

      <Text style={styles.student}>
        {student.fullName} · {student.group}
      </Text>
    </Screen>
  );
}

const styles = StyleSheet.create({
  card: { gap: 14, padding: 18, borderRadius: 16, backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border },
  footer: { alignItems: 'center', gap: 6 },
  muted: { fontFamily: fonts.regular, fontSize: 14, color: colors.textMuted },
  student: { marginTop: 8, textAlign: 'center', fontFamily: fonts.medium, fontSize: 12, color: colors.placeholder },
});
