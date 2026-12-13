import {
  Montserrat_400Regular,
  Montserrat_500Medium,
  Montserrat_600SemiBold,
  Montserrat_700Bold,
  useFonts,
} from '@expo-google-fonts/montserrat';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { StyleSheet, Text } from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { Banner, Loader } from '../components/ui';
import { colors, fonts } from '../constants/theme';
import { AuthProvider, useAuth } from '../context/AuthContext';
import { CartProvider } from '../context/CartContext';
import { isSupabaseConfigured } from '../lib/supabase';

const headerOptions = {
  headerTitleStyle: { fontFamily: fonts.bold, fontSize: 17, color: colors.text },
  headerStyle: { backgroundColor: colors.surface },
  headerTintColor: colors.blue,
  headerShadowVisible: false,
  headerBackButtonDisplayMode: 'minimal' as const,
  contentStyle: { backgroundColor: colors.background },
};

// Екрани магазину доступні лише після входу: Stack.Protected з пропсом guard.
// Коли guard стає false, Expo Router сам переводить на перший доступний екран.
function RootNavigator() {
  const { session, initializing } = useAuth();
  if (initializing) return <Loader text="Перевірка сесії…" />;
  const signedIn = !!session;

  return (
    // key: після зміни акаунта кошик (стан CartProvider) починається з нуля
    <CartProvider key={session?.user.id ?? 'guest'}>
      <Stack screenOptions={headerOptions}>
        <Stack.Protected guard={signedIn}>
          <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
          <Stack.Screen name="product/[id]" options={{ title: 'Товар' }} />
          <Stack.Screen name="checkout" options={{ title: 'Оформлення замовлення', presentation: 'modal' }} />
        </Stack.Protected>
        <Stack.Protected guard={!signedIn}>
          <Stack.Screen name="sign-in" options={{ headerShown: false }} />
          <Stack.Screen name="sign-up" options={{ title: 'Реєстрація' }} />
        </Stack.Protected>
      </Stack>
    </CartProvider>
  );
}

function ConfigMissing() {
  return (
    <SafeAreaView style={styles.missing}>
      <Text style={styles.title}>Supabase не налаштовано</Text>
      <Banner
        type="error"
        text="Створіть у папці lab7 файл .env.local зі змінними EXPO_PUBLIC_SUPABASE_URL та EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY (див. .env.example) і перезапустіть npx expo start --clear."
      />
    </SafeAreaView>
  );
}

export default function RootLayout() {
  const [fontsLoaded] = useFonts({ Montserrat_400Regular, Montserrat_500Medium, Montserrat_600SemiBold, Montserrat_700Bold });
  if (!fontsLoaded) return <Loader />;

  return (
    <SafeAreaProvider>
      <StatusBar style="dark" />
      {isSupabaseConfigured ? (
        <AuthProvider>
          <RootNavigator />
        </AuthProvider>
      ) : (
        <ConfigMissing />
      )}
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  missing: { flex: 1, padding: 20, gap: 16, justifyContent: 'center', backgroundColor: colors.background },
  title: { fontFamily: fonts.bold, fontSize: 22, color: colors.text },
});
