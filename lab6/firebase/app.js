// Ініціалізація Firebase App і Cloud Firestore.
// Значення конфігурації беруться зі змінних середовища EXPO_PUBLIC_* (файл .env),
// Expo вбудовує їх у бандл під час збирання.
import { getApp, getApps, initializeApp } from 'firebase/app';
import { connectFirestoreEmulator, getFirestore } from 'firebase/firestore';

export const firebaseConfig = {
  // Заглушка потрібна, щоб застосунок не падав без .env, а показав підказку
  apiKey: process.env.EXPO_PUBLIC_FIREBASE_API_KEY || 'missing-api-key',
  authDomain: process.env.EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.EXPO_PUBLIC_FIREBASE_PROJECT_ID || 'missing-project-id',
  storageBucket: process.env.EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.EXPO_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.EXPO_PUBLIC_FIREBASE_APP_ID,
};

export const isFirebaseConfigured = Boolean(
  process.env.EXPO_PUBLIC_FIREBASE_API_KEY && process.env.EXPO_PUBLIC_FIREBASE_PROJECT_ID,
);

// Локальні емулятори Firebase (для розробки й автотестів)
export const useEmulators = process.env.EXPO_PUBLIC_USE_EMULATORS === '1';
export const emulatorHost = process.env.EXPO_PUBLIC_EMULATOR_HOST || '127.0.0.1';

export const app = getApps().length ? getApp() : initializeApp(firebaseConfig);

export const db = getFirestore(app);

if (useEmulators) {
  try {
    connectFirestoreEmulator(db, emulatorHost, 8080);
  } catch {
    // уже підключено (повторне виконання модуля під час Fast Refresh)
  }
}
