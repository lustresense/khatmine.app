import React from 'react';

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'default' | 'ink';
  size?: 'default' | 'sm' | 'lg';
  block?: boolean;
}

export const Button: React.FC<ButtonProps> = ({
  variant = 'default',
  size = 'default',
  block = false,
  className = '',
  children,
  ...rest
}) => {
  const classes = [
    'btn',
    variant === 'ink' ? 'ink' : '',
    size === 'sm' ? 'sm' : size === 'lg' ? 'lg' : '',
    block ? 'block' : '',
    className,
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <button type="button" className={classes} {...rest}>
      {children}
    </button>
  );
};
