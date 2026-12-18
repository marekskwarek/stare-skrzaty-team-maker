import { useEffect, useMemo, useState } from 'react';
import { CalendarPlus } from 'lucide-react';
import { MatchDetails } from '../components/matches/MatchDetails';
import { MatchForm } from '../components/matches/MatchForm';
import { MatchList } from '../components/matches/MatchList';
import { Button } from '../components/ui/Button';
import { sortMatchesDesc } from '../lib/stats';
import { useData } from '../store/DataContext';
import type { Match, PendingMatchDraft } from '../types';

const SELECT_CLASS =
  'w-full sm:w-auto min-h-[44px] sm:min-h-[40px] px-3.5 py-2 text-sm rounded-lg border border-outline-variant/60 bg-surface-lowest text-foreground focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary';

/**
 * Strona historii meczów z możliwością dodawania, edycji, przeglądania szczegółów i filtrowania.
 */
export function Matches() {
  const {
    data,
    addMatch,
    updateMatch,
    deleteMatch,
    pendingMatchDraft,
    setPendingMatchDraft,
  } = useData();

  const [seasonFilter, setSeasonFilter] = useState<'ALL' | string>('ALL');
  const [venueFilter, setVenueFilter] = useState<'ALL' | string>('ALL');
  const [formOpen, setFormOpen] = useState(false);
  const [editingMatch, setEditingMatch] = useState<Match | null>(null);
  const [activeDraft, setActiveDraft] = useState<PendingMatchDraft | null>(null);
  const [viewingMatch, setViewingMatch] = useState<Match | null>(null);

  // Jeśli użytkownik przeszedł ze strony losowania ("Zapisz jako mecz"), otwórz formularz ze składami
  useEffect(() => {
    if (pendingMatchDraft) {
      setEditingMatch(null);
      setActiveDraft(pendingMatchDraft);
      setFormOpen(true);
      setPendingMatchDraft(null);
    }
  }, [pendingMatchDraft, setPendingMatchDraft]);

  const filteredMatches = useMemo(() => {
    return sortMatchesDesc(data.matches).filter((m) => {
      if (seasonFilter !== 'ALL' && m.seasonId !== seasonFilter) return false;
      if (venueFilter !== 'ALL' && m.venueId !== venueFilter) return false;
      return true;
    });
  }, [data.matches, seasonFilter, venueFilter]);

  const handleOpenNew = () => {
    setEditingMatch(null);
    setActiveDraft(null);
    setFormOpen(true);
  };

  const handleOpenEdit = (match: Match) => {
    setEditingMatch(match);
    setActiveDraft(null);
    setFormOpen(true);
  };

  const handleSubmit = (payload: Omit<Match, 'id'>) => {
    if (editingMatch) {
      updateMatch({ ...payload, id: editingMatch.id });
    } else {
      addMatch(payload);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="font-heading text-2xl md:text-3xl font-extrabold uppercase tracking-wide text-foreground">
            Historia meczów
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            Zapisuj wyniki, składy drużyn, boiska oraz MVP spotkań — wygrane są automatycznie zliczane dla każdego zawodnika.
          </p>
        </div>
        <Button variant="primary" onClick={handleOpenNew} className="w-full sm:w-auto min-h-[44px]">
          <CalendarPlus className="w-4 h-4" />
          Dodaj mecz
        </Button>
      </div>

      {/* Filtry */}
      <div className="flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-2.5">
        <select
          value={seasonFilter}
          onChange={(e) => setSeasonFilter(e.target.value)}
          className={SELECT_CLASS}
        >
          <option value="ALL">Wszystkie sezony</option>
          {data.seasons.map((s) => (
            <option key={s.id} value={s.id}>
              {s.name} {s.archived ? '(archiwum)' : ''}
            </option>
          ))}
        </select>

        <select
          value={venueFilter}
          onChange={(e) => setVenueFilter(e.target.value)}
          className={SELECT_CLASS}
        >
          <option value="ALL">Wszystkie boiska</option>
          {data.venues.map((v) => (
            <option key={v.id} value={v.id}>
              {v.name}
            </option>
          ))}
        </select>
      </div>

      <MatchList
        matches={filteredMatches}
        players={data.players}
        venues={data.venues}
        seasons={data.seasons}
        onView={setViewingMatch}
        onEdit={handleOpenEdit}
        onDelete={deleteMatch}
      />

      <MatchForm
        open={formOpen}
        onClose={() => {
          setFormOpen(false);
          setActiveDraft(null);
        }}
        onSubmit={handleSubmit}
        players={data.players}
        venues={data.venues}
        seasons={data.seasons}
        currentSeasonId={data.currentSeasonId}
        initialMatch={editingMatch}
        draft={activeDraft}
      />

      <MatchDetails
        match={viewingMatch}
        onClose={() => setViewingMatch(null)}
        players={data.players}
        venues={data.venues}
        seasons={data.seasons}
      />
    </div>
  );
}
