interface SkillBadgeProps {
  /** Ocena umiejętności w skali 1–10 */
  skill: number;
  /** Gdy true, formatuje ocenę jako X/10 */
  showMax?: boolean;
  className?: string;
}

function getSkillStyle(skill: number): string {
  if (skill >= 9) {
    return 'bg-amber-500/15 text-amber-600 dark:text-amber-400 border-amber-500/45 shadow-sm shadow-amber-500/20';
  }
  if (skill >= 7) {
    return 'bg-blue-500/15 text-blue-600 dark:text-blue-400 border-blue-500/40';
  }
  if (skill >= 5) {
    return 'bg-sky-500/15 text-sky-600 dark:text-sky-400 border-sky-500/40';
  }
  return 'bg-slate-500/15 text-slate-500 dark:text-slate-400 border-slate-500/35';
}

/**
 * Odznaka oceny umiejętności zawodnika (1–10) ze stałą szerokością cyfr (tabular-nums).
 */
export function SkillBadge({ skill, showMax = false, className = '' }: SkillBadgeProps) {
  const clamped = Math.min(10, Math.max(1, Math.round(skill)));

  return (
    <span
      className={`inline-flex items-center justify-center rounded-md border px-2 py-0.5 text-xs font-bold tabular-nums ${getSkillStyle(clamped)} ${className}`}
    >
      {showMax ? `${clamped}/10` : clamped}
    </span>
  );
}
