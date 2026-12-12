import { useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { Archive, BarChart3, CheckCircle2, Trophy } from 'lucide-react';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { Modal } from '../components/ui/Modal';
import { useData } from '../store/DataContext';

/**
 * Strona zarządzania sezonami i archiwum historycznych rozgrywek.
 */
export function Seasons() {
  const { data, archiveCurrentSeason } = useData();
  const [archiveModalOpen, setArchiveModalOpen] = useState(false);
  const [newSeasonName, setNewSeasonName] = useState(`Sezon ${new Date().getFullYear() + 1}`);

  const currentSeason = data.seasons.find((s) => s.id === data.currentSeasonId);

  const handleArchiveSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!newSeasonName.trim()) return;
    archiveCurrentSeason(newSeasonName.trim());
    setArchiveModalOpen(false);
  };

  const orderedSeasons = [...data.seasons].reverse();

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="font-heading text-2xl md:text-3xl font-extrabold uppercase tracking-wide text-foreground">
            Archiwum sezonów
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            Zamykaj zakończone rozgrywki i przeglądaj statystyki archiwalnych sezonów.
          </p>
        </div>

        <Button
          variant="primary"
          className="w-full sm:w-auto min-h-[44px]"
          onClick={() => {
            setNewSeasonName(`Sezon ${new Date().getFullYear() + 1}`);
            setArchiveModalOpen(true);
          }}
        >
          <Archive className="w-4 h-4" />
          Zakończ i zarchiwizuj bieżący sezon
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {orderedSeasons.map((season) => {
          const isCurrent = season.id === data.currentSeasonId && !season.archived;
          const matchCount = data.matches.filter((m) => m.seasonId === season.id).length;
          const totalGoals = data.matches
            .filter((m) => m.seasonId === season.id)
            .reduce((acc, m) => acc + m.score.reduce((s, v) => s + v, 0), 0);

          return (
            <Card
              key={season.id}
              className={isCurrent ? 'border-blue-500/40 dark:border-[#38BDF8]/40' : ''}
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <div
                    className={`p-2.5 rounded-lg border shrink-0 ${
                      isCurrent
                        ? 'bg-amber-500/15 text-amber-600 dark:text-amber-400 border-amber-500/35'
                        : 'bg-slate-500/10 text-muted-foreground border-[#CBD5E1] dark:border-[#1E2E68]'
                    }`}
                  >
                    <Trophy className="w-5 h-5" />
                  </div>
                  <div className="min-w-0">
                    <h3 className="font-heading font-bold text-foreground truncate">{season.name}</h3>
                    <p className="text-xs text-muted-foreground tabular-nums mt-0.5">
                      Start: {season.startDate}
                      {season.endDate ? ` • Koniec: ${season.endDate}` : ''}
                    </p>
                  </div>
                </div>

                {isCurrent ? (
                  <Badge color="green" className="gap-1 shrink-0">
                    <CheckCircle2 className="w-3 h-3" />
                    Aktywny
                  </Badge>
                ) : (
                  <Badge color="slate" className="shrink-0">
                    Archiwum
                  </Badge>
                )}
              </div>

              <div className="mt-4 pt-3 border-t border-[#CBD5E1]/70 dark:border-[#1E2E68] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="text-xs text-muted-foreground space-x-4 tabular-nums">
                  <span>
                    Mecze: <strong className="text-foreground">{matchCount}</strong>
                  </span>
                  <span>
                    Bramki: <strong className="text-foreground">{totalGoals}</strong>
                  </span>
                </div>

                <Link
                  to={`/statystyki?season=${encodeURIComponent(season.id)}`}
                  className="w-full sm:w-auto"
                >
                  <Button size="sm" variant="secondary" className="w-full sm:w-auto min-h-[40px]">
                    <BarChart3 className="w-3.5 h-3.5" />
                    Zobacz statystyki
                  </Button>
                </Link>
              </div>
            </Card>
          );
        })}
      </div>

      <Modal
        open={archiveModalOpen}
        onClose={() => setArchiveModalOpen(false)}
        title="Zakończ i zarchiwizuj bieżący sezon"
        size="md"
      >
        <form onSubmit={handleArchiveSubmit} className="space-y-4">
          <p className="text-sm text-muted-foreground leading-relaxed">
            Obecny sezon <strong className="text-foreground">{currentSeason?.name}</strong> zostanie
            przeniesiony do archiwum z dzisiejszą datą zakończenia, a wszystkie nowe mecze będą
            zapisywane w nowym sezonie.
          </p>

          <div>
            <label className="block text-[11px] font-semibold uppercase tracking-wider text-muted-foreground mb-1.5">
              Nazwa nowego sezonu *
            </label>
            <input
              type="text"
              value={newSeasonName}
              onChange={(e) => setNewSeasonName(e.target.value)}
              placeholder="np. Sezon Wiosna 2027"
              className="w-full min-h-[44px] sm:min-h-[40px] px-3 py-2 text-sm rounded-lg border border-[#CBD5E1] dark:border-[#1E2E68] bg-white dark:bg-[#050A1F]/70 text-foreground placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-[#38BDF8]"
              required
            />
          </div>

          <div className="pt-3 flex flex-col-reverse sm:flex-row sm:justify-end gap-2.5 border-t border-[#CBD5E1]/70 dark:border-[#1E2E68]">
            <Button
              variant="outline"
              onClick={() => setArchiveModalOpen(false)}
              className="w-full sm:w-auto min-h-[44px]"
            >
              Anuluj
            </Button>
            <Button type="submit" variant="primary" className="w-full sm:w-auto min-h-[44px]">
              Zarchiwizuj i utwórz nowy
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
