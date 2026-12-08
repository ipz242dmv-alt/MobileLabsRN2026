// Firebase Authentication для web-версії (expo start --web).
// getReactNativePersistence у браузері недоступний, тому використовується
// стандартне збереження сесії браузера (IndexedDB / localStorage).
import { browserLocalPersistence, connectAuthEmulator, getAuth, setPersistence } from 'firebase/auth';
import { app, emulatorHost, useEmulators } from './app';

export const auth = getAuth(app);
auth.languageCode = 'uk';
setPersistence(auth, browserLocalPersistence).catch(() => {});

if (useEmulators && !auth.emulatorConfig) {
  connectAuthEmulator(auth, `http://${emulatorHost}:9099`, { disableWarnings: true });
}
