// Зрозумілі повідомлення для помилок Supabase Auth і PostgREST.
// Кожен запит у застосунку перевіряє error з результату { data, error }
// і показує текст із цієї функції.
type AnyError = { code?: string | number; message?: string; status?: number; name?: string } | null | undefined;

const AUTH: Record<string, string> = {
  invalid_credentials: 'Невірний email або пароль',
  user_already_exists: 'Користувач з таким email уже зареєстрований',
  email_exists: 'Користувач з таким email уже зареєстрований',
  weak_password: 'Пароль занадто простий: щонайменше 6 символів',
  same_password: 'Новий пароль має відрізнятися від поточного',
  email_address_invalid: 'Некоректна адреса email',
  validation_failed: 'Перевірте правильність email і пароля',
  email_not_confirmed: 'Email не підтверджено. Вимкніть Confirm email у Supabase',
  over_request_rate_limit: 'Забагато спроб. Зачекайте хвилину',
  over_email_send_rate_limit: 'Забагато листів. Зачекайте кілька хвилин',
  signup_disabled: 'Реєстрацію вимкнено в налаштуваннях Supabase',
  session_not_found: 'Сесію завершено. Увійдіть знову',
  refresh_token_not_found: 'Сесію завершено. Увійдіть знову',
};

const DB: Record<string, string> = {
  '42501': 'Доступ заборонено політикою безпеки (RLS)',
  PGRST116: 'Запис не знайдено',
  PGRST301: 'Сесію завершено. Увійдіть знову',
  '23514': 'Дані не пройшли перевірку бази даних',
  '22P02': 'Некоректний формат даних',
};

export function errorText(error: AnyError): string {
  if (!error) return '';
  const code = error.code == null ? '' : String(error.code);
  if (AUTH[code]) return AUTH[code];
  if (DB[code]) return DB[code];
  const message = error.message ?? '';
  if (/Invalid login credentials/i.test(message)) return AUTH.invalid_credentials;
  if (/Failed to fetch|Network request failed|NetworkError/i.test(message)) {
    return "Немає з'єднання з сервером. Перевірте інтернет";
  }
  // повідомлення тригерів бази (validate_order) вже українською
  if (code === 'P0001' && message) return message;
  return message || 'Невідома помилка';
}
