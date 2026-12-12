import { Shield } from 'lucide-react';
import type { TeamDraft } from '../../types';
import { PositionBadge, SkillBadge } from '../football';

interface TeamCardProps {
  team: TeamDraft;
}

/**
 * Karta wylosowanej drużyny stylizowana na telewizyjną grafikę składu meczowego.
 */
export function TeamCard({ team }: TeamCardProps) {
  const gkCount = team.players.filter((p) => p.position === 'GK').length;

  return (
    <div className="rounded-xl border border-[#CBD5E1] dark:border-[#1E2E68] bg-white dark:bg-[#0B1333]/85 dark:backdrop-blur-md shadow-sm overflow-hidden flex flex-col">
      {/* Górna linia akcentowa w kolorze drużyny */}
      <div className="h-1.5 w-full shrink-0" style={{ backgroundColor: team.color }} />

      {/* Nagłówek drużyny */}
      <div className="px-4 py-3 border-b border-[#CBD5E1]/70 dark:border-[#1E2E68] bg-slate-100/80 dark:bg-[#050A1F]/65 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2.5 min-w-0">
          <div
            className="w-7 h-7 rounded-lg flex items-center justify-center text-white shrink-0 shadow-sm"
            style={{ backgroundColor: team.color }}
          >
            <Shield className="w-4 h-4" />
          </div>
          <h3 className="font-heading font-extrabold uppercase tracking-wider text-sm sm:text-base text-foreground truncate">
            {team.name}
          </h3>
        </div>
        <span className="text-[11px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded-md border border-[#CBD5E1] dark:border-[#1E2E68] bg-white dark:bg-[#0B1333] text-muted-foreground tabular-nums shrink-0">
          {team.players.length} os.{gkCount > 0 ? ` • ${gkCount} BR` : ''}
        </span>
      </div>

      {/* Statystyki siły */}
      <div className="grid grid-cols-2 divide-x divide-[#CBD5E1]/70 dark:divide-[#1E2E68] border-b border-[#CBD5E1]/70 dark:border-[#1E2E68] bg-slate-50/70 dark:bg-[#050A1F]/40">
        <div className="px-4 py-2.5 text-center">
          <div className="text-[11px] font-semibold uppercase tracking-widest text-muted-foreground">
            Suma ocen
          </div>
          <div className="font-heading text-lg font-extrabold text-foreground tabular-nums mt-0.5">
            {team.sum}
          </div>
        </div>
        <div className="px-4 py-2.5 text-center">
          <div className="text-[11px] font-semibold uppercase tracking-widest text-muted-foreground">
            Średnia
          </div>
          <div className="font-heading text-lg font-extrabold text-[#1D4ED8] dark:text-[#38BDF8] tabular-nums mt-0.5">
            {team.avg.toFixed(2)}
          </div>
        </div>
      </div>

      {/* Lista zawodników */}
      <ul className="divide-y divide-slate-200/70 dark:divide-[#1E2E68]/60 flex-1">
        {team.players.map((p, idx) => (
          <li
            key={p.id}
            className="px-4 py-2.5 flex items-center justify-between gap-2 hover:bg-blue-500/5 transition-colors"
          >
            <div className="flex items-center gap-2.5 min-w-0">
              <span className="text-xs font-semibold text-muted-foreground w-5 shrink-0 tabular-nums">
                {idx + 1}.
              </span>
              <div className="min-w-0">
                <p className="text-sm font-semibold text-foreground truncate">
                  {p.firstName} {p.lastName}
                </p>
                <p className="text-xs text-muted-foreground truncate">„{p.nickname}”</p>
              </div>
            </div>
            <div className="flex items-center gap-1.5 shrink-0">
              <PositionBadge position={p.position} short className="sm:hidden" />
              <PositionBadge position={p.position} className="hidden sm:inline-flex" />
              <SkillBadge skill={p.skill} />
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
