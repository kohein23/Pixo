import { initializeApp } from 'firebase/app';
import { getFirestore } from 'firebase/firestore';

const firebaseConfig = {
  apiKey: "AIzaSyBkj0gju9wQP59TuAtdmvZ1DVaP8mC1OUk",
  authDomain: "pixoo-emu.firebaseapp.com",
  projectId: "pixoo-emu",
  storageBucket: "pixoo-emu.firebasestorage.app",
  messagingSenderId: "629667929014",
  appId: "1:629667929014:web:e52f8255a683843eb7ff17",
  measurementId: "G-LT9WVQ3672"
};

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app);
