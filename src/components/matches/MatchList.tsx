import { useState } from 'react';
import { CalendarDays, Edit2, Eye, MapPin, Trash2, Trophy } from 'lucide-react';
import type { Match, Player, Season, Venue } from '../../types';
import { Badge } from '../ui/Badge';
import { Button } from '../ui/Button';
import { ConfirmDialog } from '../ui/ConfirmDialog';

interface MatchListProps {
  matches: Match[];
  players: Player[];
  venues: Venue[];
  seasons: Season[];
  onView: (match: Match) => void;
  onEdit: (match: Match) => void;
  onDelete: (matchId: string) => void;
}

/**
 * Lista zapisanych meczów stylizowana na karty transmisji meczowej UEFA z wyeksponowanym wynikiem i MVP.
 */
export function MatchList({
  matches,
  players,
  venues,
  seasons,
  onView,
  onEdit,
  onDelete,
}: MatchListProps) {
  const [deleteTarget, setDeleteTarget] = useState<Match | null>(null);

  const playerMap = new Map(players.map((p) => [p.id, p]));
  const venueMap = new Map(venues.map((v) => [v.id, v]));
  const seasonMap = new Map(seasons.map((s) => [s.id, s]));

  if (matches.length === 0) {
    return (
      <div className="rounded-xl border border-dashed border-[#CBD5E1] dark:border-[#1E2E68] bg-white/60 dark:bg-[#0B1333]/50 p-10 text-center text-sm text-muted-foreground">
        Brak meczów spełniających wybrane kryteria.
      </div>
    );
  }

  return (
    <>
      <div className="space-y-3">
        {matches.map((match) => {
          const venue = match.venueId ? venueMap.get(match.venueId) : undefined;
          const season = seasonMap.get(match.seasonId);
          const mvp = match.mvpId ? playerMap.get(match.mvpId) : undefined;
          const formattedDate = match.dateTime.replace('T', ' ').slice(0, 16);

          return (
            <div
              key={match.id}
              className="rounded-xl border border-[#CBD5E1] dark:border-[#1E2E68] bg-white dark:bg-[#0B1333]/85 dark:backdrop-blur-md p-4 sm:p-5 shadow-sm hover:border-blue-500/40 dark:hover:border-sky-400/40 transition-colors"
            >
              <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                <div className="space-y-3 min-w-0">
                  <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                    <span className="inline-flex items-center gap-1.5 font-semibold text-foreground tabular-nums">
                      <CalendarDays className="w-3.5 h-3.5 text-[#1D4ED8] dark:text-[#38BDF8]" />
                      {formattedDate}
                    </span>
                    {venue && (
                      <span className="inline-flex items-center gap-1">
                        <MapPin className="w-3.5 h-3.5 text-[#1D4ED8] dark:text-[#38BDF8]" />
                        {venue.name}
                      </span>
                    )}
                    {season && <Badge color="slate">{season.name}</Badge>}
                    {mvp && (
                      <Badge color="amber" className="gap-1">
                        <Trophy className="w-3 h-3 text-amber-500 dark:text-amber-400" />
                        MVP: {mvp.firstName} {mvp.lastName}
                      </Badge>
                    )}
                  </div>

                  {/* Wynik meczu */}
                  <div className="flex flex-wrap items-center gap-2 sm:gap-3">
                    {match.teams.map((team, idx) => (
                      <div key={idx} className="flex items-center gap-2">
                        {idx > 0 && (
                          <span className="font-heading text-muted-foreground font-bold">:</span>
                        )}
                        <div className="inline-flex items-center gap-2.5 px-3 py-1.5 rounded-lg bg-slate-100/80 dark:bg-[#050A1F]/65 border border-[#CBD5E1]/80 dark:border-[#1E2E68]">
                          <span
                            className="w-2.5 h-2.5 rounded-full shrink-0"
                            style={{ backgroundColor: team.color }}
                          />
                          <span className="text-sm font-semibold text-foreground">{team.name}</span>
                          <span className="font-heading text-xl sm:text-2xl font-extrabold tabular-nums text-[#1D4ED8] dark:text-[#38BDF8]">
                            {match.score[idx] ?? 0}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>

                  {match.notes && (
                    <p className="text-xs text-muted-foreground italic truncate max-w-2xl">
                      „{match.notes}”
                    </p>
                  )}
                </div>

                <div className="flex flex-wrap sm:flex-nowrap items-center gap-2 w-full lg:w-auto shrink-0">
                  <Button
                    size="sm"
                    variant="secondary"
                    onClick={() => onView(match)}
                    className="flex-1 sm:flex-none"
                  >
                    <Eye className="w-3.5 h-3.5" />
                    Szczegóły
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => onEdit(match)}
                    className="flex-1 sm:flex-none"
                  >
                    <Edit2 className="w-3.5 h-3.5" />
                    Edytuj
                  </Button>
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => setDeleteTarget(match)}
                    aria-label="Usuń mecz"
                  >
                    <Trash2 className="w-4 h-4 text-rose-500" />
                  </Button>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={() => {
          if (deleteTarget) onDelete(deleteTarget.id);
        }}
        title="Usuń mecz"
        message="Czy na pewno chcesz usunąć ten mecz z historii? Statystyki zawodników zostaną automatycznie przeliczone."
        confirmLabel="Usuń mecz"
      />
    </>
  );
}
