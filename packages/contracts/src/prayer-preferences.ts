export type PrayerName = 'fajr' | 'dhuhr' | 'asr' | 'maghrib' | 'isha';

export interface PrayerPreferences {
  readonly accountId: string;
  readonly enabled: boolean;
  readonly method: string;
  readonly madhab: 'shafi' | 'hanafi';
  readonly adjustments: Partial<Record<PrayerName, number>>;
  readonly notifications: Partial<Record<PrayerName, boolean>>;
  readonly updatedAt: number;
}

export function createPrayerPreferences(
  accountId: string,
  partial: Partial<Omit<PrayerPreferences, 'accountId'>> = {}
): PrayerPreferences {
  if (!accountId) throw new Error('accountId is required');
  return {
    accountId,
    enabled: partial.enabled ?? true,
    method: partial.method ?? 'default',
    madhab: partial.madhab ?? 'shafi',
    adjustments: partial.adjustments ?? {},
    notifications: partial.notifications ?? {},
    updatedAt: partial.updatedAt ?? Date.now(),
  };
}

export function encodePrayerPreferences(preferences: PrayerPreferences): string {
  return JSON.stringify(preferences);
}

export function decodePrayerPreferences(json: string): PrayerPreferences {
  const parsed = JSON.parse(json);
  if (!parsed.accountId || typeof parsed.enabled !== 'boolean' || typeof parsed.method !== 'string') {
    throw new Error('Invalid PrayerPreferences structure');
  }
  return parsed as PrayerPreferences;
}
