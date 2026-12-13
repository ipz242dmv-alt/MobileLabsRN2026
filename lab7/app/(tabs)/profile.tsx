import { useEffect, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import BrandMark from '../../components/BrandMark';
import Screen from '../../components/Screen';
import { Banner, Button, card, confirmAction, Loader, TextField } from '../../components/ui';
import { colors, fonts } from '../../constants/theme';
import { useAuth } from '../../context/AuthContext';
import { errorText } from '../../lib/errors';
import { supabase } from '../../lib/supabase';
import type { Profile } from '../../lib/types';

function ProfileForm({ profile, onSaved }: { profile: Profile; onSaved: (p: Profile) => void }) {
  const [username, setUsername] = useState(profile.username);
  const [phone, setPhone] = useState(profile.phone);
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);
  const [loading, setLoading] = useState(false);
  const dirty = username !== profile.username || phone !== profile.phone;

  async function save() {
    setError(null);
    setSaved(false);
    if (!username.trim()) {
      setError("Ім'я не може бути порожнім");
      return;
    }
    const digits = phone.replace(/\D/g, '');
    if (phone.trim() && (digits.length < 10 || digits.length > 13)) {
      setError('Телефон має містити 10–13 цифр');
      return;
    }
    setLoading(true);
    // update() змінює лише власний рядок: політика RLS (select auth.uid()) = id
    const { data, error: err } = await supabase
      .from('profiles')
      .update({ username: username.trim(), phone: phone.trim() })
      .eq('id', profile.id)
      .select()
      .single();
    setLoading(false);
    if (err) {
      setError(errorText(err));
      return;
    }
    onSaved(data as Profile);
    setUsername((data as Profile).username);
    setPhone((data as Profile).phone);
    setSaved(true);
  }

  return (
    <View style={styles.card}>
      <Text style={styles.cardTitle}>Особисті дані</Text>
      <Banner type="error" text={error} />
      <Banner type="success" text={saved && !dirty ? 'Профіль збережено' : null} />
      <TextField label="Ім'я" icon="person-outline" value={username} onChangeText={setUsername} maxLength={60} autoCapitalize="words" />
      <TextField
        label="Телефон"
        icon="call-outline"
        value={phone}
        onChangeText={setPhone}
        placeholder="+380 67 123 45 67"
        keyboardType="phone-pad"
        maxLength={20}
        hint="Підставляється під час оформлення замовлення"
      />
      <Button title="Зберегти" icon="save-outline" onPress={save} loading={loading} disabled={!dirty} />
    </View>
  );
}

function PasswordForm() {
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState(false);
  const [loading, setLoading] = useState(false);

  async function change() {
    setError(null);
    setDone(false);
    if (password.length < 6) {
      setError('Новий пароль має містити щонайменше 6 символів');
      return;
    }
    if (password !== confirm) {
      setError('Паролі не збігаються');
      return;
    }
    setLoading(true);
    const { error: err } = await supabase.auth.updateUser({ password });
    setLoading(false);
    if (err) {
      setError(errorText(err));
      return;
    }
    setPassword('');
    setConfirm('');
    setDone(true);
  }

  return (
    <View style={styles.card}>
      <Text style={styles.cardTitle}>Зміна пароля</Text>
      <Banner type="error" text={error} />
      <Banner type="success" text={done ? 'Пароль змінено' : null} />
      <TextField label="Новий пароль" icon="lock-closed-outline" value={password} onChangeText={setPassword} secure autoCapitalize="none" autoComplete="new-password" />
      <TextField label="Повторіть новий пароль" icon="lock-closed-outline" value={confirm} onChangeText={setConfirm} secure autoCapitalize="none" autoComplete="new-password" />
      <Button title="Змінити пароль" variant="outline" icon="key-outline" onPress={change} loading={loading} disabled={!password} />
    </View>
  );
}

export default function ProfileScreen() {
  const { session } = useAuth();
  const user = session?.user;
  const [profile, setProfile] = useState<Profile | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [signingOut, setSigningOut] = useState(false);

  useEffect(() => {
    if (!user) return;
    let active = true;
    (async () => {
      // власний профіль: single()
      const { data, error: err } = await supabase.from('profiles').select('*').eq('id', user.id).single();
      if (!active) return;
      if (err) setError(errorText(err));
      else setProfile(data as Profile);
    })();
    return () => {
      active = false;
    };
  }, [user]);

  function signOut() {
    confirmAction('Вийти з акаунта?', 'Кошик буде очищено.', async () => {
      setSigningOut(true);
      const { error: err } = await supabase.auth.signOut();
      if (err) {
        setSigningOut(false);
        setError(errorText(err));
      }
      // успіх → onAuthStateChange(SIGNED_OUT) → Stack.Protected показує екран входу
    }, 'Вийти');
  }

  if (!profile && !error) return <Loader text="Завантаження профілю…" />;

  return (
    <Screen bottomInset={false}>
      <View style={[styles.card, styles.hero]}>
        <BrandMark size={52} />
        <View style={{ flex: 1 }}>
          <Text style={styles.name} numberOfLines={1}>
            {profile?.username || 'Покупець'}
          </Text>
          <Text style={styles.email} numberOfLines={1}>
            {user?.email}
          </Text>
        </View>
      </View>
      <Banner type="error" text={error} />
      {profile ? <ProfileForm profile={profile} onSaved={setProfile} /> : null}
      <PasswordForm />
      <Button title="Вийти" variant="danger" icon="log-out-outline" onPress={signOut} loading={signingOut} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  card: { ...card, padding: 16, gap: 12 },
  hero: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  name: { fontFamily: fonts.bold, fontSize: 19, color: colors.text },
  email: { fontFamily: fonts.regular, fontSize: 13, color: colors.textMuted },
  cardTitle: { fontFamily: fonts.bold, fontSize: 16, color: colors.text },
});
