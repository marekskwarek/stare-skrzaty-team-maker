import { CalendarDays, MapPin, Shield, Star, Trophy } from 'lucide-react';
import type { Match, Player, Season, Venue } from '../../types';
import { PositionBadge, SkillBadge } from '../football';
import { Modal } from '../ui/Modal';

interface MatchDetailsProps {
  match: Match | null;
  onClose: () => void;
  players: Player[];
  venues: Venue[];
  seasons: Season[];
}

/**
 * Szczegółowy widok wybranego meczu w stylu transmisji UEFA z wynikami, składami, bramkami i MVP.
 */
export function MatchDetails({ match, onClose, players, venues, seasons }: MatchDetailsProps) {
  if (!match) return null;

  const playerMap = new Map(players.map((p) => [p.id, p]));
  const venue = match.venueId ? venues.find((v) => v.id === match.venueId) : undefined;
  const season = seasons.find((s) => s.id === match.seasonId);
  const mvp = match.mvpId ? playerMap.get(match.mvpId) : undefined;

  return (
    <Modal open={Boolean(match)} onClose={onClose} title="Szczegóły meczu" size="xl">
      <div className="space-y-5">
        {/* Nagłówek meczu w stylu Matchday Editorial */}
        <div className="relative overflow-hidden rounded-xl border border-primary/30 bg-gradient-to-br from-[#131B2E] via-[#0B1326] to-[#060E20] text-[#DAE2FD]">
          <div className="h-[3px] w-full bg-gradient-to-r from-[#9EE939] via-[#84CC16] to-[#FFB95F]" />
          <div className="p-4 sm:p-5">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#C1CAB0] mb-4">
              <span className="inline-flex items-center gap-1.5 tabular-nums font-medium">
                <CalendarDays className="w-4 h-4 text-[#9EE939]" />
                {match.dateTime.replace('T', ' ').slice(0, 16)}
              </span>
              {venue && (
                <span className="inline-flex items-center gap-1.5">
                  <MapPin className="w-4 h-4 text-[#9EE939]" />
                  {venue.name} ({venue.address})
                </span>
              )}
              {season && (
                <span className="px-2.5 py-0.5 rounded-md border border-[#9EE939]/35 bg-[#9EE939]/15 text-[#9EE939] font-semibold">
                  {season.name}
                </span>
              )}
            </div>

            <div className="flex flex-wrap items-center justify-center gap-5 sm:gap-10 py-2">
              {match.teams.map((team, idx) => (
                <div key={idx} className="text-center min-w-[72px]">
                  <div className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-widest text-slate-300">
                    <span
                      className="w-2.5 h-2.5 rounded-full shrink-0"
                      style={{ backgroundColor: team.color }}
                    />
                    {team.name}
                  </div>
                  <div className="font-heading text-4xl sm:text-5xl font-black tabular-nums text-white mt-1">
                    {match.score[idx] ?? 0}
                  </div>
                </div>
              ))}
            </div>

            {mvp && (
              <div className="mt-4 pt-3 border-t border-white/10 flex justify-center">
                <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-lg bg-amber-500/20 border border-amber-400/50 text-amber-300 text-xs sm:text-sm">
                  <Trophy className="w-4 h-4 text-amber-400 shrink-0" />
                  <span>
                    MVP meczu: <strong className="text-white">{mvp.firstName} {mvp.lastName}</strong> („{mvp.nickname}”)
                  </span>
                  <Star className="w-3.5 h-3.5 text-amber-400 fill-amber-400/40 shrink-0" />
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Składy */}
        <div
          className={`grid grid-cols-1 ${
            match.teams.length > 2 ? 'md:grid-cols-3' : 'md:grid-cols-2'
          } gap-4`}
        >
          {match.teams.map((team, tIdx) => (
            <div
              key={tIdx}
              className="rounded-xl border border-outline-variant/60 bg-surface-container/50 dark:bg-surface-lowest/60 overflow-hidden"
            >
              <div className="h-1 w-full" style={{ backgroundColor: team.color }} />
              <div className="px-3.5 py-2.5 border-b border-outline-variant/45 flex items-center gap-2 bg-surface-container/80 dark:bg-surface-low">
                <Shield className="w-4 h-4 shrink-0" style={{ color: team.color }} />
                <span className="font-heading text-base font-bold uppercase tracking-wider text-foreground">
                  {team.name}
                </span>
                <span className="ml-auto text-xs font-semibold px-2 py-0.5 rounded-md border border-outline-variant/60 bg-surface-lowest text-muted-foreground tabular-nums">
                  {team.playerIds.length} graczy
                </span>
              </div>
              <ul className="divide-y divide-outline-variant/35 p-2">
                {team.playerIds.map((pid) => {
                  const p = playerMap.get(pid);
                  return (
                    <li
                      key={pid}
                      className="py-1.5 px-2 flex items-center justify-between gap-2 text-xs"
                    >
                      <span className="font-medium text-foreground truncate">
                        {p ? `${p.firstName} ${p.lastName} („${p.nickname}”)` : 'Usunięty zawodnik'}
                      </span>
                      {p && (
                        <div className="flex items-center gap-1.5 shrink-0">
                          <PositionBadge
                            position={p.position}
                            short
                            className="px-1.5 py-0 text-[10px]"
                          />
                          <SkillBadge skill={p.skill} className="px-1.5 py-0 text-[11px]" />
                        </div>
                      )}
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </div>

        {/* Bramki i asysty */}
        <div>
          <h4 className="font-heading text-xs font-bold uppercase tracking-widest text-muted-foreground mb-2.5 tabular-nums">
            Strzelcy bramek i asysty ({match.goals.length})
          </h4>
          {match.goals.length === 0 ? (
            <p className="text-xs text-muted-foreground">Brak zarejestrowanych szczegółów bramek.</p>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {match.goals.map((g, idx) => {
                const team = match.teams[g.teamIndex];
                const scorer = playerMap.get(g.scorerId);
                const assist = g.assistId ? playerMap.get(g.assistId) : undefined;
                return (
                  <div
                    key={g.id}
                    className="flex items-center gap-2.5 px-3 py-2 rounded-lg border border-outline-variant/50 bg-surface-container/60 dark:bg-surface-lowest/60 text-xs"
                  >
                    <span
                      className="w-2.5 h-2.5 rounded-full shrink-0"
                      style={{ backgroundColor: team?.color ?? '#38BDF8' }}
                    />
                    <span className="text-muted-foreground font-bold tabular-nums">#{idx + 1}</span>
                    <div className="min-w-0">
                      <span className="font-semibold text-foreground">
                        {scorer ? `${scorer.firstName} ${scorer.lastName}` : 'Usunięty zawodnik'}
                      </span>
                      {assist && (
                        <span className="text-muted-foreground">
                          {' '}
                          • asysta: {assist.firstName} {assist.lastName}
                        </span>
                      )}
                      {team && <span className="text-muted-foreground"> ({team.name})</span>}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {match.notes && (
          <div className="rounded-lg border border-outline-variant/50 bg-surface-container/60 dark:bg-surface-lowest/60 p-3 text-xs text-muted-foreground">
            <strong className="text-foreground">Notatki:</strong> {match.notes}
          </div>
        )}
      </div>
    </Modal>
  );
}
