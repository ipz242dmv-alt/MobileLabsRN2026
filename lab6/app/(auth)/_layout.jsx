import { Redirect, Stack } from 'expo-router';
import { Loader } from '../../components/ui';
import { colors, fonts } from '../../constants/theme';
import { useAuth } from '../../context/AuthContext';

// Група (auth) — екрани для НЕавторизованого користувача.
// Якщо вхід уже виконано, користувача перенаправлено до профілю.
export default function AuthLayout() {
  const { user, initializing } = useAuth();

  if (initializing) return <Loader text="Перевірка сесії…" />;
  if (user) return <Redirect href="/profile" />;

  return (
    <Stack
      screenOptions={{
        headerTitleStyle: { fontFamily: fonts.bold, fontSize: 18, color: colors.text },
        headerStyle: { backgroundColor: colors.background },
        headerTintColor: colors.blue,
        headerShadowVisible: false,
        contentStyle: { backgroundColor: colors.background },
      }}
    >
      <Stack.Screen name="login" options={{ headerShown: false, title: 'Вхід' }} />
      <Stack.Screen name="register" options={{ title: 'Реєстрація' }} />
      <Stack.Screen name="forgot-password" options={{ title: 'Відновлення пароля' }} />
    </Stack>
  );
}
