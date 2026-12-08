# Лабораторна робота №6

**Тема:** Хмарна інфраструктура мобільних застосунків: Firebase та Firestore.

**Мета:** ознайомитися з концепцією «бекенд як сервіс» (BaaS) і можливостями екосистеми Firebase; набути практичних навичок розгортання й підключення проєкту Firebase до мобільного застосунку та роботи з базою даних Cloud Firestore.

**Виконала:** Дзядзін М. В., група ІПЗ-24-2
**Викладач:** Нерода С. І.

---

## Опис проєкту

Мобільний застосунок з авторизацією та профілем користувача на основі **Firebase Authentication** і **Cloud Firestore**.

Проєкт Firebase: `mobilelabsrn2026-lab6-7e30b`. У ньому увімкнено вхід за Email/Password, а база Cloud Firestore працює в регіоні `europe-central2` (Варшава).

| Вимога | Реалізація |
|---|---|
| Реєстрація | `createUserWithEmailAndPassword`. Перевіряються формат email, довжина пароля (від 6 символів) і збіг паролів |
| Вхід / вихід | `signInWithEmailAndPassword` / `signOut`. Помилки Firebase виводяться українською |
| Стан авторизації | `onAuthStateChanged` у `AuthContext`. Контекст зберігає користувача, його профіль і всі дії з акаунтом |
| Збереження сесії | `initializeAuth(app, { persistence: getReactNativePersistence(AsyncStorage) })`, тому після перезапуску вхід зберігається |
| Профіль | Ім'я, вік, місто в документі `users/{uid}` (ID документа дорівнює uid). Документ створюється через `setDoc`, читається через `getDoc`, оновлюється через `updateDoc` |
| Захист на клієнті | Кожен запит до Firestore іде через `ownDocRef(uid)`. Функція звіряє uid документа з `auth.currentUser.uid`, тож запит до чужого документа навіть не надсилається |
| Захист на сервері | Firestore Security Rules (`firestore.rules`): доступ лише до `users/{uid}` власника, перевірка набору полів, їхніх типів і діапазонів, а також `createdAt`/`updatedAt`. Решта колекцій закрита |
| Видалення акаунта | Кнопка «Видалити акаунт» → нативний `Alert.alert()` → екран із введенням пароля → `reauthenticateWithCredential` → `deleteDoc(users/{uid})` → `deleteUser` |
| Відновлення пароля | `sendPasswordResetEmail`. Лист надсилається українською (`auth.languageCode = 'uk'`) |
| Захищена навігація | Групи маршрутів `(auth)` і `(app)` з компонентом `<Redirect>` у їхніх `_layout.jsx` |
| Безпечні зони | `SafeAreaProvider` + `useSafeAreaInsets` у компоненті `Screen`: вміст не перекривається вирізом, статус-баром і системною панеллю навігації |

## Технології

- Expo SDK 58, React Native 0.88, React 19.3, Expo Router (групи маршрутів, `Redirect`, `modal`)
- `firebase` 13 (модульний JS SDK: `firebase/auth`, `firebase/firestore`)
- `@react-native-async-storage/async-storage`, `react-native-safe-area-context`
- `@expo/vector-icons`, `@expo-google-fonts/montserrat`

## Структура

```
lab6/
├── app/
│   ├── _layout.jsx              # шрифти, SafeAreaProvider, AuthProvider, кореневий Stack
│   ├── index.jsx                # стартовий Redirect: /profile або /login
│   ├── (auth)/                  # екрани для неавторизованих
│   │   ├── _layout.jsx          # якщо вхід виконано → <Redirect href="/profile" />
│   │   ├── login.jsx
│   │   ├── register.jsx
│   │   └── forgot-password.jsx
│   └── (app)/                   # захищені екрани
│       ├── _layout.jsx          # без входу → <Redirect href="/login" />
│       ├── profile.jsx          # профіль: перегляд і редагування, вихід, «Видалити акаунт»
│       └── delete-account.jsx   # модальне вікно: пароль → видалення
├── context/AuthContext.jsx      # onAuthStateChanged, профіль, register/login/logout/…
├── firebase/
│   ├── app.js                   # initializeApp, getFirestore, конфіг з .env
│   ├── auth.js                  # Android/iOS: initializeAuth + AsyncStorage
│   └── auth.web.js              # браузер: getAuth + browserLocalPersistence
├── services/userService.js      # CRUD документа users/{uid} з перевіркою uid
├── components/                  # Screen (safe area), поля форм, кнопки, банери
├── utils/                       # валідація, повідомлення про помилки, форматування
├── firestore.rules              # Security Rules
├── firebase.json                # правила та локальні емулятори
└── .env.example                 # шаблон конфігурації Firebase
```

## Налаштування Firebase

1. У [Firebase Console](https://console.firebase.google.com/) створити проєкт.
2. **Authentication → Sign-in method** → увімкнути **Email/Password**.
3. **Firestore Database → Create database** → Standard edition, регіон `europe-central2`, *production mode*.
4. **Firestore → Rules** → вставити вміст `firestore.rules` → **Publish**.
5. **Project settings → Your apps → Web** → зареєструвати застосунок і скопіювати `firebaseConfig`.
6. Скопіювати `.env.example` у `.env` і заповнити значення `EXPO_PUBLIC_FIREBASE_*`.

> Файл `.env` додано до `.gitignore`, тому в репозиторій він не потрапляє. Web-конфіг Firebase не є секретом, а дані захищають Security Rules. Проте API-ключ у відкритому репозиторії GitHub позначає як витік, тому його краще не публікувати.

## Запуск

```bash
cd lab6
npm install              # потрібен Expo Go з підтримкою SDK 58
npx expo start            # Expo Go (QR) / a — Android
npx expo start --clear    # з очищенням кешу (обов'язково після зміни .env)
npx expo start --tunnel   # якщо телефон і ПК у різних мережах
```

Без інтернету застосунок можна запустити на локальних емуляторах Firebase. Потрібна Java 21+.

```bash
npm run emulators                                   # Auth :9099, Firestore :8080 з firestore.rules
EXPO_PUBLIC_USE_EMULATORS=1 EXPO_PUBLIC_FIREBASE_PROJECT_ID=demo-lab6 npx expo start --web
```

## Скріншоти

Скріншоти застосунку зроблено з web-версії в розмірі телефона (412×915), підключеної до локальних емуляторів Firebase. На Android в Expo Go екрани ті самі, тільки підтвердження «Видалити акаунт?» показується нативним `Alert.alert()`, а не діалогом браузера.

| Вхід | Реєстрація (валідація) | Новий профіль | Профіль збережено |
|---|---|---|---|
| ![](screenshots/login.png) | ![](screenshots/register.png) | ![](screenshots/profile-empty.png) | ![](screenshots/profile-saved.png) |

| Документ Firestore і дії | Вихід | Неправильний пароль | Скидання пароля |
|---|---|---|---|
| ![](screenshots/profile-actions.png) | ![](screenshots/logout.png) | ![](screenshots/login-error.png) | ![](screenshots/forgot.png) |

| Видалення акаунта | Неправильний пароль | Акаунт видалено |
|---|---|---|
| ![](screenshots/delete.png) | ![](screenshots/delete-error.png) | ![](screenshots/deleted.png) |

**Firebase Console:** увімкнений спосіб входу Email/Password та опубліковані Security Rules.

![](screenshots/console-auth.png)

![](screenshots/console-rules.png)

## Відповіді на контрольні запитання

**1. Якими методами Firebase Authentication реєструють користувача, виконують вхід, вихід і скидання пароля? Як застосунок дізнається про зміну стану авторизації (onAuthStateChanged)?**

Усі методи імпортуються з `firebase/auth`. Першим аргументом кожен приймає екземпляр `Auth` (`initializeAuth` / `getAuth`):

| Дія | Метод |
|---|---|
| Реєстрація | `createUserWithEmailAndPassword(auth, email, password)` — створює користувача й одразу виконує вхід |
| Вхід | `signInWithEmailAndPassword(auth, email, password)` |
| Вихід | `signOut(auth)` |
| Скидання пароля | `sendPasswordResetEmail(auth, email)` — Firebase надсилає лист із посиланням на зміну пароля |
| Повторна автентифікація | `reauthenticateWithCredential(user, EmailAuthProvider.credential(email, password))` |
| Видалення акаунта | `deleteUser(user)`. Потребує нещодавнього входу, інакше повертає `auth/requires-recent-login` |

Методи повертають `Promise`. У разі помилки Promise відхиляється з кодом на кшталт `auth/invalid-credential` чи `auth/email-already-in-use`.

Про зміну стану застосунок дізнається через підписку `onAuthStateChanged(auth, callback)`. Callback викликається:

- одразу після запуску, коли сесію відновлено з AsyncStorage або її немає;
- після кожного входу, реєстрації, виходу й видалення акаунта.

Він отримує об'єкт `User` (з `uid` і `email`) або `null`. Функція повертає `unsubscribe`, який викликається під час демонтажу. У застосунку підписка живе в `AuthContext`: callback оновлює `user`, знімає прапорець `initializing` і завантажує профіль. Групові `_layout.jsx` реагують на ці зміни через `<Redirect>`.

**2. Як у Cloud Firestore організовано дані (колекції, документи, поля) і якими методами створюють, читають, оновлюють та видаляють документ (setDoc, getDoc, updateDoc, deleteDoc)?**

Cloud Firestore — документо-орієнтована NoSQL-база. Дані зберігаються як **колекції → документи → поля**:

- **колекція** — іменований набір документів (тут `users`);
- **документ** — запис з унікальним ID (тут ID дорівнює `uid` користувача), до 1 МБ. Документ може містити вкладені **підколекції**;
- **поля** — пари «ключ: значення» типів string, number, boolean, null, timestamp, map, array, geopoint, reference.

Шлях до документа має вигляд `users/{uid}`, а посилання на нього дає `doc(db, 'users', uid)`.

| Операція | Метод | У застосунку |
|---|---|---|
| Create | `setDoc(ref, data)` — створює або повністю перезаписує документ із заданим ID (`{ merge: true }` — злиття). `addDoc(collection, data)` — з автоматичним ID | порожній профіль `{ email, name: '', age: null, city: '', createdAt, updatedAt }` |
| Read | `getDoc(ref)` → `DocumentSnapshot` (`exists()`, `data()`). Для колекцій — `getDocs(query)`, для підписки — `onSnapshot` | завантаження профілю після входу |
| Update | `updateDoc(ref, { поле: значення })` — змінює лише вказані поля, документ має існувати | збереження імені, віку, міста |
| Delete | `deleteDoc(ref)` | видалення разом з акаунтом |

`serverTimestamp()` записує час сервера. Через нього задаються `createdAt`/`updatedAt`, і правила перевіряють, що вони дорівнюють `request.time`.

**3. Як написати правило Firestore Security Rules, щоб користувач міг читати й змінювати лише свій документ users/{uid}? Чому перевірки лише в клієнтському коді недостатньо?**

Мінімальне правило:

```
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /users/{userId} {
      allow read, write: if request.auth != null && request.auth.uid == userId;
    }
  }
}
```

`request.auth` містить дані токена користувача, який надсилає запит, а `userId` — ID запитуваного документа. Доступ є лише тоді, коли вони збігаються. Будь-що не дозволене явно — заборонене.

У `firestore.rules` цієї роботи правило розширене:

- операції розділено на `read`/`delete`, `create` і `update`;
- функція `isValidProfile` дозволяє лише поля `email`, `name`, `age`, `city`, `createdAt`, `updatedAt`;
- `email` має збігатися з `request.auth.token.email`;
- `name` і `city` — рядки до 60 символів, `age` — ціле число від 1 до 120 або `null`;
- `updatedAt` має дорівнювати `request.time`, а `createdAt` змінювати не можна;
- усі інші колекції закриті (`match /{document=**}`).

Перевірок лише на клієнті недостатньо. Клієнтський код виконується на пристрої користувача й повністю ним контролюється. Конфігурація Firebase (apiKey, projectId) вбудована в застосунок і не є секретом. Тому будь-хто може звернутися до Firestore напряму через REST API, змінений застосунок чи консоль браузера, оминувши перевірки в UI. Наприклад, він може прочитати чужий профіль або записати довільні поля (`role: 'admin'`). Security Rules виконуються на сервері Google для кожного запиту і обійти їх неможливо. Клієнтська перевірка (`ownDocRef`) лише покращує UX і не дає надсилати свідомо заборонені запити.

## Тестування

- **Security Rules:** 24 перевірок `@firebase/rules-unit-testing` на емуляторі Firestore. Серед них:
  - гість і чужий користувач не можуть читати, змінювати чи видаляти `users/alice`;
  - заборонено читати всю колекцію;
  - відхиляються зайве поле, підмінений email, некоректний вік, підробка `createdAt`, запис в інші колекції.
- **E2E (web + емулятори Auth і Firestore):** 48 перевірок повного сценарію: реєстрація, профіль, перезавантаження, вихід, неправильний пароль, скидання пароля, видалення з неправильним і правильним паролем, повторний вхід видаленого користувача.
- **Android (Jest, `jest-expo/android`):** нативна гілка коду (`initializeAuth` + `getReactNativePersistence(AsyncStorage)`), `Alert.alert`, порядок `reauthenticate → deleteDoc → deleteUser`, клієнтська перевірка uid, відновлення сесії.

## Висновки

У ході лабораторної роботи створено проєкт Firebase і підключено його до застосунку на Expo SDK 58. Реалізовано повний цикл роботи з обліковим записом через Firebase Authentication:

- реєстрація та вхід за email і паролем;
- вихід;
- скидання пароля листом;
- видалення акаунта з повторною автентифікацією та підтвердженням через `Alert.alert()`.

Персональні дані зберігаються в Cloud Firestore у документі `users/{uid}`. Для них використано всі CRUD-операції: `setDoc`, `getDoc`, `updateDoc`, `deleteDoc`.

Стан авторизації централізовано в `AuthContext` через `onAuthStateChanged`. Сесія зберігається між запусками завдяки `getReactNativePersistence(AsyncStorage)`. Захищену навігацію побудовано на групах маршрутів `(auth)`/`(app)` і компоненті `Redirect`.

Доступ до даних захищено на двох рівнях. На клієнті кожен запит проходить через функцію, що звіряє uid. На сервері діють Firestore Security Rules: доступ лише до власного документа і перевірка структури даних. Саме серверні правила є справжнім захистом, бо клієнтський код можна обійти.
