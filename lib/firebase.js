import { initializeApp, getApps } from "firebase/app";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyA95wpeKVfG8gnY9kzTx1ffNxeHLdMaF6M",
  authDomain: "restaurant-saas-208f2.firebaseapp.com",
  projectId: "restaurant-saas-208f2",
  storageBucket: "restaurant-saas-208f2.firebasestorage.app",
  messagingSenderId: "636836629446",
  appId: "1:636836629446:web:4b2d637f22d62d571800c7",
  measurementId: "G-B9YMWEWNXS"
};

const app = !getApps().length ? initializeApp(firebaseConfig) : getApps()[0];

export const db = getFirestore(app);