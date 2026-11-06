import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { getApp, getApps, initializeApp } from 'firebase/app';
import {
  GoogleAuthProvider,
  getAuth,
  onAuthStateChanged,
  signInWithPopup,
  signOut as firebaseSignOut,
  type Auth,
} from 'firebase/auth';
import type { AuthUser } from '../types';

export interface AuthContextValue {
  user: AuthUser | null;
  loading: boolean;
  isGuest: boolean;
  signIn: () => Promise<string>;
  signOut: () => Promise<void>;
  getAuthToken: () => Promise<string>;
}

const AuthContext = createContext<AuthContextValue | null>(null);
const MOCK_USER: AuthUser = { uid: 'udin-dev-1', email: 'udin@gmail.com', displayName: 'Udin' };
const firebaseConfig = {
  apiKey: import.meta.env.PUBLIC_FIREBASE_API_KEY,
  authDomain: import.meta.env.PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.PUBLIC_FIREBASE_PROJECT_ID,
  storageBucket: import.meta.env.PUBLIC_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
  appId: import.meta.env.PUBLIC_FIREBASE_APP_ID,
};
const firebaseConfigured = Object.values(firebaseConfig).every(Boolean);
const mockEnabled = import.meta.env.PUBLIC_AUTH_MODE === 'mock';

function getFirebaseAuth(): Auth {
  if (!firebaseConfigured) throw new Error('Firebase authentication is not configured');
  const app = getApps().length ? getApp() : initializeApp(firebaseConfig);
  return getAuth(app);
}

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (mockEnabled) {
      setUser(MOCK_USER);
      setLoading(false);
      return;
    }
    if (!firebaseConfigured) {
      setLoading(false);
      return;
    }
    return onAuthStateChanged(getFirebaseAuth(), (firebaseUser) => {
      setUser(firebaseUser ? {
        uid: firebaseUser.uid,
        email: firebaseUser.email || '',
        displayName: firebaseUser.displayName || '',
      } : null);
      setLoading(false);
    }, () => {
      setUser(null);
      setLoading(false);
    });
  }, []);

  const signIn = useCallback(async (): Promise<string> => {
    if (mockEnabled) {
      setUser(MOCK_USER);
      return 'mock-token';
    }
    const credential = await signInWithPopup(getFirebaseAuth(), new GoogleAuthProvider());
    setUser({
      uid: credential.user.uid,
      email: credential.user.email || '',
      displayName: credential.user.displayName || '',
    });
    return credential.user.getIdToken();
  }, []);

  const signOut = useCallback(async (): Promise<void> => {
    if (mockEnabled || !firebaseConfigured) {
      setUser(null);
      return;
    }
    await firebaseSignOut(getFirebaseAuth());
    setUser(null);
  }, []);

  const getAuthToken = useCallback(async (): Promise<string> => {
    if (mockEnabled) return 'mock-token';
    const auth = getFirebaseAuth();
    if (!auth.currentUser) throw new Error('Sign in required');
    return auth.currentUser.getIdToken();
  }, []);

  return <AuthContext.Provider value={{ user, loading, isGuest: !user, signIn, signOut, getAuthToken }}>
    {children}
  </AuthContext.Provider>;
};

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within an AuthProvider');
  return ctx;
}
