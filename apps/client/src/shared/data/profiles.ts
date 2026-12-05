import type { ProfileId, ReadingProfileDefinition } from '../types';

export const PROFILES: readonly ReadingProfileDefinition[] = [
  {
    id: 'santri',
    icon: 'grad',
    slots: [
      ['Subuh', 0.12],
      ['Dhuha', 0.1],
      ['Dhuhr', 0.08],
      ['Ashar', 0.1],
      ['Maghrib', 0.25],
      ['Isya', 0.35],
    ],
  },
  {
    id: 'pekerja',
    icon: 'brief',
    slots: [
      ['Subuh', 0.3],
      ['Dhuha', 0.12],
      ['Dhuhr', 0.1],
      ['Ashar', 0.08],
      ['Maghrib', 0.2],
      ['Isya', 0.2],
    ],
  },
  {
    id: 'night',
    icon: 'moon',
    slots: [
      ['Subuh', 0.08],
      ['Dhuhr', 0.07],
      ['Ashar', 0.05],
      ['Maghrib', 0.3],
      ['Isya', 0.3],
      ['Tahajjud', 0.2],
    ],
  },
  {
    id: 'merata',
    icon: 'scale',
    slots: [
      ['Subuh', 0.2],
      ['Dhuhr', 0.2],
      ['Ashar', 0.2],
      ['Maghrib', 0.2],
      ['Isya', 0.2],
    ],
  },
  {
    id: 'custom',
    icon: 'cog',
    slots: [
      ['Subuh', 0.2],
      ['Dhuhr', 0.2],
      ['Ashar', 0.2],
      ['Maghrib', 0.2],
      ['Isya', 0.2],
    ],
  },
];

export function getProfileById(id: ProfileId | string): ReadingProfileDefinition {
  return PROFILES.find((p) => p.id === id) || PROFILES[0];
}
