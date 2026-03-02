// src/config/firebase.js
import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyC1QQKaPyCsq3t3G5sdpuUBK80aSuIqQ6U",
  authDomain: "i-find-utm.firebaseapp.com",
  projectId: "i-find-utm",
  storageBucket: "i-find-utm.firebasestorage.app",
  messagingSenderId: "1091343994930",
  appId: "1:1091343994930:web:80538dbdc9f62f990aec2b"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Export Authentication and Database services
export const auth = getAuth(app);
export const db = getFirestore(app);
export default app;