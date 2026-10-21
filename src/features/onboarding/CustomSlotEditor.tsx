'use client';

import React from 'react';
import type { CustomSlot } from '../../shared/types';
import { Icon } from '../../shared/components/ui/Icon';
import { IconButton } from '../../shared/components/ui/IconButton';

export interface CustomSlotEditorProps {
  slots: CustomSlot[];
  estimatedPagesPerDay: number;
  onAdjustSlot: (index: number, delta: -1 | 1) => void;
  t: (key: string, vars?: Record<string, string | number>) => string;
}

export const CustomSlotEditor: React.FC<CustomSlotEditorProps> = ({
  slots,
  estimatedPagesPerDay,
  onAdjustSlot,
  t,
}) => {
  const est = Math.round(estimatedPagesPerDay);
  const sum = slots.reduce((acc, s) => acc + s.pages, 0);
  const saldo = est - sum;

  return (
    <div className="cust">
      <div className="cust-h">
        <b>
          <Icon name="cog" size={14} />
          {t('customize')}
        </b>
        <span className={`saldo ${saldo === 0 ? 'ok' : ''}`}>
          {t('saldo')}: {saldo} {t('hal')}
        </span>
      </div>

      {slots.map((slot, idx) => (
        <div key={slot.name} className="crow">
          <span className="n">{slot.name}</span>
          <IconButton
            size="sm"
            aria-label={`${slot.name} ${slot.pages}: −1`}
            disabled={slot.pages <= 0}
            onClick={() => onAdjustSlot(idx, -1)}
          >
            <Icon name="minus" size={14} />
          </IconButton>
          <b>{slot.pages}</b>
          <IconButton
            size="sm"
            aria-label={`${slot.name} ${slot.pages}: +1`}
            disabled={saldo <= 0}
            onClick={() => onAdjustSlot(idx, 1)}
          >
            <Icon name="plus" size={14} />
          </IconButton>
        </div>
      ))}

      {saldo !== 0 && (
        <p className="hint">
          {saldo > 0 ? t('alloc', { n: saldo }) : t('reduce', { n: -saldo })}
        </p>
      )}
    </div>
  );
};
