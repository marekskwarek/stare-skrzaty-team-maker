import type { ReactNode } from 'react';

type StatCardAccent = 'blue' | 'cyan' | 'gold' | 'gradient';

interface StatCardProps {
  title: string;
  value: string | number;
  subtitle?: string;
  icon?: ReactNode;
  accent?: StatCardAccent;
  className?: string;
}

const TOP_LINE_CLASSES: Record<StatCardAccent, string> = {
  blue: 'bg-primary',
  cyan: 'bg-sky-400',
  gold: 'bg-amber-500',
  gradient: 'bg-gradient-to-r from-blue-600 via-sky-400 to-fuchsia-500',
};

const BORDER_CLASSES: Record<StatCardAccent, string> = {
  blue: 'border-border',
  cyan: 'border-border dark:border-sky-400/30',
  gold: 'border-border dark:border-amber-500/40',
  gradient: 'border-border dark:border-sky-400/30',
};

const ICON_WRAPPER_CLASSES: Record<StatCardAccent, string> = {
  blue: 'bg-blue-500/10 text-blue-600 dark:text-blue-400 border border-blue-500/25',
  cyan: 'bg-sky-500/10 text-sky-600 dark:text-sky-400 border border-sky-400/30',
  gold: 'bg-amber-500/15 text-amber-600 dark:text-amber-400 border border-amber-500/35',
  gradient: 'bg-sky-500/10 text-sky-600 dark:text-sky-300 border border-sky-400/30',
};

/**
 * Karta KPI w stylu oprawy telewizyjnej UEFA Champions League (z górnym paskiem akcentowym).
 */
export function StatCard({
  title,
  value,
  subtitle,
  icon,
  accent = 'cyan',
  className = '',
}: StatCardProps) {
  return (
    <div
      className={`relative overflow-hidden rounded-xl border bg-card dark:bg-[#0B1333]/85 dark:backdrop-blur-md shadow-sm ${BORDER_CLASSES[accent]} ${className}`}
    >
      <div className={`h-0.5 w-full ${TOP_LINE_CLASSES[accent]}`} />
      <div className="p-4 md:p-5 flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-[11px] font-semibold uppercase tracking-widest text-muted-foreground truncate">
            {title}
          </p>
          <p
            className={`mt-1.5 font-heading text-2xl md:text-3xl font-extrabold tabular-nums truncate ${
              accent === 'gold' ? 'text-amber-600 dark:text-amber-400' : 'text-foreground'
            }`}
          >
            {value}
          </p>
          {subtitle && (
            <p className="mt-1 text-xs text-muted-foreground truncate">{subtitle}</p>
          )}
        </div>
        {icon && (
          <div className={`p-2.5 rounded-lg shrink-0 flex items-center justify-center ${ICON_WRAPPER_CLASSES[accent]}`}>
            <span className="w-5 h-5 flex items-center justify-center">{icon}</span>
          </div>
        )}
      </div>
    </div>
  );
}
