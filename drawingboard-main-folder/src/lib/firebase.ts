


import { initializeApp } from 'firebase/app';
import { getAuth, browserLocalPersistence, setPersistence } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';


const firebaseConfig = {
  apiKey: "AIzaSyAliH8x893VjW3hTuZZD_eX9uMh9h9mSCM",
  authDomain: "lastseen-8800e.firebaseapp.com",
  projectId: "lastseen-8800e",
  storageBucket: "lastseen-8800e.firebasestorage.app",
  messagingSenderId: "955054201089",
  appId: "1:955054201089:web:798df37c21f4a56d4d2300",
  measurementId: "G-HFGR9X891M"
};


const app = initializeApp(firebaseConfig);


export const auth = getAuth(app);


setPersistence(auth, browserLocalPersistence).catch((error) => {
  console.error('Failed to set auth persistence:', error);
});

export const db = getFirestore(app);

export default app;
