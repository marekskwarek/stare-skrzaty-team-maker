import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { CalendarPlus, RefreshCw } from 'lucide-react';
import { DrawSettings } from '../components/draw/DrawSettings';
import { TeamCard } from '../components/draw/TeamCard';
import { TeamBalanceBar } from '../components/football';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { drawTeams } from '../lib/teamBalancer';
import { useData } from '../store/DataContext';
import type { DrawMode, DrawResult } from '../types';

/**
 * Strona losowania i automatycznego wyrównywania drużyn (2, 3 lub 4 zespoły).
 */
export function Draw() {
  const { data, setPendingMatchDraft } = useData();
  const navigate = useNavigate();

  const [selectedIds, setSelectedIds] = useState<string[]>(() =>
    data.players.filter((p) => p.active).map((p) => p.id),
  );
  const [teamCount, setTeamCount] = useState<2 | 3 | 4>(2);
  const [mode, setMode] = useState<DrawMode>('random');
  const [result, setResult] = useState<DrawResult | null>(null);

  // Synchronizuj wybrane ID, jeśli usunięto zawodnika z listy
  useEffect(() => {
    const validIds = new Set(data.players.map((p) => p.id));
    setSelectedIds((prev) => prev.filter((id) => validIds.has(id)));
  }, [data.players]);

  const handleDraw = () => {
    const selectedPlayers = data.players.filter((p) => selectedIds.includes(p.id));
    if (selectedPlayers.length < teamCount) return;
    const drawResult = drawTeams(selectedPlayers, teamCount, mode);
    setResult(drawResult);
  };

  const handleSaveAsMatch = () => {
    if (!result) return;
    setPendingMatchDraft({
      teams: result.teams.map((t) => ({
        name: t.name,
        color: t.color,
        playerIds: t.players.map((p) => p.id),
      })),
    });
    navigate('/mecze');
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-heading text-2xl md:text-3xl font-extrabold uppercase tracking-wide text-foreground">
          Losowanie drużyn
        </h1>
        <p className="text-sm text-muted-foreground mt-1">
          Zaznacz obecnych zawodników i wygeneruj sprawiedliwe składy z automatycznym podziałem bramkarzy.
        </p>
      </div>

      <DrawSettings
        players={data.players}
        selectedIds={selectedIds}
        onChangeSelectedIds={setSelectedIds}
        teamCount={teamCount}
        onChangeTeamCount={setTeamCount}
        mode={mode}
        onChangeMode={setMode}
        onDraw={handleDraw}
      />

      {result && (
        <div className="space-y-5">
          {/* Pasek jakości zbalansowania */}
          <Card>
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
              <TeamBalanceBar
                balancePct={result.balancePct}
                diffPct={result.diffPct}
                className="flex-1 w-full"
              />

              <div className="flex flex-col sm:flex-row gap-2.5 w-full lg:w-auto shrink-0">
                <Button variant="outline" onClick={handleDraw} className="w-full sm:w-auto min-h-[44px]">
                  <RefreshCw className="w-4 h-4" />
                  Losuj ponownie
                </Button>
                <Button
                  variant="primary"
                  onClick={handleSaveAsMatch}
                  className="w-full sm:w-auto min-h-[44px]"
                >
                  <CalendarPlus className="w-4 h-4" />
                  Zapisz jako mecz
                </Button>
              </div>
            </div>
          </Card>

          {/* Karty drużyn */}
          <div
            className={`grid grid-cols-1 md:grid-cols-2 ${
              result.teams.length === 3
                ? 'xl:grid-cols-3'
                : result.teams.length === 4
                  ? 'xl:grid-cols-4'
                  : ''
            } gap-4`}
          >
            {result.teams.map((team, idx) => (
              <TeamCard key={idx} team={team} />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
