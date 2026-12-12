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
 * Uniwersalna karta broadcastowa z efektem szkła w Dark Mode.
 */
export function Card({ children, className = '', title, subtitle, action, noPadding = false }: CardProps) {
  return (
    <div
      className={`rounded-xl border border-[#CBD5E1] dark:border-[#1E2E68] bg-white dark:bg-[#0B1333]/85 dark:backdrop-blur-md shadow-sm ${className}`}
    >
      {(title || action) && (
        <div className="flex flex-wrap items-center justify-between gap-3 px-4 sm:px-5 py-3.5 border-b border-[#CBD5E1]/70 dark:border-[#1E2E68]">
          <div className="min-w-0">
            {title && (
              <h2 className="font-heading text-sm md:text-base font-bold uppercase tracking-wider text-foreground">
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
