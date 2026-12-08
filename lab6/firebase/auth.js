// Firebase Authentication для Android / iOS.
// Сесія зберігається в AsyncStorage (getReactNativePersistence), тому
// користувач лишається авторизованим між запусками застосунку.
import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  connectAuthEmulator,
  getAuth,
  getReactNativePersistence,
  initializeAuth,
} from 'firebase/auth';
import { app, emulatorHost, useEmulators } from './app';

function createAuth() {
  try {
    return initializeAuth(app, {
      persistence: getReactNativePersistence(AsyncStorage),
    });
  } catch {
    // initializeAuth можна викликати лише один раз (Fast Refresh)
    return getAuth(app);
  }
}

export const auth = createAuth();
auth.languageCode = 'uk'; // листи Firebase (скидання пароля) українською

if (useEmulators && !auth.emulatorConfig) {
  connectAuthEmulator(auth, `http://${emulatorHost}:9099`, { disableWarnings: true });
}
