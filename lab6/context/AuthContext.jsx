// Контекст авторизації: поточний користувач Firebase, його профіль із Firestore
// та всі дії з обліковим записом. Компоненти отримують їх через useAuth().
import {
  createUserWithEmailAndPassword,
  deleteUser,
  EmailAuthProvider,
  onAuthStateChanged,
  reauthenticateWithCredential,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signOut,
} from 'firebase/auth';
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { auth } from '../firebase/auth';
import { deleteProfile, ensureProfile, getProfile, updateProfile } from '../services/userService';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [initializing, setInitializing] = useState(true);
  const [profile, setProfile] = useState(null);
  const [profileStatus, setProfileStatus] = useState('idle'); // idle | loading | ready | error
  const [profileError, setProfileError] = useState(null);
  const [notice, setNotice] = useState(null); // повідомлення для екрана входу
  const requestRef = useRef(0);

  const loadProfile = useCallback(async (currentUser) => {
    const requestId = ++requestRef.current;
    setProfileStatus('loading');
    setProfileError(null);
    try {
      const data = await ensureProfile(currentUser);
      if (requestId !== requestRef.current) return;
      setProfile(data);
      setProfileStatus('ready');
    } catch (e) {
      if (requestId !== requestRef.current) return;
      setProfileError(e);
      setProfileStatus('error');
    }
  }, []);

  // Підписка на зміну стану авторизації (вхід, вихід, відновлення сесії з AsyncStorage)
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (firebaseUser) => {
      setUser(firebaseUser);
      setInitializing(false);
      if (firebaseUser) {
        loadProfile(firebaseUser);
      } else {
        requestRef.current++;
        setProfile(null);
        setProfileStatus('idle');
        setProfileError(null);
      }
    });
    return unsubscribe;
  }, [loadProfile]);

  const register = useCallback(async (email, password) => {
    setNotice(null);
    await createUserWithEmailAndPassword(auth, email.trim(), password);
    // документ users/{uid} створює loadProfile після onAuthStateChanged
  }, []);

  const login = useCallback(async (email, password) => {
    setNotice(null);
    await signInWithEmailAndPassword(auth, email.trim(), password);
  }, []);

  const logout = useCallback(async () => {
    await signOut(auth);
    setNotice({ type: 'info', text: 'Ви вийшли з облікового запису' });
  }, []);

  const resetPassword = useCallback(async (email) => {
    await sendPasswordResetEmail(auth, email.trim());
  }, []);

  const saveProfile = useCallback(async (values) => {
    const current = auth.currentUser;
    await updateProfile(current?.uid, values);
    const fresh = await getProfile(current.uid);
    setProfile(fresh);
    return fresh;
  }, []);

  // Видалення акаунта: повторна автентифікація → видалення документа users/{uid}
  // → видалення облікового запису Firebase Authentication
  const deleteAccount = useCallback(async (password) => {
    const current = auth.currentUser;
    if (!current) return;
    const credential = EmailAuthProvider.credential(current.email, password);
    await reauthenticateWithCredential(current, credential);
    await deleteProfile(current.uid);
    await deleteUser(current);
    setNotice({ type: 'success', text: 'Обліковий запис і дані профілю видалено' });
  }, []);

  const value = useMemo(
    () => ({
      user,
      initializing,
      profile,
      profileStatus,
      profileError,
      notice,
      clearNotice: () => setNotice(null),
      reloadProfile: () => user && loadProfile(user),
      register,
      login,
      logout,
      resetPassword,
      saveProfile,
      deleteAccount,
    }),
    [user, initializing, profile, profileStatus, profileError, notice, loadProfile, register, login, logout, resetPassword, saveProfile, deleteAccount],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
