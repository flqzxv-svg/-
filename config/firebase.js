import { Platform } from 'react-native';
import { initializeApp, getApp, getApps } from 'firebase/app';
import {
  initializeAuth,
  getAuth,
  getReactNativePersistence,
} from 'firebase/auth';
import AsyncStorage from '@react-native-async-storage/async-storage';

// Firebase Web app configuration.
// The apiKey is a public Firebase client identifier, not a server secret.
const firebaseConfig = {
  apiKey: 'AIzaSyAeUDnIEJCSgH27VvmEDhFoXpd6TlNbvlA',
  authDomain: 'aartyk-b5a62.firebaseapp.com',
  projectId: 'aartyk-b5a62',
  storageBucket: 'aartyk-b5a62.firebasestorage.app',
  messagingSenderId: '582249816416',
  appId: '1:582249816416:web:8743c9393040494ed57e05',
  measurementId: 'G-NT8K3LS5D7',
};

const requiredConfigKeys = [
  'apiKey',
  'authDomain',
  'projectId',
  'appId',
];

const missingConfig = requiredConfigKeys.filter(
  key => !firebaseConfig[key] || String(firebaseConfig[key]).trim() === ''
);

if (missingConfig.length) {
  throw new Error(
    `Firebase config is incomplete. Missing: ${missingConfig.join(', ')}`
  );
}

const app = getApps().length > 0
  ? getApp()
  : initializeApp(firebaseConfig);

// Web uses Firebase's browser persistence. Native platforms use AsyncStorage
// so that the signed-in user remains signed in after restarting the app.
let auth;

if (Platform.OS === 'web') {
  auth = getAuth(app);
} else {
  try {
    auth = initializeAuth(app, {
      persistence: getReactNativePersistence(AsyncStorage),
    });
  } catch (error) {
    // Fast Refresh can evaluate this module more than once.
    if (error?.code === 'auth/already-initialized') {
      auth = getAuth(app);
    } else {
      throw error;
    }
  }
}

export { app, auth, firebaseConfig };
