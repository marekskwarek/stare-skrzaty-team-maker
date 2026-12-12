import { useEffect, useMemo, useState, type FormEvent } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { DEFAULT_TEAM_PRESETS } from '../../lib/teamBalancer';
import type {
  Goal,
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
  'w-full min-w-0 min-h-[44px] sm:min-h-[40px] px-3 py-2 text-sm rounded-lg border border-[#CBD5E1] dark:border-[#1E2E68] bg-white dark:bg-[#050A1F]/70 text-foreground placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-[#38BDF8]';

const LABEL_CLASS =
  'block text-[11px] font-semibold uppercase tracking-wider text-muted-foreground mb-1.5';

function nowLocalDateTime(): string {
  const now = new Date();
  const offset = now.getTimezoneOffset() * 60000;
  return new Date(now.getTime() - offset).toISOString().slice(0, 16);
}

function countGoalsByTeam(goals: Goal[], teamCount: number): number[] {
  const counts = Array.from({ length: teamCount }, () => 0);
  for (const g of goals) {
    if (g.teamIndex >= 0 && g.teamIndex < teamCount) {
      counts[g.teamIndex] += 1;
    }
  }
  return counts;
}

/**
 * Responsywny formularz dodawania i edycji meczu wraz ze składami, golami, asystami, boiskiem i MVP.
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
  const [goals, setGoals] = useState<Goal[]>([]);
  const [manualScore, setManualScore] = useState(false);
  const [scoreInputs, setScoreInputs] = useState<number[]>([0, 0]);
  const [mvpId, setMvpId] = useState('');
  const [notes, setNotes] = useState('');
  const [error, setError] = useState('');

  // Stan formularza dodawania nowego gola
  const [goalTeamIdx, setGoalTeamIdx] = useState(0);
  const [goalScorerId, setGoalScorerId] = useState('');
  const [goalAssistId, setGoalAssistId] = useState('');

  useEffect(() => {
    if (!open) return;

    if (initialMatch) {
      setDateTime(initialMatch.dateTime.slice(0, 16));
      setSeasonId(initialMatch.seasonId);
      setVenueId(initialMatch.venueId ?? '');
      setTeams(initialMatch.teams.map((t) => ({ ...t, playerIds: [...t.playerIds] })));
      setGoals(initialMatch.goals.map((g) => ({ ...g })));
      const auto = countGoalsByTeam(initialMatch.goals, initialMatch.teams.length);
      const differs = auto.some((v, idx) => v !== (initialMatch.score[idx] ?? 0));
      setManualScore(differs);
      setScoreInputs([...initialMatch.score]);
      setMvpId(initialMatch.mvpId ?? '');
      setNotes(initialMatch.notes ?? '');
    } else if (draft) {
      setDateTime(nowLocalDateTime());
      setSeasonId(currentSeasonId);
      setVenueId(venues[0]?.id ?? '');
      setTeams(draft.teams.map((t) => ({ ...t, playerIds: [...t.playerIds] })));
      setGoals([]);
      setManualScore(false);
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
      setGoals([]);
      setManualScore(false);
      setScoreInputs([0, 0]);
      setMvpId('');
      setNotes('');
    }
    setGoalTeamIdx(0);
    setGoalScorerId('');
    setGoalAssistId('');
    setError('');
  }, [open, initialMatch, draft, currentSeasonId, venues]);

  const playerMap = useMemo(() => new Map(players.map((p) => [p.id, p])), [players]);

  const assignedSet = useMemo(() => {
    const s = new Set<string>();
    teams.forEach((t) => t.playerIds.forEach((id) => s.add(id)));
    return s;
  }, [teams]);

  const autoScores = useMemo(() => countGoalsByTeam(goals, teams.length), [goals, teams.length]);
  const effectiveScores = manualScore ? scoreInputs : autoScores;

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
    setGoals((prev) => prev.filter((g) => g.teamIndex < nextCount));
    setScoreInputs((prev) => Array.from({ length: nextCount }, (_, idx) => prev[idx] ?? 0));
    if (goalTeamIdx >= nextCount) setGoalTeamIdx(0);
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

  const handleAddGoal = () => {
    if (!goalScorerId) return;
    const newGoal: Goal = {
      id: crypto.randomUUID(),
      teamIndex: goalTeamIdx,
      scorerId: goalScorerId,
      assistId: goalAssistId && goalAssistId !== goalScorerId ? goalAssistId : undefined,
    };
    setGoals((prev) => [...prev, newGoal]);
    setGoalScorerId('');
    setGoalAssistId('');
  };

  const handleRemoveGoal = (goalId: string) => {
    setGoals((prev) => prev.filter((g) => g.id !== goalId));
  };

  const participants = useMemo(() => {
    const ids = Array.from(assignedSet);
    return ids.map((id) => playerMap.get(id)).filter((p): p is Player => Boolean(p));
  }, [assignedSet, playerMap]);

  const teamForGoal = teams[goalTeamIdx];
  const goalTeamPlayers = useMemo(() => {
    if (!teamForGoal || teamForGoal.playerIds.length === 0) return players;
    return teamForGoal.playerIds
      .map((id) => playerMap.get(id))
      .filter((p): p is Player => Boolean(p));
  }, [teamForGoal, players, playerMap]);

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
      score: effectiveScores.map((s) => Math.max(0, Number(s) || 0)),
      goals,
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
          <div className="p-3 rounded-lg bg-rose-500/10 border border-rose-500/35 text-xs text-rose-600 dark:text-rose-300">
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
            <h4 className="font-heading text-xs font-bold uppercase tracking-widest text-foreground">
              Składy drużyn i wynik
            </h4>
            <label className="flex items-center gap-2.5 min-h-[40px] px-3 py-1.5 rounded-lg border border-[#CBD5E1]/80 dark:border-[#1E2E68] bg-slate-50/70 dark:bg-[#050A1F]/50 text-xs text-muted-foreground cursor-pointer select-none">
              <input
                type="checkbox"
                checked={manualScore}
                onChange={(e) => {
                  const checked = e.target.checked;
                  setManualScore(checked);
                  if (checked) {
                    setScoreInputs([...autoScores]);
                  }
                }}
                className="w-4 h-4 rounded accent-[#2563EB] dark:accent-[#38BDF8]"
              />
              Wpisz wynik ręcznie (domyślnie liczony z goli)
            </label>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {teams.map((team, tIdx) => {
              const unassigned = players.filter((p) => !assignedSet.has(p.id));
              return (
                <div
                  key={tIdx}
                  className="rounded-xl border border-[#CBD5E1] dark:border-[#1E2E68] bg-slate-50/70 dark:bg-[#050A1F]/55 p-3.5 space-y-2.5 min-w-0"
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
                        className="w-full min-w-0 min-h-[40px] px-2.5 py-1 text-sm font-semibold rounded-lg border border-[#CBD5E1] dark:border-[#1E2E68] bg-white dark:bg-[#0B1333]/85 text-foreground focus:outline-none focus:ring-2 focus:ring-[#38BDF8]"
                      />
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0">
                      <span className="text-xs text-muted-foreground">Gole:</span>
                      {manualScore ? (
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
                          className="w-16 min-h-[40px] px-2 py-1 text-center font-heading text-base font-extrabold tabular-nums rounded-lg border border-[#1D4ED8] dark:border-[#38BDF8] bg-white dark:bg-[#0B1333] text-foreground focus:outline-none focus:ring-2 focus:ring-[#38BDF8]"
                        />
                      ) : (
                        <span className="min-w-[44px] min-h-[40px] inline-flex items-center justify-center px-2 font-heading text-base font-extrabold tabular-nums rounded-lg bg-blue-600/15 text-[#1D4ED8] dark:bg-[#38BDF8]/15 dark:text-[#38BDF8] border border-blue-500/30 dark:border-[#38BDF8]/35">
                          {autoScores[tIdx] ?? 0}
                        </span>
                      )}
                    </div>
                  </div>

                  <select
                    value=""
                    onChange={(e) => addPlayerToTeam(tIdx, e.target.value)}
                    className="w-full min-h-[44px] sm:min-h-[38px] px-2.5 py-1.5 text-xs rounded-lg border border-[#CBD5E1] dark:border-[#1E2E68] bg-white dark:bg-[#0B1333]/85 text-foreground focus:outline-none focus:ring-2 focus:ring-[#38BDF8]"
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
                            className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs bg-white dark:bg-[#0B1333] border border-[#CBD5E1] dark:border-[#1E2E68] text-foreground"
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

        {/* Bramki i asysty */}
        <div className="rounded-xl border border-[#CBD5E1] dark:border-[#1E2E68] bg-slate-50/50 dark:bg-[#050A1F]/40 p-3.5 sm:p-4 space-y-3">
          <h4 className="font-heading text-xs font-bold uppercase tracking-widest text-foreground">
            Strzelcy bramek i asysty
          </h4>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
            <select
              value={goalTeamIdx}
              onChange={(e) => {
                setGoalTeamIdx(Number(e.target.value));
                setGoalScorerId('');
                setGoalAssistId('');
              }}
              className="w-full min-h-[44px] sm:min-h-[40px] px-3 py-2 text-xs rounded-lg border border-[#CBD5E1] dark:border-[#1E2E68] bg-white dark:bg-[#0B1333]/85 text-foreground focus:outline-none focus:ring-2 focus:ring-[#38BDF8]"
            >
              {teams.map((t, idx) => (
                <option key={idx} value={idx}>
                  {t.name}
                </option>
              ))}
            </select>

            <select
              value={goalScorerId}
              onChange={(e) => setGoalScorerId(e.target.value)}
              className="w-full min-h-[44px] sm:min-h-[40px] px-3 py-2 text-xs rounded-lg border border-[#CBD5E1] dark:border-[#1E2E68] bg-white dark:bg-[#0B1333]/85 text-foreground focus:outline-none focus:ring-2 focus:ring-[#38BDF8]"
            >
              <option value="">-- Strzelec bramki --</option>
              {goalTeamPlayers.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.firstName} {p.lastName} („{p.nickname}”)
                </option>
              ))}
            </select>

            <select
              value={goalAssistId}
              onChange={(e) => setGoalAssistId(e.target.value)}
              className="w-full min-h-[44px] sm:min-h-[40px] px-3 py-2 text-xs rounded-lg border border-[#CBD5E1] dark:border-[#1E2E68] bg-white dark:bg-[#0B1333]/85 text-foreground focus:outline-none focus:ring-2 focus:ring-[#38BDF8]"
            >
              <option value="">-- Asysta (opcjonalnie) --</option>
              {goalTeamPlayers
                .filter((p) => p.id !== goalScorerId)
                .map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.firstName} {p.lastName} („{p.nickname}”)
                  </option>
                ))}
            </select>

            <Button
              type="button"
              variant="secondary"
              size="sm"
              onClick={handleAddGoal}
              disabled={!goalScorerId}
              className="w-full min-h-[44px] sm:min-h-[40px]"
            >
              <Plus className="w-4 h-4" />
              Dodaj bramkę
            </Button>
          </div>

          {goals.length > 0 && (
            <div className="flex flex-wrap gap-2 pt-1">
              {goals.map((g, idx) => {
                const team = teams[g.teamIndex];
                const scorer = playerMap.get(g.scorerId);
                const assist = g.assistId ? playerMap.get(g.assistId) : undefined;
                return (
                  <div
                    key={g.id}
                    className="inline-flex items-center gap-2 px-2.5 py-1.5 rounded-lg text-xs bg-white dark:bg-[#0B1333] border border-[#CBD5E1] dark:border-[#1E2E68] text-foreground"
                  >
                    <span
                      className="w-2.5 h-2.5 rounded-full shrink-0"
                      style={{ backgroundColor: team?.color ?? '#38BDF8' }}
                    />
                    <span className="tabular-nums">
                      <strong>{idx + 1}.</strong>{' '}
                      {scorer ? `${scorer.firstName} ${scorer.lastName}` : 'Usunięty'}
                      {assist ? ` (as. ${assist.firstName} ${assist.lastName})` : ''}
                    </span>
                    <button
                      type="button"
                      onClick={() => handleRemoveGoal(g.id)}
                      className="text-muted-foreground hover:text-rose-500 p-0.5"
                      aria-label="Usuń bramkę"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                );
              })}
            </div>
          )}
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

        <div className="pt-3 flex flex-col-reverse sm:flex-row sm:justify-end gap-2.5 border-t border-[#CBD5E1]/70 dark:border-[#1E2E68]">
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
