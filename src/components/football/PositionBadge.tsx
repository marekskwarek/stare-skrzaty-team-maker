import { POSITION_LABELS, POSITION_SHORT, type Position } from '../../types';

interface PositionBadgeProps {
  position: Position;
  /** Gdy true, wyświetla dwuliterowy skrót (np. BR, OB, PO, NA, UN) */
  short?: boolean;
  className?: string;
}

const POSITION_STYLES: Record<Position, string> = {
  GK: 'bg-amber-500/15 text-amber-600 dark:text-amber-300 border-amber-500/40',
  DEF: 'bg-sky-500/15 text-sky-700 dark:text-sky-300 border-sky-500/40',
  MID: 'bg-indigo-500/15 text-indigo-700 dark:text-indigo-300 border-indigo-500/40',
  FWD: 'bg-fuchsia-500/15 text-fuchsia-700 dark:text-fuchsia-300 border-fuchsia-500/40',
  UNI: 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-500/40',
};

/**
 * Odznaka pozycji piłkarskiej zgodna z paletą semantyczną DESIGN_SYSTEM.md.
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
