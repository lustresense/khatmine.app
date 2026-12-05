import React from 'react';

export interface SegmentOption<T extends string> {
  value: T;
  label: string;
  langAttr?: string;
}

export interface SegmentedControlProps<T extends string> {
  options: ReadonlyArray<SegmentOption<T>>;
  value: T;
  onChange: (value: T) => void;
  fullWidth?: boolean;
  ariaLabel?: string;
  className?: string;
  style?: React.CSSProperties;
}

export function SegmentedControl<T extends string>({
  options,
  value,
  onChange,
  fullWidth = false,
  ariaLabel,
  className = '',
  style,
}: SegmentedControlProps<T>) {
  const classes = ['seg', fullWidth ? 'full' : '', className].filter(Boolean).join(' ');
  return (
    <div className={classes} role="group" aria-label={ariaLabel} style={style}>
      {options.map((opt) => (
        <button
          key={opt.value}
          type="button"
          aria-pressed={value === opt.value}
          lang={opt.langAttr}
          onClick={() => onChange(opt.value)}
        >
          {opt.label}
        </button>
      ))}
    </div>
  );
}
