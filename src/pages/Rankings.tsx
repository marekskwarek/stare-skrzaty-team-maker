import { useMemo, useState } from 'react';
import { Award, CalendarCheck, Medal, Percent, Target, Trophy } from 'lucide-react';
import { PositionBadge, SkillBadge } from '../components/football';
import { Badge } from '../components/ui/Badge';
import { Card } from '../components/ui/Card';
import { computePlayerStats } from '../lib/stats';
import { useData } from '../store/DataContext';
import type { PlayerStats } from '../types';

type RankingTab = 'canadian' | 'scorers' | 'mvp' | 'winRate' | 'matches';

const TABS: Array<{ id: RankingTab; label: string; icon: typeof Trophy; description: string }> = [
  {
    id: 'canadian',
    label: 'Klasyfikacja kanadyjska',
    icon: Trophy,
    description: 'Suma strzelonych bramek i asyst (G + A).',
  },
  {
    id: 'scorers',
    label: 'Top strzelcy',
    icon: Target,
    description: 'Zawodnicy z największą liczbą zdobytych bramek.',
  },
  {
    id: 'mvp',
    label: 'Ranking MVP',
    icon: Award,
    description: 'Liczba tytułów najlepszego zawodnika meczu.',
  },
  {
    id: 'winRate',
    label: 'Ranking skuteczności',
    icon: Percent,
    description: 'Procent zwycięstw (uwzględnia graczy z minimum 3 meczami).',
  },
  {
    id: 'matches',
    label: 'Rozegrane mecze',
    icon: CalendarCheck,
    description: 'Najbardziej regularni zawodnicy według liczby występów.',
  },
];

function MedalBadge({ rank }: { rank: number }) {
  if (rank === 1) {
    return (
      <span
        className="inline-flex items-center justify-center w-7 h-7 rounded-md bg-amber-500/20 text-amber-600 dark:text-amber-400 border border-amber-500/50 shadow-sm shadow-amber-500/20 font-bold text-xs tabular-nums"
        title="1. miejsce"
      >
        <Trophy className="w-4 h-4" />
      </span>
    );
  }
  if (rank === 2) {
    return (
      <span
        className="inline-flex items-center justify-center w-7 h-7 rounded-md bg-slate-400/20 text-slate-700 dark:text-slate-200 border border-slate-400/45 font-bold text-xs tabular-nums"
        title="2. miejsce"
      >
        <Medal className="w-4 h-4" />
      </span>
    );
  }
  if (rank === 3) {
    return (
      <span
        className="inline-flex items-center justify-center w-7 h-7 rounded-md bg-orange-500/15 text-orange-700 dark:text-orange-300 border border-orange-500/40 font-bold text-xs tabular-nums"
        title="3. miejsce"
      >
        3
      </span>
    );
  }
  return (
    <span className="inline-flex items-center justify-center w-7 h-7 text-xs font-semibold text-muted-foreground tabular-nums">
      {rank}
    </span>
  );
}

function getPodiumRowClass(rank: number): string {
  if (rank === 1) return 'bg-amber-500/[0.06] dark:bg-amber-500/[0.08]';
  if (rank === 2) return 'bg-slate-400/[0.05] dark:bg-slate-400/[0.06]';
  if (rank === 3) return 'bg-orange-500/[0.04] dark:bg-orange-500/[0.06]';
  return '';
}

/**
 * Strona rankingów: klasyfikacja kanadyjska, strzelcy, MVP, skuteczność i rozegrane mecze.
 */
export function Rankings() {
  const { data } = useData();
  const [activeTab, setActiveTab] = useState<RankingTab>('canadian');
  const [seasonId, setSeasonId] = useState<string>(data.currentSeasonId);

  const stats = useMemo(() => computePlayerStats(data, seasonId), [data, seasonId]);

  const rankedRows = useMemo<PlayerStats[]>(() => {
    switch (activeTab) {
      case 'canadian':
        return [...stats]
          .filter((s) => s.matches > 0 || s.canadianPoints > 0)
          .sort((a, b) =>
            b.canadianPoints !== a.canadianPoints
              ? b.canadianPoints - a.canadianPoints
              : b.goals !== a.goals
                ? b.goals - a.goals
                : a.matches - b.matches,
          );
      case 'scorers':
        return [...stats]
          .filter((s) => s.goals > 0)
          .sort((a, b) => (b.goals !== a.goals ? b.goals - a.goals : a.matches - b.matches));
      case 'mvp':
        return [...stats]
          .filter((s) => s.mvpCount > 0)
          .sort((a, b) => (b.mvpCount !== a.mvpCount ? b.mvpCount - a.mvpCount : a.matches - b.matches));
      case 'winRate':
        return [...stats]
          .filter((s) => s.matches >= 3)
          .sort((a, b) => (b.winRate !== a.winRate ? b.winRate - a.winRate : b.wins - a.wins));
      case 'matches':
        return [...stats]
          .filter((s) => s.matches > 0)
          .sort((a, b) => (b.matches !== a.matches ? b.matches - a.matches : b.wins - a.wins));
    }
  }, [stats, activeTab]);

  const activeMeta = TABS.find((t) => t.id === activeTab)!;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="font-heading text-2xl md:text-3xl font-extrabold uppercase tracking-wide text-foreground">
            Tabele i rankingi
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            Zestawienie najlepszych zawodników drużyny Stare Skrzaty.
          </p>
        </div>

        <select
          value={seasonId}
          onChange={(e) => setSeasonId(e.target.value)}
          className="w-full sm:w-auto min-h-[44px] sm:min-h-[40px] px-3.5 py-2 text-sm rounded-lg border border-outline-variant/60 bg-surface-lowest text-foreground focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary"
        >
          <option value="all">Wszystkie sezony łącznie</option>
          {data.seasons.map((s) => (
            <option key={s.id} value={s.id}>
              {s.name} {s.archived ? '(archiwum)' : '(aktywny)'}
            </option>
          ))}
        </select>
      </div>

      {/* Zakładki rankingów — płynne przewijanie poziome na mobile */}
      <div className="w-full overflow-x-auto pb-1">
        <div className="inline-flex sm:flex sm:flex-wrap gap-2 min-w-max sm:min-w-0">
          {TABS.map(({ id, label, icon: Icon }) => {
            const active = activeTab === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => setActiveTab(id)}
                className={`inline-flex items-center gap-2 min-h-[44px] sm:min-h-[40px] px-3.5 py-2 rounded-lg text-xs sm:text-sm font-semibold border whitespace-nowrap transition-colors duration-150 ${
                  active
                    ? 'bg-primary text-primary-foreground border-primary shadow-sm'
                    : 'bg-surface-lowest dark:bg-surface-low text-muted-foreground border-outline-variant/60 hover:border-primary/50 hover:text-foreground'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span>{label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Podium TOP 3 */}
      {rankedRows.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 md:gap-4">
          {rankedRows.slice(0, 3).map((row, idx) => {
            const rank = idx + 1;
            const podiumCardClass =
              rank === 1
                ? 'border-[#F59E0B]/55 bg-secondary-container/25 dark:bg-surface-low'
                : rank === 2
                  ? 'border-slate-400/45 bg-surface-lowest dark:bg-surface-low'
                  : 'border-orange-500/40 bg-surface-lowest dark:bg-surface-low';
            const metricValue =
              activeTab === 'canadian'
                ? `${row.canadianPoints} pkt (${row.goals}G + ${row.assists}A)`
                : activeTab === 'scorers'
                  ? `${row.goals} goli`
                  : activeTab === 'mvp'
                    ? `${row.mvpCount}x MVP`
                    : activeTab === 'winRate'
                      ? `${row.winRate.toFixed(1)}%`
                      : `${row.matches} meczów`;
            return (
              <div
                key={row.playerId}
                className={`rounded-xl border p-4 flex items-center justify-between gap-3 ${podiumCardClass}`}
              >
                <div className="flex items-center gap-3 min-w-0">
                  <MedalBadge rank={rank} />
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5">
                      <p className="font-heading text-lg font-extrabold uppercase tracking-wide text-foreground truncate leading-tight">
                        {row.fullName}
                      </p>
                      <PositionBadge position={row.position} short className="px-1.5 py-0 text-[10px]" />
                    </div>
                    <p className="text-xs text-muted-foreground truncate">„{row.nickname}”</p>
                    <p
                      className={`mt-1 font-heading text-base font-extrabold tabular-nums ${
                        rank === 1 ? 'text-secondary' : 'text-primary'
                      }`}
                    >
                      {metricValue}
                    </p>
                  </div>
                </div>
                <SkillBadge skill={row.skill} />
              </div>
            );
          })}
        </div>
      )}

      <Card title={activeMeta.label} subtitle={activeMeta.description} noPadding>
        <div className="w-full overflow-x-auto">
          <table className="w-full text-left border-collapse text-sm tabular-nums">
            <thead>
              <tr className="border-b border-outline-variant/50 bg-surface-container/70 dark:bg-surface-lowest/70 text-[11px] uppercase tracking-wider text-muted-foreground">
                <th className="py-2.5 px-4 w-14">Poz.</th>
                <th className="py-2.5 px-4">Zawodnik</th>
                <th className="py-2.5 px-4 text-center hidden md:table-cell">Ocena</th>
                <th className="py-2.5 px-4 text-center">M</th>
                <th className="py-2.5 px-4 text-center hidden md:table-cell">W / R / P</th>
                <th className="py-2.5 px-4 text-center">Gole</th>
                <th className="py-2.5 px-4 text-center hidden sm:table-cell">Asysty</th>
                <th className="py-2.5 px-4 text-center">G+A</th>
                <th className="py-2.5 px-4 text-center">MVP</th>
                <th className="py-2.5 px-4 text-right">Skut. %</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-outline-variant/35">
              {rankedRows.length === 0 ? (
                <tr>
                  <td colSpan={10} className="px-4 py-10 text-center text-muted-foreground">
                    Brak zawodników spełniających kryteria tego rankingu.
                  </td>
                </tr>
              ) : (
                rankedRows.map((row, idx) => {
                  const rank = idx + 1;
                  return (
                    <tr
                      key={row.playerId}
                      className={`hover:bg-primary/5 dark:hover:bg-surface-container/70 transition-colors ${getPodiumRowClass(rank)}`}
                    >
                      <td className="py-2.5 px-4">
                        <MedalBadge rank={rank} />
                      </td>
                      <td className="py-2.5 px-4">
                        <div className="flex items-center gap-2.5 min-w-0">
                          <PositionBadge
                            position={row.position}
                            short
                            className="px-1.5 py-0 text-[10px] shrink-0"
                          />
                          <div className="min-w-0">
                            <div className="font-semibold text-foreground truncate">
                              {row.fullName}
                            </div>
                            <div className="text-xs text-muted-foreground truncate">
                              „{row.nickname}”
                            </div>
                          </div>
                        </div>
                      </td>
                      <td className="py-2.5 px-4 text-center hidden md:table-cell">
                        <SkillBadge skill={row.skill} />
                      </td>
                      <td className="py-2.5 px-4 text-center font-semibold">{row.matches}</td>
                      <td className="py-2.5 px-4 text-center text-xs text-muted-foreground hidden md:table-cell">
                        <span className="text-emerald-600 dark:text-emerald-400 font-semibold">
                          {row.wins}
                        </span>{' '}
                        / {row.draws} /{' '}
                        <span className="text-rose-600 dark:text-rose-400">{row.losses}</span>
                      </td>
                      <td className="py-2.5 px-4 text-center font-bold">{row.goals}</td>
                      <td className="py-2.5 px-4 text-center hidden sm:table-cell">{row.assists}</td>
                      <td className="py-2.5 px-4 text-center">
                        <Badge color={rank === 1 ? 'amber' : 'green'}>{row.canadianPoints}</Badge>
                      </td>
                      <td className="py-2.5 px-4 text-center">
                        {row.mvpCount > 0 ? (
                          <Badge color="amber">{row.mvpCount}</Badge>
                        ) : (
                          <span className="text-muted-foreground">0</span>
                        )}
                      </td>
                      <td className="py-2.5 px-4 text-right font-semibold">
                        {row.winRate.toFixed(1)}%
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}
