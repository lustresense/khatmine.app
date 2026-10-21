'use client';

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { buildKhatamSchedule } from '../../features/onboarding/scheduleBuilder';
import { PRODUCTS } from '../data/products';
import { getCatalogWithCache, useSyncEngine } from '../hooks/useSyncEngine';
import { translate } from '../i18n/translations';
import { apiClient } from '../services/apiClient';
import type {
  CartLineItem,
  DemoOrder,
  KhatmineState,
  Language,
  ProductItem,
  SyncStatus,
  ThemeMode,
} from '../types';
import { useAuth } from './AuthContext';

const STATE_KEY = 'khatmine-state';
const LEGACY_STATE_KEY = 'khatmine_state';
const LANG_KEY = 'khatmine-lang';
const THEME_KEY = 'khatmine-theme';

export const DEFAULT_KHATMINE_STATE: KhatmineState = {
  name: '',
  kitab: "Al-Qur'an",
  total: '604',
  current: '0',
  mode: 'days',
  days: '',
  start: null,
  end: null,
  rs: 'start',
  profile: 'santri',
  custom: [],
  result: null,
  checked: {},
  showSched: true,
  cart: {},
};

function loadInitialState(): KhatmineState {
  try {
    const raw = localStorage.getItem(STATE_KEY) || localStorage.getItem(LEGACY_STATE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      return {
        ...DEFAULT_KHATMINE_STATE,
        ...parsed,
        cart:
          parsed.cart && typeof parsed.cart === 'object' && !Array.isArray(parsed.cart)
            ? parsed.cart
            : {},
        checked:
          parsed.checked && typeof parsed.checked === 'object' && !Array.isArray(parsed.checked)
            ? parsed.checked
            : {},
      };
    }
  } catch {
    // ignore storage errors
  }
  return { ...DEFAULT_KHATMINE_STATE };
}

function loadInitialLang(): Language {
  try {
    const raw = localStorage.getItem(LANG_KEY) || localStorage.getItem('khatmine_lang');
    return raw === 'en' ? 'en' : 'id';
  } catch {
    return 'id';
  }
}

function loadInitialTheme(): ThemeMode {
  try {
    const raw = localStorage.getItem(THEME_KEY) || localStorage.getItem('khatmine_theme');
    if (raw === 'light' || raw === 'dark') return raw;
  } catch {
    // ignore
  }
  if (typeof window !== 'undefined' && window.matchMedia?.('(prefers-color-scheme: dark)').matches) {
    return 'dark';
  }
  return 'light';
}

export interface KhatmineContextValue {
  state: KhatmineState;
  updateState: (patch: Partial<KhatmineState>) => void;
  lang: Language;
  setLang: (lang: Language) => void;
  theme: ThemeMode;
  setTheme: (theme: ThemeMode) => void;
  toggleTheme: () => void;
  t: (key: string, vars?: Record<string, string | number>) => string;
  catalog: ProductItem[];
  catalogStatus: 'loading' | 'remote' | 'fallback';
  cartCount: number;
  cartItems: CartLineItem[];
  cartSubtotal: number;
  cartOpen: boolean;
  setCartOpen: (open: boolean) => void;
  demoOrder: DemoOrder | null;
  setDemoOrder: (order: DemoOrder | null) => void;
  checkoutPending: boolean;
  checkoutError: boolean;
  toastMessage: string | null;
  showToast: (msg: string) => void;
  createPlan: () => void;
  resetPlan: () => void;
  toggleSession: (sessionKey: string) => void;
  addToCart: (productId: string) => void;
  adjustCartQty: (productId: string, delta: -1 | 1) => void;
  checkoutCart: () => Promise<void>;
  syncStatus: SyncStatus;
  triggerManualSync: () => Promise<void>;
  manualSyncPending: boolean;
}

const KhatmineContext = createContext<KhatmineContextValue | null>(null);

export const KhatmineProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user, getAuthToken } = useAuth();
  const { syncStatus, initialSync, saveProfileSync, syncProgressSync, syncAccount, processPendingQueue } = useSyncEngine();

  const [state, setState] = useState<KhatmineState>(loadInitialState);
  const [lang, setLangState] = useState<Language>(loadInitialLang);
  const [theme, setThemeState] = useState<ThemeMode>('light');
  const [themeReady, setThemeReady] = useState(false);
  const [catalog, setCatalog] = useState<ProductItem[]>([...PRODUCTS]);
  const [catalogStatus, setCatalogStatus] = useState<'loading' | 'remote' | 'fallback'>('loading');
  const [cartOpen, setCartOpen] = useState(false);
  const [demoOrder, setDemoOrder] = useState<DemoOrder | null>(null);
  const [checkoutPending, setCheckoutPending] = useState(false);
  const [checkoutError, setCheckoutError] = useState(false);
  const [manualSyncPending, setManualSyncPending] = useState(false);
  const checkoutLockRef = useRef(false);
  const manualSyncLockRef = useRef(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const toastTimerRef = useRef<number | null>(null);
  const syncedUidRef = useRef<string | null>(null);

  // Persist state to localStorage
  useEffect(() => {
    try {
      localStorage.setItem(STATE_KEY, JSON.stringify(state));
    } catch {
      // ignore
    }
  }, [state]);

  // Restore persisted preference after hydration; the first server/client render stays identical.
  useEffect(() => {
    const persistedTheme = loadInitialTheme();
    setThemeState(persistedTheme);
    document.documentElement.setAttribute('data-theme', persistedTheme);
    setThemeReady(true);
  }, []);

  // Persist and apply theme after restoration.
  useEffect(() => {
    if (!themeReady) return;
    document.documentElement.setAttribute('data-theme', theme);
    try {
      localStorage.setItem(THEME_KEY, theme);
    } catch {
      // ignore
    }
  }, [theme, themeReady]);

  // Persist & apply lang
  useEffect(() => {
    document.documentElement.lang = lang;
    try {
      localStorage.setItem(LANG_KEY, lang);
    } catch {
      // ignore
    }
  }, [lang]);

  // Load catalog with cache; report the bundled demo fallback if remote data is unavailable.
  useEffect(() => {
    let active = true;
    getCatalogWithCache().then(({ items, source }) => {
      if (!active) return;
      if (items.length > 0) setCatalog(items);
      setCatalogStatus(source === 'fallback' ? 'fallback' : 'remote');
    });
    return () => {
      active = false;
    };
  }, []);

  // Run initial cloud sync when user logs in
  useEffect(() => {
    if (!user) {
      syncedUidRef.current = null;
      return;
    }
    if (syncedUidRef.current === user.uid) return;
    syncedUidRef.current = user.uid;

    getAuthToken()
      .then((token) => initialSync(user, token, state))
      .then((merged) => {
        if (Object.keys(merged).length > 0) {
          setState((prev) => ({ ...prev, ...merged }));
        }
      })
      .catch(() => {});
  }, [user, getAuthToken, initialSync, state]);

  useEffect(() => {
    if (!user) return;
    const retryQueue = () => {
      if (!navigator.onLine) return;
      getAuthToken()
        .then((token) => processPendingQueue(user, token))
        .catch(() => {});
    };
    window.addEventListener('online', retryQueue);
    return () => {
      window.removeEventListener('online', retryQueue);
    };
  }, [user, getAuthToken, processPendingQueue]);

  const setLang = useCallback((nextLang: Language) => {
    setLangState(nextLang);
  }, []);

  const setTheme = useCallback((nextTheme: ThemeMode) => {
    setThemeState(nextTheme);
  }, []);

  const toggleTheme = useCallback(() => {
    setThemeState((prev) => (prev === 'dark' ? 'light' : 'dark'));
  }, []);

  const t = useCallback(
    (key: string, vars?: Record<string, string | number>) => translate(lang, key, vars),
    [lang]
  );

  const showToast = useCallback((msg: string) => {
    setToastMessage(msg);
    if (toastTimerRef.current !== null) {
      window.clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = window.setTimeout(() => {
      setToastMessage(null);
    }, 1800);
  }, []);

  const updateState = useCallback((patch: Partial<KhatmineState>) => {
    setState((prev) => ({ ...prev, ...patch }));
  }, []);

  const createPlan = useCallback(() => {
    setState((prev) => {
      const built = buildKhatamSchedule(prev);
      const next: KhatmineState = {
        ...prev,
        result: built,
        checked: {},
        showSched: true,
      };

      saveProfileSync(user, getAuthToken, {
        displayName: next.name,
        kitabName: next.kitab,
        totalPages: Number(next.total) || 604,
        currentPage: Number(next.current) || 0,
        targetMode: next.mode,
        targetDays: Number(next.days) || built.days,
        startDate: next.start || built.start,
        endDate: next.end || built.end,
        profileType: next.profile,
        customSlots: next.custom,
        planResult: built,
      });

      return next;
    });
  }, [user, getAuthToken, saveProfileSync]);

  const resetPlan = useCallback(() => {
    setState((prev) => ({
      ...prev,
      result: null,
      checked: {},
    }));
    if (user) {
      getAuthToken()
        .then((token) => apiClient.deleteProfile(user, token))
        .catch(() => {});
    }
  }, [user, getAuthToken]);

  const toggleSession = useCallback(
    (sessionKey: string) => {
      setState((prev) => {
        const updatedChecked = {
          ...prev.checked,
          [sessionKey]: !prev.checked[sessionKey],
        };
        const next: KhatmineState = {
          ...prev,
          checked: updatedChecked,
        };

        syncProgressSync(user, getAuthToken, {
          currentPage: Number(next.current) || 0,
          checklist: updatedChecked,
          lastReadDate: new Date().toISOString().split('T')[0],
          cart: next.cart,
        });

        return next;
      });
    },
    [user, getAuthToken, syncProgressSync]
  );

  const addToCart = useCallback(
    (productId: string) => {
      setState((prev) => {
        const nextCart = {
          ...prev.cart,
          [productId]: (prev.cart[productId] || 0) + 1,
        };
        return { ...prev, cart: nextCart };
      });
      showToast(translate(lang, 'added'));
    },
    [lang, showToast]
  );

  const adjustCartQty = useCallback((productId: string, delta: -1 | 1) => {
    setState((prev) => {
      const nextQty = (prev.cart[productId] || 0) + delta;
      const nextCart = { ...prev.cart };
      if (nextQty <= 0) {
        delete nextCart[productId];
      } else {
        nextCart[productId] = nextQty;
      }
      return { ...prev, cart: nextCart };
    });
  }, []);

  const cartCount = useMemo(
    () => Object.values(state.cart).reduce((acc, q) => acc + (q || 0), 0),
    [state.cart]
  );

  const cartItems = useMemo<CartLineItem[]>(
    () =>
      catalog
        .filter((p) => (state.cart[p.id] || 0) > 0)
        .map((p) => ({ p, q: state.cart[p.id] })),
    [catalog, state.cart]
  );

  const cartSubtotal = useMemo(
    () => cartItems.reduce((acc, item) => acc + item.p.price * item.q, 0),
    [cartItems]
  );

  const checkoutCart = useCallback(async () => {
    if (cartCount <= 0 || checkoutLockRef.current) return;
    checkoutLockRef.current = true;
    setCheckoutPending(true);
    setCheckoutError(false);
    const orderNo = `KHT-${Math.floor(100000 + Math.random() * 900000)}`;
    const total = cartSubtotal;
    const itemsPayload = cartItems.map((x) => ({ id: x.p.id, qty: x.q }));

    try {
      await apiClient.createDemoOrder(orderNo, total, itemsPayload, user?.email);
      setState((prev) => {
        const cart = { ...prev.cart };
        for (const item of itemsPayload) {
          const remaining = (cart[item.id] || 0) - item.qty;
          if (remaining > 0) cart[item.id] = remaining;
          else delete cart[item.id];
        }
        return { ...prev, cart };
      });
      setDemoOrder({ no: orderNo, total });
    } catch {
      setCheckoutError(true);
    } finally {
      checkoutLockRef.current = false;
      setCheckoutPending(false);
    }
  }, [cartCount, cartSubtotal, cartItems, user?.email]);

  const triggerManualSync = useCallback(async () => {
    if (!user || manualSyncLockRef.current) return;
    manualSyncLockRef.current = true;
    setManualSyncPending(true);
    try {
      await syncAccount(user, getAuthToken, {
        displayName: state.name,
        kitabName: state.kitab,
        totalPages: Number(state.total) || 604,
        currentPage: Number(state.current) || 0,
        targetMode: state.mode,
        targetDays: Number(state.days) || state.result?.days || null,
        startDate: state.start || state.result?.start || null,
        endDate: state.end || state.result?.end || null,
        profileType: state.profile,
        customSlots: state.custom,
        planResult: state.result,
      }, {
        currentPage: Number(state.current) || 0,
        checklist: state.checked,
        lastReadDate: new Date().toISOString().split('T')[0],
        cart: state.cart,
      });
    } finally {
      manualSyncLockRef.current = false;
      setManualSyncPending(false);
    }
  }, [user, getAuthToken, state, syncAccount]);

  const value = useMemo<KhatmineContextValue>(
    () => ({
      state,
      updateState,
      lang,
      setLang,
      theme,
      setTheme,
      toggleTheme,
      t,
      catalog,
      catalogStatus,
      cartCount,
      cartItems,
      cartSubtotal,
      cartOpen,
      setCartOpen,
      demoOrder,
      setDemoOrder,
      checkoutPending,
      checkoutError,
      toastMessage,
      showToast,
      createPlan,
      resetPlan,
      toggleSession,
      addToCart,
      adjustCartQty,
      checkoutCart,
      syncStatus,
      triggerManualSync,
      manualSyncPending,
    }),
    [
      state,
      updateState,
      lang,
      setLang,
      theme,
      setTheme,
      toggleTheme,
      t,
      catalog,
      catalogStatus,
      cartCount,
      cartItems,
      cartSubtotal,
      cartOpen,
      demoOrder,
      checkoutPending,
      checkoutError,
      toastMessage,
      showToast,
      createPlan,
      resetPlan,
      toggleSession,
      addToCart,
      adjustCartQty,
      checkoutCart,
      syncStatus,
      triggerManualSync,
      manualSyncPending,
    ]
  );

  return <KhatmineContext.Provider value={value}>{children}</KhatmineContext.Provider>;
};

export function useKhatmine(): KhatmineContextValue {
  const ctx = useContext(KhatmineContext);
  if (!ctx) {
    throw new Error('useKhatmine must be used within a KhatmineProvider');
  }
  return ctx;
}
