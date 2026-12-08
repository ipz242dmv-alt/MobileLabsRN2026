import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Screen from '../../components/Screen';
import { Avatar, Banner, confirmAction, Loader, PrimaryButton, TextField } from '../../components/ui';
import { colors, fonts, radius } from '../../constants/theme';
import { useAuth } from '../../context/AuthContext';
import { USERS_COLLECTION } from '../../services/userService';
import { errorMessage } from '../../utils/errors';
import { formatAge, formatDateTime, formatTime } from '../../utils/format';
import { isProfileComplete, validateProfile } from '../../utils/validation';

// Форма редагування профілю. Початкові значення беруться з документа Firestore;
// Після збереження profile оновлюється, і форма знову стає «без змін».
function ProfileForm({ profile, onSave }) {
  const [name, setName] = useState(profile.name);
  const [age, setAge] = useState(profile.age == null ? '' : String(profile.age));
  const [city, setCity] = useState(profile.city);
  const [errors, setErrors] = useState({});
  const [error, setError] = useState(null);
  const [savedAt, setSavedAt] = useState(null);
  const [saving, setSaving] = useState(false);

  const dirty =
    name !== profile.name || city !== profile.city || age !== (profile.age == null ? '' : String(profile.age));

  async function submit() {
    const { errors: next, values } = validateProfile({ name, age, city });
    setErrors(next);
    setError(null);
    setSavedAt(null);
    if (Object.keys(next).length) return;

    setSaving(true);
    try {
      await onSave(values); // updateDoc(users/{uid})
      setSavedAt(new Date());
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setSaving(false);
    }
  }

  return (
    <View style={styles.card}>
      <Text style={styles.cardTitle}>Особисті дані</Text>
      <Banner type="error" text={error} />
      <Banner type="success" text={savedAt && !dirty ? `Профіль збережено в Firestore о ${formatTime(savedAt)}` : null} />
      <TextField
        label="Ім'я"
        icon="person-outline"
        value={name}
        onChangeText={setName}
        error={errors.name}
        placeholder="Наприклад, Марина"
        autoCapitalize="words"
        maxLength={60}
      />
      <TextField
        label="Вік"
        icon="calendar-outline"
        value={age}
        onChangeText={(t) => setAge(t.replace(/[^0-9]/g, ''))}
        error={errors.age}
        placeholder="Повних років"
        keyboardType="number-pad"
        maxLength={3}
      />
      <TextField
        label="Місто"
        icon="location-outline"
        value={city}
        onChangeText={setCity}
        error={errors.city}
        placeholder="Наприклад, Житомир"
        autoCapitalize="words"
        maxLength={60}
      />
      <PrimaryButton title="Зберегти зміни" icon="save-outline" onPress={submit} loading={saving} disabled={!dirty} />
    </View>
  );
}

function InfoRow({ icon, label, value, mono }) {
  return (
    <View style={styles.row}>
      <Ionicons name={icon} size={18} color={colors.textMuted} />
      <Text style={styles.rowLabel}>{label}</Text>
      <Text style={[styles.rowValue, mono && styles.mono]} selectable numberOfLines={2}>
        {value}
      </Text>
    </View>
  );
}

export default function ProfileScreen() {
  const { user, profile, profileStatus, profileError, reloadProfile, saveProfile, logout } = useAuth();
  const [loggingOut, setLoggingOut] = useState(false);

  if (!profile && profileStatus !== 'error') return <Loader text="Завантаження профілю з Firestore…" />;

  if (!profile) {
    return (
      <Screen>
        <Banner type="error" text={`Не вдалося завантажити профіль. ${errorMessage(profileError)}`} />
        <PrimaryButton title="Спробувати ще раз" icon="refresh" onPress={reloadProfile} />
        <PrimaryButton title="Вийти" variant="outline" icon="log-out-outline" onPress={logout} />
      </Screen>
    );
  }

  const complete = isProfileComplete(profile);
  const subtitle = [profile.age ? formatAge(profile.age) : null, profile.city || null].filter(Boolean).join(' · ');

  function askDelete() {
    confirmAction(
      'Видалити акаунт?',
      'Буде остаточно видалено обліковий запис і всі дані профілю. Далі потрібно буде підтвердити дію паролем.',
      () => router.push('/delete-account'),
      'Продовжити',
    );
  }

  async function doLogout() {
    setLoggingOut(true);
    await logout();
  }

  return (
    <Screen>
      <View style={[styles.card, styles.hero]}>
        <Avatar name={profile.name || user.email} size={64} color={complete ? colors.blue : colors.orange} />
        <View style={{ flex: 1, gap: 2 }}>
          <Text style={styles.heroName} numberOfLines={1}>
            {profile.name || 'Профіль не заповнено'}
          </Text>
          {subtitle ? <Text style={styles.heroSub}>{subtitle}</Text> : null}
          <Text style={styles.heroEmail} numberOfLines={1}>
            {user.email}
          </Text>
        </View>
      </View>

      {!complete ? <Banner type="warning" text="Заповніть ім'я, вік і місто та натисніть «Зберегти зміни»." /> : null}

      <ProfileForm key={user.uid} profile={profile} onSave={saveProfile} />

      <View style={styles.card}>
        <Text style={styles.cardTitle}>Дані в Cloud Firestore</Text>
        <InfoRow icon="document-text-outline" label="Документ" value={`${USERS_COLLECTION}/${user.uid}`} mono />
        <InfoRow icon="time-outline" label="Створено" value={formatDateTime(profile.createdAt)} />
        <InfoRow icon="refresh-outline" label="Оновлено" value={formatDateTime(profile.updatedAt)} />
      </View>

      <View style={{ gap: 10 }}>
        <PrimaryButton title="Вийти з акаунта" variant="outline" icon="log-out-outline" onPress={doLogout} loading={loggingOut} />
        <PrimaryButton title="Видалити акаунт" variant="outline-danger" icon="trash-outline" onPress={askDelete} />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  card: { gap: 14, padding: 18, borderRadius: radius.lg, backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border },
  cardTitle: { fontFamily: fonts.bold, fontSize: 16, color: colors.text },
  hero: { flexDirection: 'row', alignItems: 'center' },
  heroName: { fontFamily: fonts.bold, fontSize: 19, color: colors.text },
  heroSub: { fontFamily: fonts.medium, fontSize: 14, color: colors.text },
  heroEmail: { fontFamily: fonts.regular, fontSize: 13, color: colors.textMuted },
  row: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  rowLabel: { width: 82, fontFamily: fonts.medium, fontSize: 13, color: colors.textMuted },
  rowValue: { flex: 1, fontFamily: fonts.semibold, fontSize: 13, color: colors.text },
  mono: { fontFamily: fonts.medium, fontSize: 12, wordBreak: 'break-all' },
});
