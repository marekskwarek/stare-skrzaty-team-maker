import type { ReactNode } from 'react';

interface CardProps {
  children: ReactNode;
  className?: string;
  title?: string;
  subtitle?: string;
  action?: ReactNode;
  noPadding?: boolean;
}

/**
 * Uniwersalna karta z warstwowym tłem tonalnym i cienką obwódką (Stitch Design System).
 */
export function Card({ children, className = '', title, subtitle, action, noPadding = false }: CardProps) {
  return (
    <div
      className={`rounded-xl border border-outline-variant/60 dark:border-outline-variant/45 bg-surface-lowest dark:bg-surface-low shadow-sm dark:shadow-none ${className}`}
    >
      {(title || action) && (
        <div className="flex flex-wrap items-center justify-between gap-3 px-4 sm:px-5 py-3.5 border-b border-outline-variant/50 dark:border-outline-variant/35">
          <div className="min-w-0">
            {title && (
              <h2 className="font-heading text-lg md:text-xl font-bold uppercase tracking-wide text-foreground leading-tight">
                {title}
              </h2>
            )}
            {subtitle && <p className="text-xs text-muted-foreground mt-0.5">{subtitle}</p>}
          </div>
          {action && <div className="flex items-center gap-2 shrink-0">{action}</div>}
        </div>
      )}
      <div className={noPadding ? '' : 'p-4 sm:p-5'}>{children}</div>
    </div>
  );
}
