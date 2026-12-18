import { useEffect, useMemo, useState, type FormEvent } from 'react';
import { DEFAULT_TEAM_PRESETS } from '../../lib/teamBalancer';
import type {
  Match,
  MatchTeam,
  PendingMatchDraft,
  Player,
  Season,
  Venue,
} from '../../types';
import { Button } from '../ui/Button';
import { Modal } from '../ui/Modal';

interface MatchFormProps {
  open: boolean;
  onClose: () => void;
  onSubmit: (data: Omit<Match, 'id'>) => void;
  players: Player[];
  venues: Venue[];
  seasons: Season[];
  currentSeasonId: string;
  initialMatch?: Match | null;
  draft?: PendingMatchDraft | null;
}

const INPUT_CLASS =
  'w-full min-w-0 min-h-[44px] sm:min-h-[40px] px-3 py-2 text-sm rounded-lg border border-outline-variant/60 bg-surface-lowest text-foreground placeholder:text-muted-foreground/60 focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary';

const LABEL_CLASS =
  'block text-[11px] font-semibold uppercase tracking-wider text-muted-foreground mb-1.5';

function nowLocalDateTime(): string {
  const now = new Date();
  const offset = now.getTimezoneOffset() * 60000;
  return new Date(now.getTime() - offset).toISOString().slice(0, 16);
}

/**
 * Responsywny formularz dodawania i edycji meczu wraz ze składami, wynikiem, boiskiem i MVP.
 * Wygrane są automatycznie doliczane każdemu zawodnikowi zwycięskiej drużyny.
 */
export function MatchForm({
  open,
  onClose,
  onSubmit,
  players,
  venues,
  seasons,
  currentSeasonId,
  initialMatch,
  draft,
}: MatchFormProps) {
  const [dateTime, setDateTime] = useState(nowLocalDateTime);
  const [seasonId, setSeasonId] = useState(currentSeasonId);
  const [venueId, setVenueId] = useState('');
  const [teams, setTeams] = useState<MatchTeam[]>([]);
  const [scoreInputs, setScoreInputs] = useState<number[]>([0, 0]);
  const [mvpId, setMvpId] = useState('');
  const [notes, setNotes] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (!open) return;

    if (initialMatch) {
      setDateTime(initialMatch.dateTime.slice(0, 16));
      setSeasonId(initialMatch.seasonId);
      setVenueId(initialMatch.venueId ?? '');
      setTeams(initialMatch.teams.map((t) => ({ ...t, playerIds: [...t.playerIds] })));
      setScoreInputs([...initialMatch.score]);
      setMvpId(initialMatch.mvpId ?? '');
      setNotes(initialMatch.notes ?? '');
    } else if (draft) {
      setDateTime(nowLocalDateTime());
      setSeasonId(currentSeasonId);
      setVenueId(venues[0]?.id ?? '');
      setTeams(draft.teams.map((t) => ({ ...t, playerIds: [...t.playerIds] })));
      setScoreInputs(draft.teams.map(() => 0));
      setMvpId('');
      setNotes('');
    } else {
      setDateTime(nowLocalDateTime());
      setSeasonId(currentSeasonId);
      setVenueId(venues[0]?.id ?? '');
      setTeams([
        { name: DEFAULT_TEAM_PRESETS[0].name, color: DEFAULT_TEAM_PRESETS[0].color, playerIds: [] },
        { name: DEFAULT_TEAM_PRESETS[1].name, color: DEFAULT_TEAM_PRESETS[1].color, playerIds: [] },
      ]);
      setScoreInputs([0, 0]);
      setMvpId('');
      setNotes('');
    }
    setError('');
  }, [open, initialMatch, draft, currentSeasonId, venues]);

  const playerMap = useMemo(() => new Map(players.map((p) => [p.id, p])), [players]);

  const assignedSet = useMemo(() => {
    const s = new Set<string>();
    teams.forEach((t) => t.playerIds.forEach((id) => s.add(id)));
    return s;
  }, [teams]);

  const handleTeamCountChange = (nextCount: number) => {
    setTeams((prev) => {
      const next: MatchTeam[] = [];
      for (let i = 0; i < nextCount; i++) {
        if (prev[i]) {
          next.push(prev[i]);
        } else {
          const preset = DEFAULT_TEAM_PRESETS[i] ?? { name: `Drużyna ${i + 1}`, color: '#38BDF8' };
          next.push({ name: preset.name, color: preset.color, playerIds: [] });
        }
      }
      return next;
    });
    setScoreInputs((prev) => Array.from({ length: nextCount }, (_, idx) => prev[idx] ?? 0));
  };

  const addPlayerToTeam = (teamIdx: number, playerId: string) => {
    if (!playerId) return;
    setTeams((prev) =>
      prev.map((team, idx) => {
        const cleaned = team.playerIds.filter((id) => id !== playerId);
        return idx === teamIdx
          ? { ...team, playerIds: [...cleaned, playerId] }
          : { ...team, playerIds: cleaned };
      }),
    );
  };

  const removePlayerFromTeam = (teamIdx: number, playerId: string) => {
    setTeams((prev) =>
      prev.map((team, idx) =>
        idx === teamIdx ? { ...team, playerIds: team.playerIds.filter((id) => id !== playerId) } : team,
      ),
    );
  };

  const participants = useMemo(() => {
    const ids = Array.from(assignedSet);
    return ids.map((id) => playerMap.get(id)).filter((p): p is Player => Boolean(p));
  }, [assignedSet, playerMap]);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!dateTime) {
      setError('Wybierz datę i godzinę meczu.');
      return;
    }
    const nonEmptyTeams = teams.filter((t) => t.playerIds.length > 0);
    if (nonEmptyTeams.length < 2) {
      setError('Przypisz zawodników do co najmniej dwóch drużyn.');
      return;
    }

    onSubmit({
      seasonId: seasonId || currentSeasonId,
      dateTime,
      venueId: venueId || undefined,
      teams,
      score: scoreInputs.map((s) => Math.max(0, Number(s) || 0)),
      goals: [],
      mvpId: mvpId || undefined,
      notes: notes.trim() || undefined,
    });
    onClose();
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={initialMatch ? 'Edytuj mecz' : 'Zapisz nowy mecz'}
      size="xl"
    >
      <form onSubmit={handleSubmit} className="space-y-5">
        {error && (
          <div className="p-3 rounded-lg bg-danger-container border border-danger/35 text-xs text-danger-on-container">
            {error}
          </div>
        )}

        {/* Podstawowe dane meczu */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          <div className="min-w-0">
            <label className={LABEL_CLASS}>Data i godzina *</label>
            <input
              type="datetime-local"
              value={dateTime}
              onChange={(e) => setDateTime(e.target.value)}
              className={`${INPUT_CLASS} tabular-nums`}
              required
            />
          </div>

          <div className="min-w-0">
            <label className={LABEL_CLASS}>Boisko / miejsce</label>
            <select
              value={venueId}
              onChange={(e) => setVenueId(e.target.value)}
              className={INPUT_CLASS}
            >
              <option value="">-- Nie wybrano --</option>
              {venues.map((v) => (
                <option key={v.id} value={v.id}>
                  {v.name}
                </option>
              ))}
            </select>
          </div>

          <div className="min-w-0">
            <label className={LABEL_CLASS}>Sezon</label>
            <select
              value={seasonId}
              onChange={(e) => setSeasonId(e.target.value)}
              className={INPUT_CLASS}
            >
              {seasons.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name} {s.archived ? '(archiwum)' : ''}
                </option>
              ))}
            </select>
          </div>

          <div className="min-w-0">
            <label className={LABEL_CLASS}>Liczba drużyn</label>
            <select
              value={teams.length}
              onChange={(e) => handleTeamCountChange(Number(e.target.value))}
              className={INPUT_CLASS}
            >
              <option value={2}>2 drużyny</option>
              <option value={3}>3 drużyny</option>
              <option value={4}>4 drużyny</option>
            </select>
          </div>
        </div>

        {/* Składy i wynik */}
        <div className="space-y-3">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <h4 className="font-heading text-sm font-bold uppercase tracking-widest text-foreground">
              Składy drużyn i końcowy wynik
            </h4>
            <p className="text-xs text-muted-foreground">
              Wygrana drużyny automatycznie dolicza +1 wygraną każdemu z jej zawodników.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {teams.map((team, tIdx) => {
              const unassigned = players.filter((p) => !assignedSet.has(p.id));
              return (
                <div
                  key={tIdx}
                  className="rounded-xl border border-outline-variant/60 bg-surface-container/50 dark:bg-surface-lowest/60 p-3.5 space-y-2.5 min-w-0"
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2 flex-1 min-w-0">
                      <span
                        className="w-3.5 h-3.5 rounded-full shrink-0"
                        style={{ backgroundColor: team.color }}
                      />
                      <input
                        type="text"
                        value={team.name}
                        onChange={(e) =>
                          setTeams((prev) =>
                            prev.map((t, i) => (i === tIdx ? { ...t, name: e.target.value } : t)),
                          )
                        }
                        className="w-full min-w-0 min-h-[40px] px-2.5 py-1 text-sm font-semibold rounded-lg border border-outline-variant/60 bg-surface-lowest text-foreground focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary"
                      />
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0">
                      <span className="text-xs font-medium text-muted-foreground">Wynik:</span>
                      <input
                        type="number"
                        min={0}
                        max={99}
                        value={scoreInputs[tIdx] ?? 0}
                        onChange={(e) =>
                          setScoreInputs((prev) =>
                            prev.map((val, i) =>
                              i === tIdx ? Math.max(0, Number(e.target.value)) : val,
                            ),
                          )
                        }
                        className="w-16 min-h-[40px] px-2 py-1 text-center font-heading text-lg font-extrabold tabular-nums rounded-lg border border-primary bg-surface-lowest text-foreground focus:outline-none focus:ring-1 focus:ring-primary"
                      />
                    </div>
                  </div>

                  <select
                    value=""
                    onChange={(e) => addPlayerToTeam(tIdx, e.target.value)}
                    className="w-full min-h-[44px] sm:min-h-[38px] px-2.5 py-1.5 text-xs rounded-lg border border-outline-variant/60 bg-surface-lowest text-foreground focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary"
                  >
                    <option value="">+ Dodaj zawodnika do drużyny ({team.name})</option>
                    {unassigned.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.firstName} {p.lastName} („{p.nickname}”)
                      </option>
                    ))}
                  </select>

                  <div className="flex flex-wrap gap-1.5 min-h-[2rem]">
                    {team.playerIds.length === 0 ? (
                      <span className="text-xs text-muted-foreground italic">
                        Brak przypisanych graczy
                      </span>
                    ) : (
                      team.playerIds.map((pid) => {
                        const p = playerMap.get(pid);
                        return (
                          <span
                            key={pid}
                            className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs bg-surface-lowest border border-outline-variant/60 text-foreground"
                          >
                            <span>{p ? `${p.firstName} ${p.lastName}` : 'Usunięty'}</span>
                            <button
                              type="button"
                              onClick={() => removePlayerFromTeam(tIdx, pid)}
                              className="text-muted-foreground hover:text-rose-500 px-1 font-bold"
                              aria-label="Usuń ze składu"
                            >
                              ×
                            </button>
                          </span>
                        );
                      })
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* MVP i notatki */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div className="min-w-0">
            <label className={LABEL_CLASS}>MVP meczu</label>
            <select value={mvpId} onChange={(e) => setMvpId(e.target.value)} className={INPUT_CLASS}>
              <option value="">-- Brak / nie wybrano --</option>
              {(participants.length > 0 ? participants : players).map((p) => (
                <option key={p.id} value={p.id}>
                  {p.firstName} {p.lastName} („{p.nickname}”)
                </option>
              ))}
            </select>
          </div>
          <div className="min-w-0">
            <label className={LABEL_CLASS}>Notatki z meczu</label>
            <input
              type="text"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="np. Zacięta końcówka, dobra gra bramkarzy..."
              className={INPUT_CLASS}
            />
          </div>
        </div>

        <div className="pt-3 flex flex-col-reverse sm:flex-row sm:justify-end gap-2.5 border-t border-outline-variant/45">
          <Button variant="outline" onClick={onClose} className="w-full sm:w-auto min-h-[44px]">
            Anuluj
          </Button>
          <Button type="submit" variant="primary" className="w-full sm:w-auto min-h-[44px]">
            {initialMatch ? 'Zapisz zmiany' : 'Zapisz mecz'}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
