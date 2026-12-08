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
import { AuthProvider } from '../context/AuthContext';
import { isFirebaseConfigured } from '../firebase/app';

// Підказка, якщо не створено файл .env з конфігурацією Firebase
function ConfigMissing() {
  return (
    <SafeAreaView style={styles.missing}>
      <Text style={styles.title}>Firebase не налаштовано</Text>
      <Banner
        type="warning"
        text="Створіть файл .env у папці lab6 за зразком .env.example, вставте конфігурацію Web-застосунку з Firebase Console і перезапустіть npx expo start --clear."
      />
    </SafeAreaView>
  );
}

export default function RootLayout() {
  const [fontsLoaded] = useFonts({
    Montserrat_400Regular,
    Montserrat_500Medium,
    Montserrat_600SemiBold,
    Montserrat_700Bold,
  });

  if (!fontsLoaded) return <Loader />;

  return (
    <SafeAreaProvider>
      <StatusBar style="dark" />
      {isFirebaseConfigured ? (
        <AuthProvider>
          {/* Групи маршрутів (auth) і (app); перенаправлення — у їхніх _layout.jsx */}
          <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.background } }} />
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
