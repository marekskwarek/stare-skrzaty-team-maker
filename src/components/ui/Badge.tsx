import type { ReactNode } from 'react';
import type { Position } from '../../types';

type BadgeColor = 'green' | 'amber' | 'blue' | 'purple' | 'red' | 'slate' | 'indigo' | 'fuchsia';

interface BadgeProps {
  children: ReactNode;
  color?: BadgeColor;
  className?: string;
}

const COLOR_MAP: Record<BadgeColor, string> = {
  green: 'bg-primary/15 text-primary border-primary/35',
  amber: 'bg-secondary-container text-secondary-on-container border-prestige-gold/35',
  blue: 'bg-tertiary-container text-tertiary-on-container border-tertiary/35',
  indigo: 'bg-tertiary-container/80 text-tertiary-on-container border-tertiary/30',
  fuchsia: 'bg-danger-container/80 text-danger-on-container border-danger/30',
  purple: 'bg-surface-highest text-foreground border-outline-variant',
  red: 'bg-danger-container text-danger-on-container border-danger/35',
  slate: 'bg-surface-high text-muted-foreground border-outline-variant/60',
};

/**
 * Odznaka techniczna zgodna z Stitch Design System (rounded-md, tabular-nums).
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
      return 'green';
    case 'FWD':
      return 'red';
    case 'UNI':
      return 'slate';
  }
}
