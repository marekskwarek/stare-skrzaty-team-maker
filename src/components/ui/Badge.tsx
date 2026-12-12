import type { ReactNode } from 'react';
import type { Position } from '../../types';

type BadgeColor = 'green' | 'amber' | 'blue' | 'purple' | 'red' | 'slate' | 'indigo' | 'fuchsia';

interface BadgeProps {
  children: ReactNode;
  color?: BadgeColor;
  className?: string;
}

const COLOR_MAP: Record<BadgeColor, string> = {
  green: 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-500/40',
  amber: 'bg-amber-500/15 text-amber-600 dark:text-amber-300 border-amber-500/40',
  blue: 'bg-sky-500/15 text-sky-700 dark:text-sky-300 border-sky-500/40',
  indigo: 'bg-indigo-500/15 text-indigo-700 dark:text-indigo-300 border-indigo-500/40',
  fuchsia: 'bg-fuchsia-500/15 text-fuchsia-700 dark:text-fuchsia-300 border-fuchsia-500/40',
  purple: 'bg-purple-500/15 text-purple-700 dark:text-purple-300 border-purple-500/40',
  red: 'bg-rose-500/15 text-rose-700 dark:text-rose-300 border-rose-500/40',
  slate: 'bg-slate-500/15 text-slate-600 dark:text-slate-300 border-slate-500/35',
};

/**
 * Techniczna odznaka w stylu broadcast (zaokrąglenie rounded-md, tabular-nums).
 */
export function Badge({ children, color = 'slate', className = '' }: BadgeProps) {
  return (
    <span
      className={`inline-flex items-center px-2 py-0.5 rounded-md text-xs font-semibold tracking-wide border tabular-nums ${COLOR_MAP[color]} ${className}`}
    >
      {children}
    </span>
  );
}

export function getPositionBadgeColor(position: Position): BadgeColor {
  switch (position) {
    case 'GK':
      return 'amber';
    case 'DEF':
      return 'blue';
    case 'MID':
      return 'indigo';
    case 'FWD':
      return 'fuchsia';
    case 'UNI':
      return 'green';
  }
}
