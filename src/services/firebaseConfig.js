import { initializeApp } from 'firebase/app';
import { initializeAuth, getReactNativePersistence } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';
import ReactNativeAsyncStorage from '@react-native-async-storage/async-storage';

export const firebaseConfig = {
  apiKey: "AIzaSyDobEE1q878RevDI-EpUbNcYriOwXXBCeI",
  authDomain: "segundo-proyecto-bddm.firebaseapp.com",
  projectId: "segundo-proyecto-bddm",
  storageBucket: "segundo-proyecto-bddm.firebasestorage.app",
  messagingSenderId: "878468340378",
  appId: "1:878468340378:web:8e756828b6db0a7d419d23"
};

const app = initializeApp(firebaseConfig);

// Persistencia de autenticación con AsyncStorage.
export const auth = initializeAuth(app, {
  persistence: getReactNativePersistence(ReactNativeAsyncStorage)
});

export const db = getFirestore(app);

export default app;