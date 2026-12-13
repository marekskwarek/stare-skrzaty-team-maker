import { Crown } from 'lucide-react';

interface SkillBadgeProps {
  /** Ocena umiejętności w skali 1–10 */
  skill: number;
  /** Gdy true, formatuje ocenę jako X/10 */
  showMax?: boolean;
  className?: string;
}

function getSkillStyle(skill: number): string {
  if (skill >= 9) {
    return 'bg-[#F59E0B] text-[#2A1700] border-[#F59E0B]/70';
  }
  if (skill >= 7) {
    return 'bg-primary text-primary-foreground border-primary/50';
  }
  if (skill >= 5) {
    return 'bg-tertiary-container text-tertiary-on-container border-tertiary/35';
  }
  return 'bg-surface-high text-muted-foreground border-outline-variant/60';
}

/**
 * Odznaka oceny umiejętności zawodnika (1–10) w stylu Stitch Design System (4 progi + korona dla elity 9–10).
 */
export function SkillBadge({ skill, showMax = false, className = '' }: SkillBadgeProps) {
  const clamped = Math.min(10, Math.max(1, Math.round(skill)));

  return (
    <span
      className={`inline-flex items-center justify-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-bold tabular-nums ${getSkillStyle(clamped)} ${className}`}
    >
      {clamped >= 9 && <Crown className="w-3 h-3 shrink-0" aria-hidden="true" />}
      <span>{showMax ? `${clamped}/10` : clamped}</span>
    </span>
  );
}
