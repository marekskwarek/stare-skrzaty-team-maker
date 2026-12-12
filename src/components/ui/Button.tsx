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
    'bg-[#1D4ED8] hover:bg-[#1E40AF] dark:bg-[#2563EB] dark:hover:bg-[#1D4ED8] text-white shadow-sm dark:shadow-[0_0_16px_rgba(37,99,235,0.35)] border border-blue-500/30 focus:ring-[#38BDF8]',
  secondary:
    'bg-blue-600/10 hover:bg-blue-600/20 text-[#1D4ED8] border border-blue-500/25 dark:bg-[#38BDF8]/15 dark:hover:bg-[#38BDF8]/25 dark:text-[#38BDF8] dark:border-[#38BDF8]/35 focus:ring-[#38BDF8]',
  outline:
    'bg-white hover:bg-slate-100 text-[#060B26] border border-[#CBD5E1] dark:bg-[#0B1333]/80 dark:hover:bg-[#132052] dark:text-[#F8FAFC] dark:border-[#1E2E68] focus:ring-[#38BDF8]',
  danger:
    'bg-rose-600 hover:bg-rose-700 text-white shadow-sm border border-rose-500/30 focus:ring-rose-500',
  ghost:
    'bg-transparent hover:bg-blue-500/10 text-slate-700 dark:text-slate-200 dark:hover:text-[#38BDF8] border border-transparent focus:ring-[#38BDF8]',
};

const SIZE_CLASSES: Record<ButtonSize, string> = {
  sm: 'min-h-[44px] sm:min-h-[40px] px-3 py-1.5 text-xs gap-1.5',
  md: 'min-h-[44px] sm:min-h-[40px] px-4 py-2 text-sm gap-2',
  lg: 'min-h-[48px] sm:min-h-[44px] px-5 py-2.5 text-sm sm:text-base gap-2',
};

/**
 * Przycisk wielokrotnego użytku w stylu UCL Electric Blue z wymaganymi rozmiarami dotykowymi RWD.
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
      className={`inline-flex items-center justify-center rounded-lg font-semibold transition-all focus:outline-none focus:ring-2 focus:ring-offset-1 dark:focus:ring-offset-[#050A1F] disabled:opacity-50 disabled:cursor-not-allowed ${VARIANT_CLASSES[variant]} ${SIZE_CLASSES[size]} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}
