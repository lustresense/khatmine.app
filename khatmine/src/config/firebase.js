/**
 * Firebase configuration — initializes Firebase Auth
 * 
 * IMPORTANT: Replace the placeholder values in .env.local with your actual
 * Firebase project configuration. Get these from:
 * Firebase Console → Project Settings → General → Your apps → Web app
 * 
 * Steps to set up:
 * 1. Create a Firebase project at https://console.firebase.google.com
 * 2. Enable Google Sign-In in Authentication → Sign-in method
 * 3. Copy your config values to .env.local
 * 4. Set FIREBASE_PROJECT_ID in Google Apps Script Properties (must match VITE_FIREBASE_PROJECT_ID)
 */

import { initializeApp } from "firebase/app";
import { getAuth, GoogleAuthProvider } from "firebase/auth";

// ─── Firebase Config ─────────────────────────────────────────────
const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID
};

// Validate config
if (!firebaseConfig.apiKey || !firebaseConfig.projectId) {
  console.warn(
    "Firebase config is incomplete. Please copy .env.example to .env.local " +
    "and fill in your Firebase project credentials."
  );
}

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Initialize Auth
export const auth = getAuth(app);

// Google Auth Provider
export const googleProvider = new GoogleAuthProvider();
// Request basic profile info
googleProvider.addScope("profile");
googleProvider.addScope("email");
// Force account selection every time (user can switch accounts)
googleProvider.setCustomParameters({
  prompt: "select_account"
});

export default app;
