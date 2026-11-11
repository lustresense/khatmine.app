export type AppearanceMode = 'auto' | 'light' | 'dark';
export type ResolvedTheme = 'light' | 'dark';
export type ThemeMode = 'auto' | 'light' | 'dark';
export type Language = 'id' | 'en';

export type ProfileId = 'santri' | 'pekerja' | 'night' | 'merata' | 'custom';
export type TargetMode = 'days' | 'range';
export type RangeSelectionStep = 'start' | 'end';
export type CalendarMode = 'hijri' | 'masehi';
export type ScheduleFilter = 'all' | 'todo';
export type ProductCategoryFilter = 'all' | 'mushaf' | 'tafsir' | 'acc';
export type ProductCategory = 'mushaf' | 'tafsir' | 'acc';
export type ProductArtType = 'book' | 'tajwid' | 'pocket' | 'set' | 'thick' | 'rehal' | 'bookmark';

export type IconName =
  | 'bell'
  | 'belloff'
  | 'edit'
  | 'more'
  | 'rotate'
  | 'gps'
  | 'settings'
  | 'book'
  | 'clock'
  | 'pin'
  | 'sun'
  | 'moon'
  | 'menu'
  | 'x'
  | 'arrow-right'
  | 'arrow-left'
  | 'arrow-down'
  | 'arrow-up-right'
  | 'chev-left'
  | 'chev-right'
  | 'chev-up'
  | 'chev-down'
  | 'check'
  | 'plus'
  | 'minus'
  | 'volume-2'
  | 'volume-x'
  | 'share-2'
  | 'reset'
  | 'home'
  | 'cal'
  | 'bag'
  | 'user'
  | 'cart'
  | 'coffee'
  | 'palette'
  | 'globe'
  | 'grad'
  | 'brief'
  | 'scale'
  | 'cog'
  | 'video'
  | 'insta'
  | 'flag'
  | 'search'
  | 'map-pin'
  | 'compass'
  | 'bookmark'
  | 'star'
  | 'star-filled'
  | 'sliders'
  | 'book-open'
  | 'kaaba';

export interface ReadingSlotRatio {
  name: string;
  p: number;
}

export interface CustomSlot {
  name: string;
  pages: number;
}

export interface ReadingProfileDefinition {
  id: ProfileId;
  icon: IconName;
  slots: Array<[string, number]>;
}

export interface HijriDate {
  year: number;
  month: number;
  day: number;
}

export interface GregorianDateParts {
  year: number;
  month: number;
  day: number;
}

export interface SessionAllocation {
  name: string;
  pages: number;
}

export interface ScheduleDay {
  date: string;
  h: HijriDate;
  ps: number;
  pe: number;
  dp: number;
  sessions: SessionAllocation[];
}

export interface KhatamPlanResult {
  rem: number;
  days: number;
  ppd: number;
  start: string;
  end: string;
  schedule: ScheduleDay[];
  profile: ProfileId;
  slots: ReadingSlotRatio[];
}

export type CheckedMap = Record<string, boolean>;
export type CartMap = Record<string, number>;

export interface ProgressStats {
  total: number;
  done: number;
  sTot: number;
  sDone: number;
  pct: number;
}

export interface ProductBadge {
  id: string;
  en: string;
}

export interface ProductDescription {
  id: string;
  en: string;
}

export interface ProductItem {
  id: string;
  cat: ProductCategory;
  type: ProductArtType;
  color?: string;
  price: number;
  badge?: ProductBadge;
  n: string;
  d: ProductDescription;
  affiliateUrl?: string;
}

export interface CartLineItem {
  p: ProductItem;
  q: number;
}

export interface DemoOrder {
  no: string;
  total: number;
}

export interface KhatmineState {
  name: string;
  kitab: string;
  total: string;
  current: string;
  mode: TargetMode;
  days: string;
  start: string | null;
  end: string | null;
  rs: RangeSelectionStep;
  profile: ProfileId;
  custom: CustomSlot[];
  result: KhatamPlanResult | null;
  checked: CheckedMap;
  showSched: boolean;
  cart: CartMap;
  readerPage: number;
  bookmarkedPages: number[];
  demoCity: string;
  demoHeading: number;
}

export interface AuthUser {
  uid: string;
  email: string;
  displayName: string;
  photoURL?: string;
}

export const DEMO_UID = 'demo:udin' as const;
export const DEMO_EMAIL = 'udin@example.invalid' as const;
export const DEMO_DISPLAY_NAME = 'Udin' as const;

export type AuthMode = 'guest' | 'demo' | 'real';
export type SyncStatus = 'idle' | 'syncing' | 'synced' | 'error';

export interface SyncQueueItem {
  action: 'saveProfile' | 'syncProgress';
  payload: Record<string, unknown>;
  timestamp: number;
}