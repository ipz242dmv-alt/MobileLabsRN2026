// Перевірка полів форм
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export const PASSWORD_MIN = 6; // мінімальна довжина пароля у Firebase Authentication
export const NAME_MAX = 60;
export const CITY_MAX = 60;
export const AGE_MIN = 1;
export const AGE_MAX = 120;

export function validateEmail(email) {
  const value = email.trim();
  if (!value) return 'Введіть email';
  if (!EMAIL_RE.test(value)) return 'Некоректний формат email';
  return null;
}

export function validatePassword(password) {
  if (!password) return 'Введіть пароль';
  if (password.length < PASSWORD_MIN) return `Пароль має містити щонайменше ${PASSWORD_MIN} символів`;
  return null;
}

export function validateRegistration({ email, password, confirm }) {
  const errors = {};
  const e = validateEmail(email);
  if (e) errors.email = e;
  const p = validatePassword(password);
  if (p) errors.password = p;
  if (!p && password !== confirm) errors.confirm = 'Паролі не збігаються';
  return errors;
}

// Повертає { errors, values }, де age перетворено на ціле число
export function validateProfile({ name, age, city }) {
  const errors = {};
  const n = name.trim();
  const c = city.trim();
  const a = String(age).trim();

  if (!n) errors.name = "Введіть ім'я";
  else if (n.length > NAME_MAX) errors.name = `Не більше ${NAME_MAX} символів`;

  let ageNumber = null;
  if (!a) errors.age = 'Введіть вік';
  else if (!/^\d+$/.test(a)) errors.age = 'Вік має бути цілим числом';
  else {
    ageNumber = Number(a);
    if (ageNumber < AGE_MIN || ageNumber > AGE_MAX) errors.age = `Вік від ${AGE_MIN} до ${AGE_MAX}`;
  }

  if (!c) errors.city = 'Введіть місто';
  else if (c.length > CITY_MAX) errors.city = `Не більше ${CITY_MAX} символів`;

  return { errors, values: { name: n, age: ageNumber, city: c } };
}

export function isProfileComplete(profile) {
  return Boolean(profile && profile.name && profile.city && profile.age);
}
