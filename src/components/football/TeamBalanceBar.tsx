import { Scale } from 'lucide-react';

interface TeamBalanceBarProps {
  /** Procentowe zbalansowanie drużyn (0–100) */
  balancePct: number;
  /** Różnica siły pomiędzy najsilniejszą a najsłabszą drużyną w % */
  diffPct?: number;
  className?: string;
}

function getBalanceTone(balancePct: number): { bar: string; text: string } {
  if (balancePct >= 90) {
    return {
      bar: 'bg-gradient-to-r from-emerald-500 to-teal-400',
      text: 'text-emerald-600 dark:text-emerald-400',
    };
  }
  if (balancePct >= 75) {
    return {
      bar: 'bg-gradient-to-r from-sky-500 to-amber-500',
      text: 'text-sky-600 dark:text-sky-400',
    };
  }
  return {
    bar: 'bg-rose-500',
    text: 'text-rose-600 dark:text-rose-400',
  };
}

/**
 * Pasek wizualizujący procentowe zbalansowanie wylosowanych drużyn oraz różnicę siły.
 */
export function TeamBalanceBar({ balancePct, diffPct, className = '' }: TeamBalanceBarProps) {
  const clampedBalance = Math.min(100, Math.max(0, balancePct));
  const resolvedDiff = diffPct ?? Number(Math.max(0, 100 - clampedBalance).toFixed(1));
  const tone = getBalanceTone(clampedBalance);

  return (
    <div className={`space-y-2 ${className}`}>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Scale className="w-4 h-4 text-accent-glow shrink-0" />
          <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            Zbalansowanie drużyn
          </span>
        </div>
        <div className="flex items-baseline gap-2.5">
          <span className={`font-heading text-lg font-extrabold tabular-nums ${tone.text}`}>
            {clampedBalance.toFixed(1)}%
          </span>
          <span className="text-xs text-muted-foreground tabular-nums">
            (różnica siły:{' '}
            <strong className="font-semibold text-foreground">{resolvedDiff.toFixed(1)}%</strong>)
          </span>
        </div>
      </div>

      <div className="w-full h-2.5 rounded-full bg-slate-200 dark:bg-slate-800/90 overflow-hidden border border-border/60">
        <div
          className={`h-full rounded-full transition-all duration-500 ${tone.bar}`}
          style={{ width: `${Math.max(4, clampedBalance)}%` }}
        />
      </div>
    </div>
  );
}
