import { Shield } from 'lucide-react';
import type { TeamDraft } from '../../types';
import { PositionBadge, SkillBadge } from '../football';

interface TeamCardProps {
  team: TeamDraft;
}

/**
 * Karta wylosowanej drużyny w stylu broadcastowym (Stitch Design System).
 */
export function TeamCard({ team }: TeamCardProps) {
  const gkCount = team.players.filter((p) => p.position === 'GK').length;

  return (
    <div className="rounded-xl border border-outline-variant/60 dark:border-outline-variant/45 bg-surface-lowest dark:bg-surface-low overflow-hidden flex flex-col">
      {/* Górna linia akcentowa w kolorze drużyny */}
      <div className="h-1.5 w-full shrink-0" style={{ backgroundColor: team.color }} />

      {/* Nagłówek drużyny */}
      <div className="px-4 py-3 border-b border-outline-variant/45 bg-surface-container/70 dark:bg-surface-lowest/75 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2.5 min-w-0">
          <div
            className="w-7 h-7 rounded-lg flex items-center justify-center text-white shrink-0 shadow-sm"
            style={{ backgroundColor: team.color }}
          >
            <Shield className="w-4 h-4" />
          </div>
          <h3 className="font-heading font-extrabold uppercase tracking-wider text-lg text-foreground truncate">
            {team.name}
          </h3>
        </div>
        <span className="text-[11px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-md border border-outline-variant/60 bg-surface-lowest dark:bg-surface-container text-muted-foreground tabular-nums shrink-0">
          {team.players.length} os.{gkCount > 0 ? ` • ${gkCount} BR` : ''}
        </span>
      </div>

      {/* Statystyki siły */}
      <div className="grid grid-cols-2 divide-x divide-outline-variant/45 border-b border-outline-variant/45 bg-surface-low/60 dark:bg-surface-lowest/45">
        <div className="px-4 py-2.5 text-center">
          <div className="text-[11px] font-bold uppercase tracking-widest text-muted-foreground">
            Suma ocen
          </div>
          <div className="font-heading text-xl font-extrabold text-foreground tabular-nums mt-0.5">
            {team.sum}
          </div>
        </div>
        <div className="px-4 py-2.5 text-center">
          <div className="text-[11px] font-bold uppercase tracking-widest text-muted-foreground">
            Średnia
          </div>
          <div className="font-heading text-xl font-extrabold text-primary tabular-nums mt-0.5">
            {team.avg.toFixed(2)}
          </div>
        </div>
      </div>

      {/* Lista zawodników */}
      <ul className="divide-y divide-outline-variant/35 flex-1">
        {team.players.map((p, idx) => (
          <li
            key={p.id}
            className="px-4 py-2.5 flex items-center justify-between gap-2 hover:bg-primary/5 transition-colors"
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
