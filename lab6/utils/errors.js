// Зрозумілі повідомлення для кодів помилок Firebase
const MESSAGES = {
  'auth/invalid-email': 'Некоректний формат email',
  'auth/missing-email': 'Введіть email',
  'auth/missing-password': 'Введіть пароль',
  'auth/email-already-in-use': 'Користувач з таким email уже зареєстрований',
  'auth/weak-password': 'Пароль занадто простий (мінімум 6 символів)',
  'auth/invalid-credential': 'Неправильний email або пароль',
  'auth/invalid-login-credentials': 'Неправильний email або пароль',
  'auth/wrong-password': 'Неправильний пароль',
  'auth/user-not-found': 'Користувача з таким email не знайдено',
  'auth/user-disabled': 'Обліковий запис заблоковано',
  'auth/user-mismatch': 'Пароль не відповідає поточному користувачу',
  'auth/too-many-requests': 'Забагато спроб. Спробуйте пізніше',
  'auth/network-request-failed': "Немає з'єднання з мережею",
  'auth/requires-recent-login': 'Потрібно повторно ввести пароль',
  'auth/operation-not-allowed': 'Вхід за email і паролем не увімкнено в Firebase Console',
  'auth/invalid-api-key': 'Неправильний API-ключ Firebase. Перевірте файл .env',
  'auth/api-key-not-valid.-please-pass-a-valid-api-key.': 'Неправильний API-ключ Firebase. Перевірте файл .env',
  'permission-denied': 'Доступ заборонено правилами безпеки Firestore',
  unavailable: 'Сервер Firestore недоступний. Перевірте підключення',
  'client/not-signed-in': 'Спочатку увійдіть в обліковий запис',
  'client/not-owner': 'Доступ дозволено лише до власного профілю',
};

export function errorMessage(error) {
  if (!error) return '';
  const code = error.code ?? '';
  return MESSAGES[code] ?? (code ? `Помилка: ${code}` : error.message || 'Невідома помилка');
}
