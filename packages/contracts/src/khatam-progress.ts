import type { KhatamPlanResult } from './sync';

export interface KhatamProgress {
  readonly accountId: string;
  readonly kitab: string;
  readonly totalPages: number;
  readonly currentPage: number;
  readonly targetMode: 'days' | 'range';
  readonly targetDays: number;
  readonly startDate: string;
  readonly endDate: string;
  readonly profileType: 'santri' | 'pekerja' | 'night' | 'merata' | 'custom';
  readonly customSlots: Array<{ name: string; pages: number }>;
  readonly planResult: KhatamPlanResult | null;
  readonly checklist: Record<string, boolean>;
  readonly lastSyncedAt: number;
  readonly version: number;
}

export function createKhatamProgress(
  accountId: string,
  partial: Partial<KhatamProgress>
): KhatamProgress {
  if (!accountId) throw new Error('accountId is required');
  return {
    accountId,
    kitab: partial.kitab ?? 'Al-Quran',
    totalPages: partial.totalPages ?? 604,
    currentPage: partial.currentPage ?? 0,
    targetMode: partial.targetMode ?? 'days',
    targetDays: partial.targetDays ?? 30,
    startDate: partial.startDate ?? new Date().toISOString().split('T')[0],
    endDate: partial.endDate ?? '',
    profileType: partial.profileType ?? 'santri',
    customSlots: partial.customSlots ?? [],
    planResult: partial.planResult ?? null,
    checklist: partial.checklist ?? {},
    lastSyncedAt: partial.lastSyncedAt ?? 0,
    version: partial.version ?? 1,
  };
}

export function encodeKhatamProgress(progress: KhatamProgress): string {
  return JSON.stringify(progress);
}

export function decodeKhatamProgress(json: string): KhatamProgress {
  const parsed = JSON.parse(json);
  if (!parsed.accountId || typeof parsed.totalPages !== 'number') {
    throw new Error('Invalid KhatamProgress structure');
  }
  return parsed as KhatamProgress;
}
