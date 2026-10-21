import React from 'react';

export interface IconButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  size?: 'default' | 'sm';
  badgeCount?: number;
}

export const IconButton: React.FC<IconButtonProps> = ({
  size = 'default',
  badgeCount,
  className = '',
  children,
  ...rest
}) => {
  const classes = ['ibtn', size === 'sm' ? 'sm' : '', className].filter(Boolean).join(' ');
  return (
    <button type="button" className={classes} {...rest}>
      {children}
      {typeof badgeCount === 'number' && badgeCount > 0 && (
        <span className="badge">{badgeCount}</span>
      )}
    </button>
  );
};
