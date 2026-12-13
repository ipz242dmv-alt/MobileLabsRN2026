# MobileLabsRN2026

Лабораторні роботи з дисципліни **«Розробка мобільних додатків»** (React Native + Expo).

**Виконала:** Дзядзін М. В., група ІПЗ-24-2
**Викладач:** Нерода С. І.

| № | Тема | Папка |
|---|---|---|
| 1 | Використання Expo для створення найпростішого додатку React Native. Знайомство з основними компонентами | [lab1](lab1/) |
| 2 | Віртуалізація списків та побудова навігації | [lab2](lab2/) |
| 3 | Expo Router: кастомізація навігаційних компонентів, нативні модальні вікна та віртуалізація списків | [lab3](lab3/) |
| 4 | Опрацювання жестів користувача та реалізація інтерактивної взаємодії у React Native | [lab4](lab4/) |
| 5 | Робота з файловою системою в React Native з використанням бібліотеки expo-file-system | [lab5](lab5/) |
| 6 | Хмарна інфраструктура мобільних застосунків: Firebase та Firestore | [lab6](lab6/) |
| 7 | Хмарна інфраструктура мобільних застосунків: Supabase та Postgres | [lab7](lab7/) |

Кожна лабораторна — окремий Expo-проєкт на Expo Router: lab1–lab5 на Expo SDK 57, lab6 і lab7 — на SDK 58 (для запуску потрібен Expo Go з підтримкою відповідної версії SDK). Запуск:

```bash
cd lab1   # або lab2 … lab7
npm install
npx expo start
```

Опис, скріншоти та висновки — у `README.md` кожної папки. Для lab6 потрібен файл `.env` з конфігурацією Firebase (див. `lab6/.env.example`), для lab7 — файл `.env.local` з URL і publishable key проєкту Supabase (див. `lab7/.env.example`).

## Структура репозиторію

| Папка | Вміст |
|---|---|
| [0. Завдання](<0. Завдання/>) | Методичні вказівки до лабораторних робіт №1–7 (PDF) |
| [1. Звіти](<1. Звіти/>) | Звіти з лабораторних робіт (DOCX і PDF) |
| [lab1](lab1/) | ЛР №1 — Expo, базові компоненти, Bottom Tabs |
| [lab2](lab2/) | ЛР №2 — авторизація, Drawer, FlatList, SectionList |
| [lab3](lab3/) | ЛР №3 — адмін-панель новин: Custom Drawer, modal / formSheet, VirtualizedList |
| [lab4](lab4/) | ЛР №4 — «Clicker»: жести Tap, LongPress, Pan, Fling, Pinch, завдання, налаштування |
| [lab5](lab5/) | ЛР №5 — «Файловий менеджер» на expo-file-system |
| [lab6](lab6/) | ЛР №6 — авторизація та профіль: Firebase Authentication, Cloud Firestore, Security Rules |
| [lab7](lab7/) | ЛР №7 — інтернет-магазин «TechBox»: Supabase Auth, Postgres, RLS, каталог з фільтрами, кошик, замовлення |
