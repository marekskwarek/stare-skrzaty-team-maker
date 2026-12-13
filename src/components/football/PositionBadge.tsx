import { POSITION_LABELS, POSITION_SHORT, type Position } from '../../types';

interface PositionBadgeProps {
  position: Position;
  /** Gdy true, wyświetla dwuliterowy skrót (np. BR, OB, PO, NA, UN) */
  short?: boolean;
  className?: string;
}

const POSITION_STYLES: Record<Position, string> = {
  GK: 'bg-secondary-container text-secondary-on-container border-prestige-gold/30',
  DEF: 'bg-tertiary-container text-tertiary-on-container border-tertiary/30',
  MID: 'bg-surface-highest text-primary border-primary/35',
  FWD: 'bg-danger-container text-danger-on-container border-danger/35',
  UNI: 'bg-surface-high text-foreground border-outline-variant/70',
};

/**
 * Odznaka pozycji piłkarskiej zgodna z paletą semantyczną Stitch Design System.
 */
export function PositionBadge({ position, short = false, className = '' }: PositionBadgeProps) {
  return (
    <span
      className={`inline-flex items-center justify-center rounded-md border px-2 py-0.5 text-xs font-semibold tracking-wide ${POSITION_STYLES[position]} ${className}`}
    >
      {short ? POSITION_SHORT[position] : POSITION_LABELS[position]}
    </span>
  );
}
