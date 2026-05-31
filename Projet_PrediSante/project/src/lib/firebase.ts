// src/lib/firebase.ts
import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';

// ✅ Configuration Firebase (tu peux aussi la mettre dans un fichier .env)
const firebaseConfig = {
  apiKey: "AIzaSyBVXUdHhxlZnpz5nkMopv7mEUEX6BsIBPk",
  authDomain: "predisante-e80c5.firebaseapp.com",
  projectId: "predisante-e80c5",
  storageBucket: "predisante-e80c5.appspot.com",
  messagingSenderId: "244492580618",
  appId: "1:244492580618:web:d4097c0dfa9344b2422cf3"
};

// ✅ Initialisation de Firebase
const app = initializeApp(firebaseConfig);

// ✅ Export des services Firebase nécessaires
export const auth = getAuth(app);
export const db = getFirestore(app);
