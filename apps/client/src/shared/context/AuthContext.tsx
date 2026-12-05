import React, { createContext, useCallback, useContext, useEffect, useState } from "react";
import { getApp, getApps, initializeApp } from "firebase/app";
import {
  GoogleAuthProvider,
  getAuth,
  onAuthStateChanged,
  signInWithPopup,
  signOut as firebaseSignOut,
  type Auth,
} from "firebase/auth";
import { AuthUser, DEMO_UID, DEMO_EMAIL, DEMO_DISPLAY_NAME } from "../types";

export interface AuthContextValue {
  user: AuthUser | null;
  loading: boolean;
  isGuest: boolean;
  isDemo: boolean;
  signIn: () => Promise<string>;
  signOut: () => Promise<void>;
  getAuthToken: () => Promise<string>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

const DEMO_USER: AuthUser = {
  uid: DEMO_UID,
  email: DEMO_EMAIL,
  displayName: DEMO_DISPLAY_NAME,
  photoURL: "",
};

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
};
const firebaseConfigured = Boolean(
  firebaseConfig.apiKey &&
  firebaseConfig.authDomain &&
  firebaseConfig.projectId &&
  firebaseConfig.appId
);

function getFirebaseAuth(): Auth {
  if (!firebaseConfigured) throw new Error("Firebase authentication is not configured");
  const app = getApps().length ? getApp() : initializeApp(firebaseConfig);
  return getAuth(app);
}

const DEMO_SESSION_KEY = "khatmine_demo_session";

function loadDemoSession(): boolean {
  try {
    const stored = localStorage.getItem(DEMO_SESSION_KEY);
    return stored === "true";
  } catch {
    return false;
  }
}

function saveDemoSession(value: boolean): void {
  try {
    localStorage.setItem(DEMO_SESSION_KEY, String(value));
  } catch {
    // ignore
  }
}

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [loading, setLoading] = useState(true);
  const [isDemo, setIsDemo] = useState(false);

  useEffect(() => {
    if (firebaseConfigured) {
      return onAuthStateChanged(getFirebaseAuth(), (firebaseUser) => {
        setUser(firebaseUser ? {
          uid: firebaseUser.uid,
          email: firebaseUser.email || "",
          displayName: firebaseUser.displayName || "",
          photoURL: firebaseUser.photoURL || undefined,
        } : null);
        setIsDemo(false);
        setLoading(false);
      }, () => {
        setUser(null);
        setIsDemo(false);
        setLoading(false);
      });
    }

    // Firebase not configured: no auto-login, check for persisted demo session
    const wasDemo = loadDemoSession();
    if (wasDemo) {
      setUser(DEMO_USER);
      setIsDemo(true);
    }
    setLoading(false);
  }, []);

  const signIn = useCallback(async (): Promise<string> => {
    if (!firebaseConfigured) {
      // Firebase unconfigured: select demo locally
      setUser(DEMO_USER);
      setIsDemo(true);
      saveDemoSession(true);
      return ""; // demo mode returns empty string, no token
    }
    const credential = await signInWithPopup(getFirebaseAuth(), new GoogleAuthProvider());
    setUser({
      uid: credential.user.uid,
      email: credential.user.email || "",
      displayName: credential.user.displayName || "",
      photoURL: credential.user.photoURL || undefined,
    });
    setIsDemo(false);
    saveDemoSession(false);
    return credential.user.getIdToken();
  }, []);

  const signOut = useCallback(async (): Promise<void> => {
    if (isDemo) {
      setUser(null);
      setIsDemo(false);
      saveDemoSession(false);
      return;
    }
    if (!firebaseConfigured) {
      setUser(null);
      setIsDemo(false);
      saveDemoSession(false);
      return;
    }
    await firebaseSignOut(getFirebaseAuth());
    setUser(null);
    setIsDemo(false);
  }, [isDemo]);

  const getAuthToken = useCallback(async (): Promise<string> => {
    if (isDemo) {
      throw new Error("DEMO_MODE: No auth token available for demo user");
    }
    const auth = getFirebaseAuth();
    if (!auth.currentUser) throw new Error("Sign in required");
    return auth.currentUser.getIdToken();
  }, [isDemo]);

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        isGuest: !user,
        isDemo,
        signIn,
        signOut,
        getAuthToken,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within an AuthProvider");
  return ctx;
}
