import type { ReactNode } from 'react';

type StatCardAccent = 'blue' | 'cyan' | 'gold' | 'gradient' | 'lime';

interface StatCardProps {
  title: string;
  value: string | number;
  subtitle?: string;
  icon?: ReactNode;
  accent?: StatCardAccent;
  className?: string;
}

const TOP_LINE_CLASSES: Record<StatCardAccent, string> = {
  blue: 'bg-tertiary',
  cyan: 'bg-primary',
  lime: 'bg-primary',
  gold: 'bg-[#F59E0B]',
  gradient: 'bg-gradient-to-r from-[#416900] via-[#84CC16] to-[#FFB95F] dark:from-[#9EE939] dark:via-[#84CC16] dark:to-[#FFB95F]',
};

const BORDER_CLASSES: Record<StatCardAccent, string> = {
  blue: 'border-outline-variant/60 dark:border-outline-variant/45',
  cyan: 'border-outline-variant/60 dark:border-outline-variant/45',
  lime: 'border-primary/35',
  gold: 'border-[#F59E0B]/40',
  gradient: 'border-outline-variant/60 dark:border-outline-variant/45',
};

const ICON_WRAPPER_CLASSES: Record<StatCardAccent, string> = {
  blue: 'bg-tertiary-container text-tertiary-on-container border border-tertiary/30',
  cyan: 'bg-surface-high text-primary border border-primary/25',
  lime: 'bg-surface-high text-primary border border-primary/30',
  gold: 'bg-secondary-container text-secondary-on-container border border-[#F59E0B]/35',
  gradient: 'bg-surface-high text-primary border border-primary/25',
};

/**
 * Karta KPI zgodna z Stitch Design System (tonalne warstwy + Sofia Sans Condensed + tabular-nums).
 */
export function StatCard({
  title,
  value,
  subtitle,
  icon,
  accent = 'lime',
  className = '',
}: StatCardProps) {
  return (
    <div
      className={`relative overflow-hidden rounded-xl border bg-surface-lowest dark:bg-surface-low shadow-sm dark:shadow-none ${BORDER_CLASSES[accent]} ${className}`}
    >
      <div className={`h-[2px] w-full ${TOP_LINE_CLASSES[accent]}`} />
      <div className="p-4 md:p-5 flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground truncate">
            {title}
          </p>
          <p
            className={`mt-1.5 font-heading text-3xl md:text-4xl font-extrabold leading-none tabular-nums truncate ${
              accent === 'gold' ? 'text-secondary' : 'text-foreground'
            }`}
          >
            {value}
          </p>
          {subtitle && (
            <p className="mt-1.5 text-xs text-muted-foreground truncate tabular-nums">{subtitle}</p>
          )}
        </div>
        {icon && (
          <div className={`w-9 h-9 rounded-lg shrink-0 flex items-center justify-center ${ICON_WRAPPER_CLASSES[accent]}`}>
            <span className="w-4 h-4 flex items-center justify-center">{icon}</span>
          </div>
        )}
      </div>
    </div>
  );
}
