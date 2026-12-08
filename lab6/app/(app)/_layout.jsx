import { Redirect, Stack } from 'expo-router';
import { Loader } from '../../components/ui';
import { colors, fonts } from '../../constants/theme';
import { useAuth } from '../../context/AuthContext';

// Група (app) — захищені екрани. Без авторизації доступу немає:
// компонент Redirect повертає користувача на екран входу.
export default function AppLayout() {
  const { user, initializing } = useAuth();

  if (initializing) return <Loader text="Перевірка сесії…" />;
  if (!user) return <Redirect href="/login" />;

  return (
    <Stack
      screenOptions={{
        headerTitleStyle: { fontFamily: fonts.bold, fontSize: 18, color: colors.text },
        headerStyle: { backgroundColor: colors.surface },
        headerTintColor: colors.blue,
        headerShadowVisible: false,
        contentStyle: { backgroundColor: colors.background },
      }}
    >
      <Stack.Screen name="profile" options={{ title: 'Мій профіль' }} />
      <Stack.Screen name="delete-account" options={{ presentation: 'modal', title: 'Видалення акаунта' }} />
    </Stack>
  );
}
