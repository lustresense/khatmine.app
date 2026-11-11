import type {
  AuthUser,
  CartMap,
  CheckedMap,
  CustomSlot,
  DemoOrder,
  KhatamPlanResult,
  ProductItem,
  ProfileId,
  TargetMode,
} from '../types';

const API_BASE = import.meta.env?.VITE_API_BASE_URL || '/api';

export interface SaveProfilePayload {
  displayName?: string;
  kitabName: string;
  totalPages: number;
  currentPage: number;
  targetMode: TargetMode;
  targetDays?: number | null;
  startDate?: string | null;
  endDate?: string | null;
  profileType: ProfileId;
  customSlots: CustomSlot[];
  planResult?: KhatamPlanResult | null;
}

export interface SyncProgressPayload {
  currentPage: number;
  checklist: CheckedMap;
  streakDays?: number;
  lastReadDate?: string;
  cart?: CartMap;
}

async function requestJson<T>(path: string, options: RequestInit = {}): Promise<T> {
  const res = await fetch(`${API_BASE}${path}`, {
    credentials: 'same-origin',
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(options.headers || {}),
    },
  });

  const text = await res.text();
  const parsed = text ? JSON.parse(text) : {};
  const status = Number(parsed.status || res.status);

  if (!res.ok || status >= 400) {
    const err = new Error(parsed.error || `API request failed (${status})`);
    (err as Error & { status?: number }).status = status;
    throw err;
  }

  return (parsed.data ?? parsed) as T;
}

function buildAuthHeaders(user: AuthUser, token: string): Record<string, string> {
  if (user.uid.startsWith('demo:') || !token.trim() || token === 'mock-token') throw new Error('Real authentication required; demo is local only');
  return {
    Authorization: `Bearer ${token}`,
    'x-user-email': user.email,
    'x-user-uid': user.uid,
  };
}

export const apiClient = {
  async fetchCatalog(): Promise<ProductItem[]> {
    const data = await requestJson<{ items?: ProductItem[] }>('/catalog', {
      method: 'GET',
    });
    return Array.isArray(data.items) ? data.items : [];
  },

  async createDemoOrder(
    orderNo: string,
    total: number,
    items: Array<{ id: string; qty: number }>,
    email?: string
  ): Promise<DemoOrder> {
    throw new Error('Checkout unavailable in demo');
  },

  async loadProfile(user: AuthUser, token: string): Promise<SaveProfilePayload | null> {
    try {
      const data = await requestJson<{ exists: boolean; profile: SaveProfilePayload | null }>(
        '/profile',
        {
          method: 'GET',
          headers: buildAuthHeaders(user, token),
        }
      );
      return data.profile || null;
    } catch (err) {
      if ((err as { status?: number }).status === 404) return null;
      throw err;
    }
  },

  async saveProfile(
    user: AuthUser,
    token: string,
    profileData: SaveProfilePayload
  ): Promise<SaveProfilePayload> {
    const data = await requestJson<{ profile: SaveProfilePayload }>('/profile', {
      method: 'PUT',
      headers: buildAuthHeaders(user, token),
      body: JSON.stringify({
        email: user.email,
        uid: user.uid,
        profileData,
      }),
    });
    return data.profile;
  },

  async deleteProfile(user: AuthUser, token: string): Promise<void> {
    await requestJson('/profile', {
      method: 'DELETE',
      headers: buildAuthHeaders(user, token),
    });
  },

  async loadProgress(user: AuthUser, token: string): Promise<SyncProgressPayload | null> {
    try {
      const data = await requestJson<{ exists: boolean; progress: SyncProgressPayload | null }>(
        '/progress',
        {
          method: 'GET',
          headers: buildAuthHeaders(user, token),
        }
      );
      return data.progress || null;
    } catch (err) {
      if ((err as { status?: number }).status === 404) return null;
      throw err;
    }
  },

  async syncProgress(
    user: AuthUser,
    token: string,
    progressData: SyncProgressPayload
  ): Promise<SyncProgressPayload> {
    return requestJson<SyncProgressPayload>('/progress', {
      method: 'PUT',
      headers: buildAuthHeaders(user, token),
      body: JSON.stringify({
        email: user.email,
        uid: user.uid,
        progressData,
      }),
    });
  },
};
