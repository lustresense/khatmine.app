import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { buildKhatamSchedule, isSessionChecked } from '../domain/khatam';
import { ALL_CITIES, calculatePrayerTimes } from "@khatmine/domain";
import { parsePersistedState, getStateKey } from '../utils/storage';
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
  AuthMode,
} from '../types';
import { useAuth } from './AuthContext';

const LANG_KEY = 'khatmine-lang';
const THEME_KEY = 'khatmine-theme';

export const DEFAULT_INITIAL_SCHEDULE = buildKhatamSchedule({
  total: '604',
  current: '0',
  mode: 'days',
  days: '30',
  start: null,
  end: null,
  profile: 'santri',
  custom: [],
});

export const DEFAULT_KHATMINE_STATE: KhatmineState = {
  name: 'Udin',
  kitab: "Al-Qur'an",
  total: '604',
  current: '0',
  mode: 'days',
  days: '30',
  start: null,
  end: null,
  rs: 'start',
  profile: 'santri',
  custom: [],
  result: DEFAULT_INITIAL_SCHEDULE,
  checked: { '0-0': true },
  showSched: true,
  cart: {},
  readerPage: 1,
  bookmarkedPages: [1, 12],
  demoCity: 'Jakarta',
  demoHeading: 295,
};

function loadStateForMode(authMode: AuthMode, uid?: string): KhatmineState {
  try {
    const key = getStateKey(authMode, uid);
    const raw = localStorage.getItem(key);
    if (raw) {
      const parsed = parsePersistedState(raw);
      if (parsed) {
        const nextState = { ...DEFAULT_KHATMINE_STATE, ...parsed };
        if (!nextState.result) {
          nextState.result = DEFAULT_INITIAL_SCHEDULE;
        }
        return nextState;
      }
    }
    // Fallback: only guest checks legacy keys
    if (authMode === 'guest') {
      const legacy = localStorage.getItem('khatmine_state');
      if (legacy) {
        const parsed = parsePersistedState(legacy);
        if (parsed) {
          const nextState = { ...DEFAULT_KHATMINE_STATE, ...parsed };
          if (!nextState.result) {
            nextState.result = DEFAULT_INITIAL_SCHEDULE;
          }
          return nextState;
        }
      }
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

export function computeAutoTheme(cityName = 'Jakarta'): 'light' | 'dark' {
  const now = new Date();
  const city = ALL_CITIES.find(c=>c.name===cityName) || ALL_CITIES[0];
  const prayer = calculatePrayerTimes(city, now);
  return now.getTime() >= Date.parse(prayer.rawDates.dhuha) && now.getTime() < Date.parse(prayer.rawDates.maghrib) ? 'light' : 'dark';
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
  createPlan: (customState?: KhatmineState) => void;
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
  const { user, isDemo, getAuthToken, loading: authLoading } = useAuth();
  const { syncStatus, initialSync, saveProfileSync, syncProgressSync, syncAccount, processPendingQueue } = useSyncEngine();

  const authMode: AuthMode = useMemo(() => {
    if (isDemo) return 'demo';
    if (user) return 'real';
    return 'guest';
  }, [user, isDemo]);

  const [state, setState] = useState<KhatmineState>(() => ({ ...DEFAULT_KHATMINE_STATE }));
  const [lang, setLangState] = useState<Language>(loadInitialLang);
  const [theme, setThemeState] = useState<ThemeMode>(loadInitialTheme);
  const [themeReady, setThemeReady] = useState(false);
  const [catalog, setCatalog] = useState<ProductItem[]>([...PRODUCTS]);
  const [catalogStatus, setCatalogStatus] = useState<'loading' | 'remote' | 'fallback'>('loading');
  const [cartOpen, setCartOpen] = useState(false);
  const [demoOrder, setDemoOrder] = useState<DemoOrder | null>(null);
  const [checkoutPending, setCheckoutPending] = useState(false);
  const [checkoutError, setCheckoutError] = useState(false);
  const [manualSyncPending, setManualSyncPending] = useState(false);
  const [loadedOwner, setLoadedOwner] = useState<string | null>(null);
  const owner = authMode === "real" ? "real:" + user?.uid : authMode;
  const stateReady = !authLoading && loadedOwner === owner;
  const checkoutLockRef = useRef(false);
  const manualSyncLockRef = useRef(false);
  const skipPersistRef = useRef(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const toastTimerRef = useRef<number | null>(null);
  const syncedUidRef = useRef<string | null>(null);
  const autoThemeIntervalRef = useRef<number | null>(null);
  const appliedThemeRef = useRef<'light' | 'dark'>(computeAutoTheme());
  const currentAuthModeRef = useRef<AuthMode>(authMode);
  const currentUidRef = useRef<string | undefined>(user?.uid);

  // Hydrate an account before mounting consumers or allowing persistence.
  useEffect(() => {
    if (authLoading || loadedOwner === owner) return;
    const previousOwner = loadedOwner;
    const stored = loadStateForMode(authMode, user?.uid);
    skipPersistRef.current = true;
    setState(prev => previousOwner === 'guest' && authMode === 'demo' ? {...prev} : stored);
    currentAuthModeRef.current = authMode;
    currentUidRef.current = user?.uid;
    setLoadedOwner(owner);
  }, [authLoading, authMode, user?.uid, owner, loadedOwner]);

  useLayoutEffect(() => {
    if (!stateReady) return;
    if (skipPersistRef.current) { skipPersistRef.current = false; }
    try { localStorage.setItem(getStateKey(authMode, user?.uid), JSON.stringify(state)); } catch {}
  }, [state, stateReady, authMode, user?.uid]);

  useEffect(() => {
    const persistedTheme = loadInitialTheme();
    setThemeState(persistedTheme);
    if (persistedTheme === 'auto') {
      const computed = computeAutoTheme(state.demoCity);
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
        const computed = computeAutoTheme(state.demoCity);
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
  }, [theme, themeReady, state.demoCity]);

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
    if (!stateReady || !user || isDemo) {
      syncedUidRef.current = null;
      return;
    }
    const uid = user.uid;
    if (syncedUidRef.current === uid) return;
    syncedUidRef.current = uid;

    let cancelled = false;
    getAuthToken()
      .then((token) => initialSync(user, token, loadStateForMode("real",uid)))
      .then((merged) => {
        if (cancelled) return;
        if (syncedUidRef.current !== uid) return; // late guard: UID changed
        if (Object.keys(merged).length > 0) {
          setState((prev) => ({ ...prev, ...merged }));
        }
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [user, isDemo, getAuthToken, initialSync, stateReady]);

  useEffect(() => {
    if (!user || isDemo) return;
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
  }, [user, isDemo, getAuthToken, processPendingQueue]);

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

  const createPlan = useCallback((customState?: KhatmineState) => {
    const targetState = customState || state;
    const built = buildKhatamSchedule(targetState);
    const next: KhatmineState = {
      ...targetState,
      result: built,
      checked: {},
      showSched: true,
    };
    setState(next);

    if (authMode === 'real' && user && !isDemo) {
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
    }
  }, [state, authMode, user, isDemo, getAuthToken, saveProfileSync]);

  const resetPlan = useCallback(() => {
    setState((prev) => ({
      ...prev,
      result: null,
      checked: {},
    }));
    if (authMode === 'real' && user && !isDemo) {
      getAuthToken()
        .then((token) => apiClient.deleteProfile(user, token))
        .catch(() => {});
    }
  }, [authMode, user, isDemo, getAuthToken]);

  const toggleSession = useCallback(
    (sessionKey: string) => {
      setState((prev) => {
        const [dayIndex, sessionIndex] = sessionKey.split('-').map(Number);
        if (!Number.isSafeInteger(dayIndex) || !Number.isSafeInteger(sessionIndex) ||
            dayIndex < 0 || sessionIndex < 0 || sessionKey !== `${dayIndex}-${sessionIndex}`) return prev;
        const session = prev.result?.schedule[dayIndex]?.sessions[sessionIndex];
        if (!session) return prev;

        // Toggle the same effective value displayed by the schedule, including legacy progress.
        const checked = isSessionChecked(prev.checked, sessionKey, session.pages, `${dayIndex}_${session.name}`);
        const next = {
          ...prev,
          checked: { ...prev.checked, [sessionKey]: !checked },
        };
        if (authMode === 'real' && user && !isDemo) {
          syncProgressSync(user, getAuthToken, {
            currentPage: Number(next.current) || 0,
            checklist: next.checked,
            lastReadDate: new Date().toISOString().split('T')[0],
            cart: next.cart,
          });
        }
        return next;
      });
    },
    [authMode, user, isDemo, getAuthToken, syncProgressSync]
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
    if (!stateReady || !user || isDemo) {
      setCheckoutError(true);
      showToast(translate(lang, 'checkoutGuest'));
      return;
    }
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
  }, [cartCount, cartSubtotal, cartItems, user?.email, isDemo, user, lang, showToast]);

  const triggerManualSync = useCallback(async () => {
    if (!user || isDemo || manualSyncLockRef.current) return;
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
  }, [user, isDemo, getAuthToken, state, syncAccount]);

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

  return <KhatmineContext.Provider value={value}>{stateReady ? children : <div role="status" aria-label="Memuat">Memuat…</div>}</KhatmineContext.Provider>;
};

export function useKhatmine(): KhatmineContextValue {
  const ctx = useContext(KhatmineContext);
  if (!ctx) {
    throw new Error('useKhatmine must be used within a KhatmineProvider');
  }
  return ctx;
}