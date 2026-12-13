import { Scale } from 'lucide-react';

interface TeamBalanceBarProps {
  /** Procentowe zbalansowanie drużyn (0–100) */
  balancePct: number;
  /** Różnica siły pomiędzy najsilniejszą a najsłabszą drużyną w % */
  diffPct?: number;
  className?: string;
}

function getBalanceTone(balancePct: number): { bar: string; text: string; label: string } {
  if (balancePct >= 90) {
    return {
      bar: 'bg-[#22C55E]',
      text: 'text-primary',
      label: 'Optymalny',
    };
  }
  if (balancePct >= 75) {
    return {
      bar: 'bg-[#F59E0B]',
      text: 'text-secondary',
      label: 'Umiarkowany',
    };
  }
  return {
    bar: 'bg-danger',
    text: 'text-danger',
    label: 'Niezbalansowany',
  };
}

/**
 * Pasek wizualizujący procentowe zbalansowanie wylosowanych drużyn oraz różnicę siły (Stitch Design System).
 */
export function TeamBalanceBar({ balancePct, diffPct, className = '' }: TeamBalanceBarProps) {
  const clampedBalance = Math.min(100, Math.max(0, balancePct));
  const resolvedDiff = diffPct ?? Number(Math.max(0, 100 - clampedBalance).toFixed(1));
  const tone = getBalanceTone(clampedBalance);

  return (
    <div className={`space-y-2.5 ${className}`}>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Scale className="w-4 h-4 text-primary shrink-0" />
          <span className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
            Balans drużyn • {tone.label}
          </span>
        </div>
        <div className="flex items-baseline gap-2.5">
          <span className={`font-heading text-xl font-extrabold tabular-nums ${tone.text}`}>
            {clampedBalance.toFixed(1)}%
          </span>
          <span className="text-xs text-muted-foreground tabular-nums">
            (różnica siły:{' '}
            <strong className="font-semibold text-foreground">{resolvedDiff.toFixed(1)}%</strong>)
          </span>
        </div>
      </div>

      <div className="w-full h-2.5 rounded-full bg-surface-highest overflow-hidden">
        <div
          className={`h-full rounded-full transition-all duration-300 ${tone.bar}`}
          style={{ width: `${Math.max(4, clampedBalance)}%` }}
        />
      </div>
    </div>
  );
}
