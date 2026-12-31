import type { ButtonHTMLAttributes } from 'react';

const STYLES = {
  primary: 'bg-brand text-white hover:bg-brand-dark',
  secondary: 'border border-brand/30 bg-white text-brand hover:bg-brand-soft',
} as const;

interface Props extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: keyof typeof STYLES;
}

export function Button({ variant = 'secondary', className = '', ...props }: Props) {
  return (
    <button
      type="button"
      className={`min-h-9 rounded-lg px-3 py-1.5 text-sm font-semibold disabled:cursor-not-allowed disabled:opacity-40 ${STYLES[variant]} ${className}`}
      {...props}
    />
  );
}
