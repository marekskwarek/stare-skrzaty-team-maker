import type { ButtonHTMLAttributes, ReactNode } from 'react';

type ButtonVariant = 'primary' | 'secondary' | 'outline' | 'danger' | 'ghost';
type ButtonSize = 'sm' | 'md' | 'lg';

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  children: ReactNode;
}

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  primary:
    'bg-primary text-primary-foreground hover:bg-primary-container hover:text-primary-on-container border border-primary/40 shadow-sm focus:ring-primary',
  secondary:
    'bg-surface-high text-foreground hover:bg-surface-highest border border-outline-variant/60 focus:ring-primary',
  outline:
    'bg-transparent hover:bg-surface-container text-foreground border border-outline/70 hover:border-primary/60 focus:ring-primary',
  danger:
    'bg-[#BA1A1A] hover:bg-[#93000A] text-white dark:bg-[#FFB4AB] dark:hover:bg-[#FF9A8E] dark:text-[#690005] border border-transparent focus:ring-[#BA1A1A] dark:focus:ring-[#FFB4AB]',
  ghost:
    'bg-transparent hover:bg-surface-container text-muted-foreground hover:text-foreground border border-transparent focus:ring-primary',
};

const SIZE_CLASSES: Record<ButtonSize, string> = {
  sm: 'min-h-[44px] sm:min-h-[40px] px-3 py-1.5 text-xs gap-1.5',
  md: 'min-h-[44px] sm:min-h-[40px] px-4 py-2 text-sm gap-2',
  lg: 'min-h-[48px] sm:min-h-[44px] px-5 py-2.5 text-sm sm:text-base gap-2',
};

/**
 * Przycisk wielokrotnego użytku zgodny z Stitch Design System (Pitch Lime Primary + RWD min-h-[44px]).
 */
export function Button({
  variant = 'primary',
  size = 'md',
  className = '',
  children,
  disabled,
  type = 'button',
  ...props
}: ButtonProps) {
  return (
    <button
      type={type}
      disabled={disabled}
      className={`inline-flex items-center justify-center rounded-lg font-semibold transition-colors duration-150 focus:outline-none focus:ring-2 focus:ring-offset-1 dark:focus:ring-offset-[#0B1326] disabled:opacity-45 disabled:cursor-not-allowed ${VARIANT_CLASSES[variant]} ${SIZE_CLASSES[size]} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}
