import { useCallback } from 'react';
import type { Language } from '../types';
import { translate } from './translations';

export function useTranslation(lang: Language) {
  const t = useCallback(
    (key: string, vars?: Record<string, string | number>) => translate(lang, key, vars),
    [lang]
  );

  return { t, lang };
}
