# Лабораторна робота №7

**Тема:** Хмарна інфраструктура мобільних застосунків: Supabase та Postgres.

**Мета:** ознайомитися з хмарною платформою Supabase на основі Postgres, набути практичних навичок:
- підключення проєкту Supabase до мобільного застосунку;
- проєктування таблиць;
- захисту даних політиками Row Level Security;
- виконання запитів до даних.

**Виконала:** Дзядзін М. В., група ІПЗ-24-2
**Викладач:** Нерода С. І.

---

## Опис проєкту

**TechBox** — прототип інтернет-магазину електроніки. Покупець:
- реєструється;
- переглядає каталог товарів із фото, шукає й фільтрує товари;
- додає товари в кошик і оформлює замовлення;
- бачить історію своїх замовлень.

Усі дані зберігаються в Supabase (Postgres) у проєкті `rmd-lab-7`, ID `emaqtfhpehlzwdkehwai`, на безкоштовному плані.

| Вимога | Реалізація |
|---|---|
| Один клієнт Supabase | `lib/supabase.ts`: `createClient()` з `storage: localStorage`. Сховище дає `expo-sqlite/localStorage/install`, на пристрої сесія лежить у SQLite. `startAutoRefresh()` / `stopAutoRefresh()` викликаються за подіями `AppState` |
| Авторизація | `signUp()` з ім'ям в `options.data`, `signInWithPassword()` з повідомленням «Невірний email або пароль», `signOut()` |
| Сесія і захищені екрани | `AuthContext` слухає `onAuthStateChange()`. Екрани магазину лежать у `Stack.Protected guard={signedIn}`, екрани входу — у `guard={!signedIn}` |
| Каталог | Сітка `FlatList numColumns={2}`: фото, назва, ціна, позначка «Немає в наявності» |
| Пошук і фільтри | `ilike()` за назвою, `in()` для категорій, `gte()` / `lte()` для ціни, `eq('in_stock', true)`, `order()` за новизною та ціною |
| Підвантаження | По 10 товарів: `range(from, from + 9)` + `onEndReached` |
| Товар | Маршрут `product/[id]`: `single()`, вибір кількості, «Додати в кошик» |
| Кошик | `useState` у `CartContext`: повторне додавання збільшує кількість, є зміна кількості, видалення й підсумкова сума. Після виходу кошик очищається |
| Замовлення | Телефон і адреса обов'язкові. `insert()` у `orders` (склад кошика, сума, телефон, адреса), після успіху кошик очищається. Вкладка «Замовлення»: `select()` + `order('created_at', desc)` |
| Профіль | `single()` для власного профілю, `update()` імені й телефону, `updateUser({ password })` |
| Помилки | Кожен запит перевіряє `error` з `{ data, error }` і показує повідомлення українською (`lib/errors.ts`) |
| Безпечні зони | `SafeAreaProvider` + `useSafeAreaInsets` (`components/Screen.tsx`, висота панелі вкладок) |

## Технології

- Expo SDK 58, React Native 0.88, React 19.3, TypeScript, Expo Router: `Stack.Protected`, Tabs, модальний екран
- `@supabase/supabase-js` 2, `expo-sqlite` (`localStorage`), `expo-image`
- Supabase: Postgres, Auth (email + пароль), Data API (PostgREST), Row Level Security

## Структура

```
lab7/
├── app/
│   ├── _layout.tsx            # шрифти, AuthProvider, Stack.Protected (guard)
│   ├── sign-in.tsx            # вхід
│   ├── sign-up.tsx            # реєстрація з ім'ям
│   ├── (tabs)/
│   │   ├── _layout.tsx        # вкладки: Каталог, Кошик (лічильник), Замовлення, Профіль
│   │   ├── index.tsx          # каталог: пошук, фільтри, сортування, range()
│   │   ├── cart.tsx           # кошик
│   │   ├── orders.tsx         # історія замовлень
│   │   └── profile.tsx        # профіль, зміна пароля, вихід
│   ├── product/[id].tsx       # товар: single(), кількість, «Додати в кошик»
│   └── checkout.tsx           # оформлення: телефон, адреса, insert()
├── context/
│   ├── AuthContext.tsx        # onAuthStateChange()
│   └── CartContext.tsx        # кошик у useState
├── lib/
│   ├── supabase.ts            # єдиний клієнт Supabase
│   ├── catalog.ts             # категорії, сортування, PAGE_SIZE = 10
│   ├── errors.ts              # повідомлення про помилки
│   ├── format.ts              # ціни, дати, статуси замовлень
│   └── types.ts               # типи рядків таблиць
├── components/                # картка товару, кнопки, поля, Screen (safe area)
├── supabase/
│   ├── schema.sql             # таблиці, індекси, тригери
│   ├── policies.sql           # RLS і grant
│   └── seed.sql               # 25 товарів у 6 категоріях
└── .env.example               # шаблон .env.local
```

## База даних

### Таблиці (`supabase/schema.sql`)

| Таблиця | Стовпці |
|---|---|
| `profiles` | `id uuid` → `auth.users(id)`, `username`, `phone`, `updated_at`. Рядок створює тригер `on_auth_user_created` під час реєстрації (ім'я береться з `raw_user_meta_data.username`) |
| `products` | `id`, `title`, `description`, `price numeric(10,2)`, `category`, `image_url`, `in_stock`, `created_at` |
| `orders` | `id`, `user_id uuid default auth.uid()`, `items jsonb` (копія кошика), `total`, `phone`, `address`, `status` (`new`, `confirmed`, `shipped`, `done`, `cancelled`), `created_at` |

Додатково тригер `orders_validate` звіряє кожну позицію `items` з таблицею `products`:
- товар має існувати й бути в наявності;
- ціна в `items` має збігатися з поточною;
- кількість — від 1 до 99;
- `total` має дорівнювати сумі позицій.

Новий запис отримує статус `new`. Тому покупець не може підмінити ціну чи суму, навіть якщо надішле запит в обхід застосунку.

### Каталог (`supabase/seed.sql`)

25 товарів з фото у 6 категоріях. Позначка «Немає в наявності» стоїть на 3 товарах.

| Категорія | Товарів | У наявності |
|---|---|---|
| Смартфони | 5 | 4 |
| Ноутбуки | 5 | 4 |
| Планшети | 2 | 2 |
| Аудіо | 6 | 5 |
| Смарт-годинники | 4 | 4 |
| Аксесуари | 3 | 3 |

### Політики доступу (`supabase/policies.sql`)

RLS увімкнено для всіх трьох таблиць. Під час створення проєкту автоматичну видачу прав вимкнено, тому ролі `authenticated` вони видаються явно командою `grant`, і лише потрібні:

```sql
grant select                                        on public.products to authenticated;
grant select, update (username, phone)              on public.profiles to authenticated;
grant select, insert (items, total, phone, address) on public.orders   to authenticated;
```

| Таблиця | Політика | Команда | Умова |
|---|---|---|---|
| profiles | Users can view their own profile | SELECT | `using ((select auth.uid()) = id)` |
| profiles | Users can update their own profile | UPDATE | `using` і `with check ((select auth.uid()) = id)` |
| products | Products are visible to signed-in users | SELECT | `using (true)` |
| orders | Users can view their own orders | SELECT | `using ((select auth.uid()) = user_id)` |
| orders | Users can create their own orders | INSERT | `with check ((select auth.uid()) = user_id)` |

Роль `anon` (без входу) прав на таблиці магазину не має. Політик UPDATE/DELETE для `orders` і `products` немає, тому змінити статус замовлення чи каталог може лише адміністратор у Dashboard.

### Перевірка: чужі замовлення не повертаються запитом

Сценарій виконано клієнтом `supabase-js`, тим самим, що й у застосунку. Аліса й Боб зареєстровані, Аліса оформила замовлення №1, Боб — замовлення №2.

```ts
// Боб увійшов у свій акаунт
const all = await bob.from('orders').select('*');
// all.data → [{ id: 2, user_id: '<id Боба>', ... }]   — лише власне замовлення

const alien = await bob.from('orders').select('*').eq('id', 1);   // замовлення Аліси
// alien.data → []   alien.error → null                 — рядок відфільтровано політикою RLS

const forged = await bob.from('orders').insert({ user_id: '<id Аліси>', items, total, phone, address });
// forged.error.code → '42501'                          — створити замовлення від чужого імені не можна
```

Ту саму перевірку можна виконати в SQL Editor, імітуючи запит користувача:

```sql
begin;
set local role authenticated;
select set_config('request.jwt.claims', '{"sub":"<uuid Боба>","role":"authenticated"}', true);
select id, user_id from public.orders;   -- лише замовлення Боба
rollback;
```

Результат такої перевірки в SQL Editor реального проєкту: від імені власниці повертаються обидва її замовлення, від імені іншого користувача (випадковий `sub`) — 0 рядків, навіть за прямого відбору `id in (1, 2)`.

| Власниця замовлень | Інший користувач |
|---|---|
| ![RLS: власниця](screenshots/dash-rls-owner.png) | ![RLS: інший користувач](screenshots/dash-rls-other.png) |

## Налаштування Supabase

1. [Supabase Dashboard](https://supabase.com/dashboard) → **New project** (Free). У розділі **Data access**:
   - Enable Data API — ✔;
   - Grant API access to new tables automatically — ✘;
   - Enable RLS on new tables automatically — ✔.
2. **Authentication → Sign In / Providers → Confirm email** вимкнути: вхід виконується одразу після реєстрації.
3. **SQL Editor**: по черзі виконати `supabase/schema.sql`, `supabase/policies.sql`, `supabase/seed.sql` (кнопка **Run**).
4. **Project Settings → API Keys**: скопіювати Project URL і **publishable key**. Secret key у застосунку не використовується.

## Запуск

Створити файл `lab7/.env.local`. Він уже є в `.gitignore`, тож у репозиторій не потрапить:

```
EXPO_PUBLIC_SUPABASE_URL=https://<project-ref>.supabase.co
EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY=sb_publishable_...
```

```bash
cd lab7
npm install
npx expo start            # Expo Go (SDK 58) — QR-код
npx expo start --clear    # після зміни .env.local обов'язково з очищенням кешу
npx expo start --tunnel   # якщо телефон і ПК у різних мережах
```

## Скріншоти

### Supabase Dashboard

| Створення проєкту | API Keys (publishable key) |
|---|---|
| ![](screenshots/dash-new-project.png) | ![](screenshots/dash-api-keys.png) |

| SQL Editor: schema.sql | SQL Editor: seed.sql |
|---|---|
| ![](screenshots/dash-sql-schema.png) | ![](screenshots/dash-sql-seed.png) |

| Table Editor: products (25 записів) | Database → Policies |
|---|---|
| ![](screenshots/dash-table-products.png) | ![](screenshots/dash-policies.png) |

![Authentication → Users](screenshots/dash-users.png)

### Застосунок

| Невірні дані входу | Реєстрація | Каталог | Пошук |
|---|---|---|---|
| ![](screenshots/signin-error.png) | ![](screenshots/signup.png) | ![](screenshots/catalog.png) | ![](screenshots/search.png) |

| Фільтри | Товар | Немає в наявності | Кошик |
|---|---|---|---|
| ![](screenshots/filters.png) | ![](screenshots/product.png) | ![](screenshots/product-out.png) | ![](screenshots/cart.png) |

| Оформлення | Замовлення створено | Історія замовлень | Профіль |
|---|---|---|---|
| ![](screenshots/checkout.png) | ![](screenshots/order-created.png) | ![](screenshots/orders.png) | ![](screenshots/profile.png) |

| Інший покупець: чужих замовлень немає |
|---|
| <img src="screenshots/orders-other-user.png" width="220"> |

## Тестування

- **RLS і права (34 перевірки)** через `supabase-js` на Postgres з такими ж ролями, схемою `auth` та скриптами `schema.sql` / `policies.sql` / `seed.sql`. Перевірено:
  - доступ лише до власного профілю й замовлень;
  - гість не бачить каталог і замовлення;
  - покупець не може змінити каталог, статус чи чуже замовлення;
  - відхиляються підміна ціни, неправильна сума й замовлення відсутнього товару;
  - працюють `ilike` / `in` / `gte` / `lte` / `eq` / `order` / `range` / `single`.
- **Наскрізний сценарій у браузері (95 перевірок):**
  - реєстрація, невірний пароль;
  - каталог по 10 товарів зі сторінками 10 → 20 → 25, пошук і фільтри;
  - товар, кошик, оформлення, історія замовлень;
  - профіль, зміна пароля, вихід;
  - інший користувач не бачить чужих замовлень.
- **Android (Jest, `jest-expo/android`):**
  - сесія зберігається в `localStorage` і видаляється після виходу;
  - `startAutoRefresh` / `stopAutoRefresh` за `AppState`;
  - реєстрація, замовлення, вихід через нативний `Alert.alert`.
- **Збірка Android:** `npx expo export --platform android` — без помилок.

## Відповіді на контрольні запитання

**1. Чим відрізняються publishable key і secret key у Supabase? Чому безпеку даних забезпечують політики RLS, а не перевірки в коді застосунку?**

**Publishable key** (`sb_publishable_…`, раніше `anon`) — публічний ключ для клієнтських застосунків. Його вбудовують у мобільний застосунок чи сайт, тож будь-хто може його дістати. Запити з ним виконуються від ролі `anon`, а після входу — від ролі `authenticated` з JWT користувача. Тому доступ до даних повністю обмежують `grant` і політики RLS.

**Secret key** (`sb_secret_…`, раніше `service_role`) призначений лише для сервера: бекенду, Edge Functions, адміністративних скриптів. Він обходить RLS і має повний доступ до бази, тому в застосунок його не додають ніколи. У цьому проєкті він не використовується.

Безпеку забезпечує RLS, бо код застосунку виконується на пристрої користувача й не є довіреним. URL і publishable key можна дістати з бандла, а потім звертатися до Data API напряму (curl, Postman, власний скрипт), оминаючи кнопки й перевірки інтерфейсу. Політики RLS виконуються в самому Postgres для кожного запиту і кожного рядка. Тож навіть запит `select * from orders` без фільтра поверне лише рядки, де `user_id = auth.uid()`, а `insert` із чужим `user_id` буде відхилено.

**2. У чому відмінність між умовами using і with check у політиці RLS? Які з них потрібні для SELECT, INSERT, UPDATE і DELETE?**

- **`using`** перевіряє **наявні** рядки: які рядки користувач може бачити чи на які може вплинути. Рядки, що не пройшли умову, просто відфільтровуються, без помилки.
- **`with check`** перевіряє **нові значення** рядка, які записуються (після `insert` чи `update`). Якщо умова не виконується, запит завершується помилкою `new row violates row-level security policy`.

| Команда | `using` | `with check` |
|---|---|---|
| SELECT | ✔ — які рядки повертаються | — |
| INSERT | — | ✔ — чи можна вставити такий рядок |
| UPDATE | ✔ — які рядки можна змінювати | ✔ — яким може стати рядок після зміни |
| DELETE | ✔ — які рядки можна видаляти | — |

Для UPDATE потрібні обидві умови. `using ((select auth.uid()) = id)` дозволяє редагувати лише свій профіль, а `with check ((select auth.uid()) = id)` не дає «переписати» рядок на чужий id. Якщо для UPDATE задати лише `using`, Postgres застосує цю ж умову і як `with check`.

Обгортка `(select auth.uid())` змушує Postgres обчислити функцію один раз на запит, а не для кожного рядка. Це рекомендація Supabase щодо продуктивності.

**3. Чому склад замовлення зберігається копією в items jsonb, а не посиланнями на рядки products? Що змінилося б в історії замовлень після зміни ціни товару?**

Замовлення — це юридичний і фінансовий **знімок на момент покупки**: що саме, за якою ціною й у якій кількості купив покупець. Тому в `items` копіюються `product_id`, `title`, `price`, `quantity`, `image_url`, а `total` фіксує суму.

Якби замовлення містило лише посилання на рядки `products` (зв'язок `product_id`), то будь-яка зміна каталогу змінила б і минулі замовлення:
- після зміни ціни стара покупка показувала б нову ціну, і сума позицій перестала б збігатися з `total`, який покупець реально заплатив;
- після перейменування товару чи заміни фото історія показувала б інший товар;
- товар, видалений з каталогу, «зник» би із замовлення або заблокував би видалення через зовнішній ключ.

З копією в `jsonb` історія замовлень незмінна. Наприклад, якщо навушники подорожчають з 8 999 ₴ до 9 499 ₴, у старому замовленні залишаться 8 999 ₴ і та сама сума, а нова ціна діятиме лише для нових замовлень. Тригер `orders_validate` під час створення замовлення гарантує, що копія відповідає актуальному каталогу.

## Висновки

У ході лабораторної роботи створено проєкт Supabase на безкоштовному плані. Доступ до Data API налаштовано вручну: автоматичну видачу прав вимкнено, RLS для нових таблиць увімкнено.

Структуру бази даних (`profiles`, `products`, `orders`) описано SQL-скриптами. Профіль створюється тригером під час реєстрації, а склад замовлення перевіряється тригером на сервері. Каталог заповнено 25 товарами з фото.

Доступ до даних обмежено політиками Row Level Security та точковими `grant`:
- каталог доступний лише для читання;
- профіль і замовлення бачить і змінює тільки власник.

Перевіркою підтверджено, що чужі замовлення запитом не повертаються.

Мобільний застосунок на Expo SDK 58 використовує один клієнт Supabase зі збереженням сесії в `localStorage` (SQLite) та автооновленням токена за `AppState`. Захищена навігація зроблена через `Stack.Protected`. Застосунок реалізує запити до Postgres через Data API: пошук `ilike`, фільтри `in` / `gte` / `lte` / `eq`, сортування `order`, посторінкове завантаження `range`, вибірку одного запису `single`, а також `insert` і `update`. Кожен запит перевіряє `error` і показує зрозуміле повідомлення.
