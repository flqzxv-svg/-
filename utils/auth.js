
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  updateProfile,
  sendEmailVerification,
  sendPasswordResetEmail,
  onAuthStateChanged,
} from 'firebase/auth';

import { auth } from '../config/firebase';

// Регистрация
export async function registerUser(name, email, password) {
  const cleanEmail = email.trim().toLowerCase();

  const result = await createUserWithEmailAndPassword(
    auth,
    cleanEmail,
    password
  );

  await updateProfile(result.user, {
    displayName: name.trim(),
  });

  await sendEmailVerification(result.user);

  return result.user;
}

// Вход
export async function loginUser(email, password) {
  const result = await signInWithEmailAndPassword(
    auth,
    email.trim().toLowerCase(),
    password
  );

  return result.user;
}

// Выход
export async function logoutUser() {
  return signOut(auth);
}

// Восстановление пароля
export async function resetPassword(email) {
  return sendPasswordResetEmail(
    auth,
    email.trim().toLowerCase()
  );
}

// Наблюдение за состоянием авторизации
export function observeAuth(callback) {
  return onAuthStateChanged(auth, callback);
}
