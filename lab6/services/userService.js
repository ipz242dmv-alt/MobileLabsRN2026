// Робота з профілем користувача в Cloud Firestore: колекція users,
// ID документа = uid користувача.
//
// Захист доступу на клієнті: кожна операція спершу перевіряє, що uid документа
// збігається з uid поточного авторизованого користувача (ownDocRef).
// Друга лінія захисту — Firestore Security Rules (файл firestore.rules).
import { deleteDoc, doc, getDoc, serverTimestamp, setDoc, updateDoc } from 'firebase/firestore';
import { db } from '../firebase/app';
import { auth } from '../firebase/auth';

export const USERS_COLLECTION = 'users';

export class AccessError extends Error {
  constructor(code, message) {
    super(message);
    this.code = code;
  }
}

// Повертає посилання на документ users/{uid} лише для власника
export function ownDocRef(uid) {
  const current = auth.currentUser;
  if (!current) {
    throw new AccessError('client/not-signed-in', 'Користувач не авторизований');
  }
  if (!uid || current.uid !== uid) {
    throw new AccessError('client/not-owner', 'Доступ дозволено лише до власного профілю');
  }
  return doc(db, USERS_COLLECTION, uid);
}

function toDate(value) {
  return value && typeof value.toDate === 'function' ? value.toDate() : null;
}

function fromSnapshot(snap) {
  const data = snap.data();
  return {
    email: data.email ?? '',
    name: data.name ?? '',
    age: typeof data.age === 'number' ? data.age : null,
    city: data.city ?? '',
    createdAt: toDate(data.createdAt),
    updatedAt: toDate(data.updatedAt),
  };
}

// READ — getDoc
export async function getProfile(uid) {
  const snap = await getDoc(ownDocRef(uid));
  return snap.exists() ? fromSnapshot(snap) : null;
}

// CREATE — setDoc (порожній профіль одразу після реєстрації / першого входу)
export async function createProfile(user) {
  await setDoc(ownDocRef(user.uid), {
    email: user.email,
    name: '',
    age: null,
    city: '',
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });
}

// Профіль існує? Якщо ні — створюємо (наприклад, користувача додали через консоль)
export async function ensureProfile(user) {
  const existing = await getProfile(user.uid);
  if (existing) return existing;
  await createProfile(user);
  return getProfile(user.uid);
}

// UPDATE — updateDoc
export async function updateProfile(uid, { name, age, city }) {
  await updateDoc(ownDocRef(uid), {
    name,
    age,
    city,
    updatedAt: serverTimestamp(),
  });
}

// DELETE — deleteDoc
export async function deleteProfile(uid) {
  await deleteDoc(ownDocRef(uid));
}
