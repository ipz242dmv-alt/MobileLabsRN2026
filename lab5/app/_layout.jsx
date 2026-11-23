import {
  Montserrat_400Regular,
  Montserrat_500Medium,
  Montserrat_600SemiBold,
  Montserrat_700Bold,
  useFonts,
} from '@expo-google-fonts/montserrat';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { ActivityIndicator, View } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { colors, fonts } from '../constants/theme';
import { ExplorerProvider } from '../context/ExplorerContext';

export default function RootLayout() {
  const [fontsLoaded] = useFonts({
    Montserrat_400Regular,
    Montserrat_500Medium,
    Montserrat_600SemiBold,
    Montserrat_700Bold,
  });

  if (!fontsLoaded) {
    return (
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
        <ActivityIndicator color={colors.blue} />
      </View>
    );
  }

  return (
    <SafeAreaProvider>
      <ExplorerProvider>
        <StatusBar style="dark" />
        <Stack
          screenOptions={{
            headerTitleStyle: { fontFamily: fonts.bold, fontSize: 18, color: colors.text },
            headerStyle: { backgroundColor: colors.surface },
            headerTintColor: colors.blue,
            headerShadowVisible: false,
            contentStyle: { backgroundColor: colors.background },
          }}
        >
          <Stack.Screen name="index" options={{ title: 'Файловий менеджер' }} />
          <Stack.Screen name="file" options={{ title: 'Файл' }} />
          {/* Створення папки / файлу — модальне вікно */}
          <Stack.Screen name="create" options={{ presentation: 'modal', title: 'Створення' }} />
          {/* Детальна інформація — нижня панель */}
          <Stack.Screen
            name="info"
            options={{
              presentation: 'formSheet',
              sheetAllowedDetents: [0.6, 0.95],
              sheetGrabberVisible: true,
              sheetCornerRadius: 24,
              headerShown: false,
              contentStyle: { backgroundColor: colors.surface },
            }}
          />
        </Stack>
      </ExplorerProvider>
    </SafeAreaProvider>
  );
}
