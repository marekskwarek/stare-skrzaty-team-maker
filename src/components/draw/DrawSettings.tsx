import { useState } from 'react';
import { CheckSquare, Search, Shuffle, Square, Users } from 'lucide-react';
import type { DrawMode, Player } from '../../types';
import { PositionBadge, SkillBadge } from '../football';
import { Button } from '../ui/Button';
import { Card } from '../ui/Card';

interface DrawSettingsProps {
  players: Player[];
  selectedIds: string[];
  onChangeSelectedIds: (ids: string[]) => void;
  teamCount: 2 | 3 | 4;
  onChangeTeamCount: (count: 2 | 3 | 4) => void;
  mode: DrawMode;
  onChangeMode: (mode: DrawMode) => void;
  onDraw: () => void;
}

const MODE_OPTIONS: Array<{ value: DrawMode; label: string; desc: string }> = [
  {
    value: 'random',
    label: 'Całkowicie losowo',
    desc: 'Automatyczny rozdział bramkarzy i losowy przydział zawodników z pola.',
  },
  {
    value: 'positions',
    label: 'Wyrównane + pozycje',
    desc: 'Wyrównuje sumy/średnie ocen oraz rozkłada równomiernie pozycje (BR, OB, PO, NA, UN).',
  },
  {
    value: 'balanced',
    label: 'Wyrównane umiejętności',
    desc: 'Bramkarze osobno, reszta graczy optymalizowana pod kątem równej siły drużyn.',
  },
];

/**
 * Panel konfiguracji losowania i wyboru obecnych zawodników zgodny z Stitch Design System + RWD.
 */
export function DrawSettings({
  players,
  selectedIds,
  onChangeSelectedIds,
  teamCount,
  onChangeTeamCount,
  mode,
  onChangeMode,
  onDraw,
}: DrawSettingsProps) {
  const [search, setSearch] = useState('');

  const selectedSet = new Set(selectedIds);
  const selectedPlayers = players.filter((p) => selectedSet.has(p.id));
  const gkCount = selectedPlayers.filter((p) => p.position === 'GK').length;

  const filteredPlayers = players.filter((p) => {
    const q = search.trim().toLowerCase();
    if (!q) return true;
    return `${p.firstName} ${p.lastName} ${p.nickname}`.toLowerCase().includes(q);
  });

  const togglePlayer = (id: string) => {
    if (selectedSet.has(id)) {
      onChangeSelectedIds(selectedIds.filter((item) => item !== id));
    } else {
      onChangeSelectedIds([...selectedIds, id]);
    }
  };

  const selectActive = () => {
    onChangeSelectedIds(players.filter((p) => p.active).map((p) => p.id));
  };

  const selectAll = () => {
    onChangeSelectedIds(players.map((p) => p.id));
  };

  const selectNone = () => {
    onChangeSelectedIds([]);
  };

  return (
    <div className="space-y-5">
      {/* Parametry losowania */}
      <Card title="Parametry losowania" subtitle="Wybierz liczbę drużyn i algorytm przydziału">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          <div className="lg:col-span-4 space-y-2">
            <label className="block text-[11px] font-bold uppercase tracking-widest text-muted-foreground">
              Liczba drużyn
            </label>
            <div className="grid grid-cols-3 gap-2">
              {([2, 3, 4] as const).map((count) => (
                <button
                  key={count}
                  type="button"
                  onClick={() => onChangeTeamCount(count)}
                  className={`min-h-[44px] py-2.5 px-3 rounded-lg border font-heading text-sm font-bold uppercase tracking-wider tabular-nums transition-colors duration-150 ${
                    teamCount === count
                      ? 'bg-primary text-primary-foreground border-primary shadow-sm'
                      : 'bg-surface-container/60 dark:bg-surface-lowest/70 text-foreground border-outline-variant/60 hover:border-primary/50'
                  }`}
                >
                  {count} drużyny
                </button>
              ))}
            </div>
            <p className="text-xs text-muted-foreground pt-1">
              Bramkarze są rozdzielani automatycznie przed losowaniem graczy z pola.
            </p>
          </div>

          <div className="lg:col-span-8 space-y-2">
            <label className="block text-[11px] font-bold uppercase tracking-widest text-muted-foreground">
              Tryb tworzenia składów
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              {MODE_OPTIONS.map((opt) => (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => onChangeMode(opt.value)}
                  className={`min-h-[44px] p-3.5 rounded-lg border text-left transition-colors duration-150 ${
                    mode === opt.value
                      ? 'bg-primary/12 border-primary ring-1 ring-primary'
                      : 'bg-surface-container/60 dark:bg-surface-lowest/70 border-outline-variant/60 hover:border-primary/50'
                  }`}
                >
                  <div className="font-heading text-base font-bold uppercase tracking-wide text-foreground">
                    {opt.label}
                  </div>
                  <div className="text-[11px] text-muted-foreground mt-1 leading-snug">
                    {opt.desc}
                  </div>
                </button>
              ))}
            </div>
          </div>
        </div>
      </Card>

      {/* Lista obecności */}
      <Card
        title="Lista obecnych zawodników"
        subtitle={`Wybrano: ${selectedPlayers.length} z ${players.length} (w tym bramkarzy: ${gkCount})`}
        action={
          <div className="flex flex-wrap items-center gap-1.5">
            <Button size="sm" variant="secondary" onClick={selectActive}>
              Aktywni
            </Button>
            <Button size="sm" variant="outline" onClick={selectAll}>
              Wszyscy
            </Button>
            <Button size="sm" variant="ghost" onClick={selectNone}>
              Wyczyść
            </Button>
          </div>
        }
      >
        <div className="space-y-3">
          <div className="relative w-full sm:max-w-sm">
            <Search className="w-4 h-4 text-muted-foreground absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Filtruj zawodników..."
              className="min-h-[44px] sm:min-h-[40px] w-full pl-10 pr-3.5 py-2 text-sm rounded-lg border border-outline-variant/60 bg-surface-lowest text-foreground placeholder:text-muted-foreground/60 focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-2 max-h-80 overflow-y-auto pr-1">
            {filteredPlayers.map((p) => {
              const checked = selectedSet.has(p.id);
              return (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => togglePlayer(p.id)}
                  className={`min-h-[48px] flex items-center justify-between gap-2 p-2.5 rounded-lg border text-left transition-colors duration-150 ${
                    checked
                      ? 'bg-primary/12 border-primary/55'
                      : 'bg-surface-container/50 dark:bg-surface-lowest/60 border-outline-variant/45 opacity-75 hover:opacity-100'
                  }`}
                >
                  <div className="flex items-center gap-2 min-w-0">
                    {checked ? (
                      <CheckSquare className="w-4 h-4 text-primary shrink-0" />
                    ) : (
                      <Square className="w-4 h-4 text-muted-foreground shrink-0" />
                    )}
                    <div className="min-w-0">
                      <div className="text-xs font-semibold text-foreground truncate">
                        {p.firstName} {p.lastName}
                      </div>
                      <div className="text-[11px] text-muted-foreground truncate">
                        „{p.nickname}” {!p.active && '• nieaktywny'}
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <PositionBadge position={p.position} short className="px-1.5 py-0 text-[10px]" />
                    <SkillBadge skill={p.skill} />
                  </div>
                </button>
              );
            })}
          </div>

          <div className="pt-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-t border-outline-variant/45">
            <div className="flex items-center gap-2 text-xs text-muted-foreground tabular-nums">
              <Users className="w-4 h-4 text-primary shrink-0" />
              {selectedPlayers.length < teamCount ? (
                <span className="text-secondary font-semibold">
                  Wybierz co najmniej {teamCount} zawodników, aby utworzyć {teamCount} drużyny.
                </span>
              ) : (
                <span>
                  Około {Math.floor(selectedPlayers.length / teamCount)}–
                  {Math.ceil(selectedPlayers.length / teamCount)} zawodników na drużynę.
                </span>
              )}
            </div>
            <Button
              size="lg"
              variant="primary"
              disabled={selectedPlayers.length < teamCount}
              onClick={onDraw}
              className="w-full sm:w-auto min-h-[44px]"
            >
              <Shuffle className="w-4 h-4" />
              Losuj drużyny
            </Button>
          </div>
        </div>
      </Card>
    </div>
  );
}
