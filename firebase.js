// import { initializeApp, getApps } from "firebase/app";
// import { getAuth } from "firebase/auth";
// import { getFirestore } from "firebase/firestore";

// const firebaseConfig = {
//   apiKey: "AIzaSyA-LnPcu7naaUY002l_-bdq7mUpjibyl48",
//   authDomain: "disaster-app-367f0.firebaseapp.com",
//   projectId: "disaster-app-367f0",
//   storageBucket: "disaster-app-367f0.appspot.com",
//   messagingSenderId: "982716085570",
//   appId: "1:982716085570:web:91213416293e5864d0c4db"
// };

// const app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApps()[0];

// export const auth = getAuth(app);
// export const db = getFirestore(app);

// firebase.js
import { initializeApp, getApps } from 'firebase/app';
import { initializeAuth, getReactNativePersistence } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';
import AsyncStorage from '@react-native-async-storage/async-storage';

const firebaseConfig = {
  apiKey: 'AIzaSyA-LnPcu7naaUY002l_-bdq7mUpjibyl48',
  authDomain: 'disaster-app-367f0.firebaseapp.com',
  projectId: 'disaster-app-367f0',
  storageBucket: 'disaster-app-367f0.appspot.com',
  messagingSenderId: '982716085570',
  appId: '1:982716085570:web:91213416293e5864d0c4db',
};

const app =
  getApps().length === 0 ? initializeApp(firebaseConfig) : getApps()[0];

// Initialize auth with persistence; falls back to memory persistence if omitted.
export const auth = initializeAuth(app, {
  persistence: getReactNativePersistence(AsyncStorage),
});

export const db = getFirestore(app);
