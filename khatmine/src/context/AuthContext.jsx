import { createContext, useContext, useEffect, useState } from "react";
import {
  signInWithPopup,
  signOut,
  onAuthStateChanged,
  getIdToken
} from "firebase/auth";
import { auth, googleProvider } from "../config/firebase";

const AuthContext = createContext(null);
const MOCK_USER_KEY = "khatmine_mock_user";
const AUTH_MODE = import.meta.env.VITE_AUTH_MODE || "firebase";

const DEFAULT_MOCK_USER = {
  uid: "mock-user-1",
  email: "hehepremi4@gmail.com",
  displayName: "ateng",
  photoURL: ""
};

/**
 * AuthProvider — wraps the app and provides:
 *   - user: { email, displayName, photoURL, uid }
 *   - loading: boolean (while checking auth state)
 *   - signIn(): Promise<void>
 *   - signUserOut(): Promise<void>
 *   - getIdToken(): Promise<string> (for API calls)
 */
export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const isMockAuth = AUTH_MODE === "mock";

  useEffect(() => {
    if (isMockAuth) {
      try {
        const raw = localStorage.getItem(MOCK_USER_KEY);
        if (raw) {
          setUser(JSON.parse(raw));
        } else {
          setUser(null);
        }
      } catch {
        setUser(null);
      } finally {
        setLoading(false);
      }
      return;
    }

    // Listen for auth state changes
    const unsubscribe = onAuthStateChanged(auth, (firebaseUser) => {
      if (firebaseUser) {
        setUser({
          uid: firebaseUser.uid,
          email: firebaseUser.email,
          displayName: firebaseUser.displayName,
          photoURL: firebaseUser.photoURL
        });
      } else {
        setUser(null);
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, [isMockAuth]);

  /**
   * Sign in with Google popup.
   * Returns the ID token on success, or throws on error.
   */
  const signIn = async () => {
    if (isMockAuth) {
      setUser(DEFAULT_MOCK_USER);
      try {
        localStorage.setItem(MOCK_USER_KEY, JSON.stringify(DEFAULT_MOCK_USER));
      } catch {
        // ignore localStorage failure
      }
      return "mock-token";
    }

    try {
      const result = await signInWithPopup(auth, googleProvider);
      const token = await getIdToken(result.user);
      return token;
    } catch (error) {
      console.error("Sign in error:", error);
      throw error;
    }
  };

  /**
   * Sign out the current user.
   */
  const signUserOut = async () => {
    if (isMockAuth) {
      try {
        localStorage.removeItem(MOCK_USER_KEY);
      } catch {
        // ignore localStorage failure
      }
      setUser(null);
      return;
    }

    try {
      await signOut(auth);
    } catch (error) {
      console.error("Sign out error:", error);
      throw error;
    }
  };

  /**
   * Get the current user's ID token (for API calls).
   * Throws if not authenticated.
   */
  const getAuthToken = async () => {
    if (isMockAuth) {
      return "mock-token";
    }

    const currentUser = auth.currentUser;
    if (!currentUser) {
      throw new Error("Not authenticated");
    }
    return getIdToken(currentUser);
  };

  const value = {
    user,
    loading,
    signIn,
    signUserOut,
    getAuthToken,
    isAuthenticated: !!user,
    authMode: AUTH_MODE,
    isMockAuth
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

/**
 * Hook to access auth context.
 * Must be used within AuthProvider.
 */
export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within AuthProvider");
  }
  return context;
}

export default AuthContext;
