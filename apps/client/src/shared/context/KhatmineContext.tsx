import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { buildKhatamSchedule } from '../domain/khatam';
import { parsePersistedState } from '../utils/storage';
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
  readerPage: 1,
  bookmarkedPages: [],
  demoCity: 'Jakarta',
  demoHeading: 295,
};

function loadInitialState(): KhatmineState {
  try {
    const raw = localStorage.getItem(STATE_KEY) || localStorage.getItem(LEGACY_STATE_KEY);
    if (raw) {
      const parsed = parsePersistedState(raw);
      return { ...DEFAULT_KHATMINE_STATE, ...parsed };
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
    if (raw === 'light' || raw === 'dark' || raw === 'auto') return raw;
  } catch {
    // ignore
  }
  return 'auto';
}

function computeAutoTheme(): 'light' | 'dark' {
  if (typeof window === 'undefined') return 'light';
  const now = new Date();
  const hours = now.getHours();
  const minutes = now.getMinutes();
  const currentMinutes = hours * 60 + minutes;
  const dhuhaMinutes = 9 * 60 + 30;
  const maghribMinutes = 18 * 60 + 15;
  if (currentMinutes >= dhuhaMinutes && currentMinutes < maghribMinutes) return 'light';
  return 'dark';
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
  const [theme, setThemeState] = useState<ThemeMode>('');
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
  const autoThemeIntervalRef = useRef<number | null>(null);
  const appliedThemeRef = useRef<'light' | 'dark'>(computeAutoTheme());

  const effectiveTheme = useMemo(() => {
    if (theme === 'auto') return appliedThemeRef.current;
    return theme;
  }, [theme]);

  useEffect(() => {
    const persistedTheme = loadInitialTheme();
    setThemeState(persistedTheme);
    if (persistedTheme === 'auto') {
      const computed = computeAutoTheme();
      appliedThemeRef.current = computed;
      document.documentElement.setAttribute('data-theme', computed);
    } else {
      document.documentElement.setAttribute('data-theme', persistedTheme);
    }
    setThemeReady(true);
  }, []);

  useEffect(() => {
    if (!themeReady) return;
    if (theme === 'auto') {
      const updateAutoTheme = () => {
        const computed = computeAutoTheme();
        if (computed !== appliedThemeRef.current) {
          appliedThemeRef.current = computed;
          document.documentElement.setAttribute('data-theme', computed);
        }
      };
      updateAutoTheme();
      if (autoThemeIntervalRef.current) window.clearInterval(autoThemeIntervalRef.current);
      autoThemeIntervalRef.current = window.setInterval(updateAutoTheme, 60000);
      return () => {
        if (autoThemeIntervalRef.current) window.clearInterval(autoThemeIntervalRef.current);
      };
    } else {
      document.documentElement.setAttribute('data-theme', theme);
      if (autoThemeIntervalRef.current) {
        window.clearInterval(autoThemeIntervalRef.current);
        autoThemeIntervalRef.current = null;
      }
    }
    try {
      localStorage.setItem(THEME_KEY, theme);
    } catch {
      // ignore
    }
  }, [theme, themeReady]);

  useEffect(() => {
    document.documentElement.lang = lang;
    try {
      localStorage.setItem(LANG_KEY, lang);
    } catch {
      // ignore
    }
  }, [lang]);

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
    setThemeState((prev) => {
      if (prev === 'light') return 'dark';
      if (prev === 'dark') return 'auto';
      return 'light';
    });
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
    const built = buildKhatamSchedule(state);
    const next: KhatmineState = {
      ...state,
      result: built,
      checked: {},
      showSched: true,
    };
    setState(next);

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
  }, [state, user, getAuthToken, saveProfileSync]);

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
        const next = {
          ...prev,
          checked: { ...prev.checked, [sessionKey]: !prev.checked[sessionKey] },
        };
        syncProgressSync(user, getAuthToken, {
          currentPage: Number(next.current) || 0,
          checklist: next.checked,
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