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
        {/* Nagłówek meczu w stylu oprawy stadionowej */}
        <div className="relative overflow-hidden rounded-xl border border-sky-400/30 bg-gradient-to-br from-[#0E1C59] via-[#0B1333] to-[#050A1F] text-white shadow-md">
          <div className="h-1 w-full bg-gradient-to-r from-[#2563EB] via-[#38BDF8] to-fuchsia-500" />
          <div className="p-4 sm:p-5">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-300 mb-4">
              <span className="inline-flex items-center gap-1.5 tabular-nums font-medium">
                <CalendarDays className="w-4 h-4 text-[#38BDF8]" />
                {match.dateTime.replace('T', ' ').slice(0, 16)}
              </span>
              {venue && (
                <span className="inline-flex items-center gap-1.5">
                  <MapPin className="w-4 h-4 text-[#38BDF8]" />
                  {venue.name} ({venue.address})
                </span>
              )}
              {season && (
                <span className="px-2.5 py-0.5 rounded-md border border-sky-400/35 bg-[#38BDF8]/15 text-[#38BDF8] font-semibold">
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
              className="rounded-xl border border-[#CBD5E1] dark:border-[#1E2E68] bg-slate-50/70 dark:bg-[#050A1F]/55 overflow-hidden"
            >
              <div className="h-1 w-full" style={{ backgroundColor: team.color }} />
              <div className="px-3.5 py-2.5 border-b border-[#CBD5E1]/70 dark:border-[#1E2E68] flex items-center gap-2 bg-slate-100/80 dark:bg-[#0B1333]/80">
                <Shield className="w-4 h-4 shrink-0" style={{ color: team.color }} />
                <span className="font-heading text-sm font-bold uppercase tracking-wider text-foreground">
                  {team.name}
                </span>
                <span className="ml-auto text-xs font-semibold px-2 py-0.5 rounded-md border border-[#CBD5E1] dark:border-[#1E2E68] bg-white dark:bg-[#050A1F] text-muted-foreground tabular-nums">
                  {team.playerIds.length} graczy
                </span>
              </div>
              <ul className="divide-y divide-slate-200/70 dark:divide-[#1E2E68]/60 p-2">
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
                    className="flex items-center gap-2.5 px-3 py-2 rounded-lg border border-[#CBD5E1]/80 dark:border-[#1E2E68] bg-slate-50/80 dark:bg-[#050A1F]/60 text-xs"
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
          <div className="rounded-lg border border-[#CBD5E1]/80 dark:border-[#1E2E68] bg-slate-50/80 dark:bg-[#050A1F]/60 p-3 text-xs text-muted-foreground">
            <strong className="text-foreground">Notatki:</strong> {match.notes}
          </div>
        )}
      </div>
    </Modal>
  );
}
