import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import AuthHeader from '../../components/AuthHeader';
import Screen from '../../components/Screen';
import { Banner, LinkButton, PrimaryButton, TextField } from '../../components/ui';
import { colors } from '../../constants/theme';
import { useAuth } from '../../context/AuthContext';
import { errorMessage } from '../../utils/errors';
import { validateEmail } from '../../utils/validation';

export default function ForgotPasswordScreen() {
  const { resetPassword } = useAuth();
  const params = useLocalSearchParams();
  const [email, setEmail] = useState(typeof params.email === 'string' ? params.email : '');
  const [fieldError, setFieldError] = useState(null);
  const [error, setError] = useState(null);
  const [sentTo, setSentTo] = useState(null);
  const [loading, setLoading] = useState(false);

  async function submit() {
    const e = validateEmail(email);
    setFieldError(e);
    setError(null);
    setSentTo(null);
    if (e) return;

    setLoading(true);
    try {
      await resetPassword(email); // sendPasswordResetEmail
      setSentTo(email.trim());
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setLoading(false);
    }
  }

  return (
    <Screen>
      <AuthHeader title="Скидання пароля" subtitle="Вкажіть email акаунта — Firebase надішле лист із посиланням для встановлення нового пароля" />

      <Banner type="error" text={error} />
      <Banner
        type="success"
        text={sentTo ? `Лист для скидання пароля надіслано на ${sentTo}. Перевірте також папку «Спам».` : null}
      />

      <View style={styles.card}>
        <TextField
          label="Email"
          icon="mail-outline"
          value={email}
          onChangeText={setEmail}
          error={fieldError}
          placeholder="name@example.com"
          keyboardType="email-address"
          autoCapitalize="none"
          autoComplete="email"
          returnKeyType="send"
          onSubmitEditing={submit}
        />
        <PrimaryButton title="Надіслати лист" icon="send-outline" onPress={submit} loading={loading} />
      </View>

      <LinkButton title="Повернутися до входу" onPress={() => router.back()} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  card: { gap: 14, padding: 18, borderRadius: 16, backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border },
});
