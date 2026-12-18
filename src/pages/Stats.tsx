import { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { PositionBadge, SkillBadge } from '../components/football';
import { Badge } from '../components/ui/Badge';
import { DataTable, type ColumnDef } from '../components/ui/DataTable';
import { computePlayerStats } from '../lib/stats';
import { useData } from '../store/DataContext';
import type { PlayerStats } from '../types';

/**
 * Strona zbiorczych statystyk zawodników — indywidualne wygrane niezależnie od drużyny,
 * remisy, porażki, MVP i skuteczność zwycięstw.
 */
export function Stats() {
  const { data } = useData();
  const [searchParams, setSearchParams] = useSearchParams();
  const initialSeason = searchParams.get('season') || data.currentSeasonId;
  const [seasonId, setSeasonId] = useState<string>(initialSeason);

  const stats = useMemo(() => computePlayerStats(data, seasonId), [data, seasonId]);

  const handleSeasonChange = (nextSeason: string) => {
    setSeasonId(nextSeason);
    setSearchParams(nextSeason === 'all' ? {} : { season: nextSeason });
  };

  const columns: ColumnDef<PlayerStats>[] = [
    {
      key: 'name',
      label: 'Zawodnik',
      sortValue: (s) => `${s.lastName} ${s.firstName}`,
      render: (s) => (
        <div className="flex items-center gap-2.5 min-w-0">
          <PositionBadge position={s.position} short className="px-1.5 py-0 text-[10px] shrink-0" />
          <div className="min-w-0">
            <div className="font-semibold text-foreground truncate">{s.fullName}</div>
            <div className="text-xs text-muted-foreground truncate">„{s.nickname}”</div>
          </div>
        </div>
      ),
    },
    {
      key: 'skill',
      label: 'Ocena',
      align: 'center',
      hideOnMobile: true,
      sortValue: (s) => s.skill,
      render: (s) => <SkillBadge skill={s.skill} />,
    },
    {
      key: 'matches',
      label: 'M',
      align: 'center',
      sortValue: (s) => s.matches,
      render: (s) => <span className="font-semibold tabular-nums">{s.matches}</span>,
    },
    {
      key: 'wins',
      label: 'Wygrane',
      align: 'center',
      sortValue: (s) => s.wins,
      render: (s) => <Badge color="green">{s.wins}</Badge>,
    },
    {
      key: 'draws',
      label: 'R',
      align: 'center',
      hideOnMobile: true,
      sortValue: (s) => s.draws,
      render: (s) => <span className="text-muted-foreground tabular-nums">{s.draws}</span>,
    },
    {
      key: 'losses',
      label: 'P',
      align: 'center',
      hideOnMobile: true,
      sortValue: (s) => s.losses,
      render: (s) => <span className="text-rose-600 dark:text-rose-400 tabular-nums">{s.losses}</span>,
    },
    {
      key: 'mvp',
      label: 'MVP',
      align: 'center',
      sortValue: (s) => s.mvpCount,
      render: (s) =>
        s.mvpCount > 0 ? (
          <Badge color="amber">{s.mvpCount}</Badge>
        ) : (
          <span className="text-muted-foreground tabular-nums">0</span>
        ),
    },
    {
      key: 'winRate',
      label: 'Skut. %',
      align: 'right',
      sortValue: (s) => s.winRate,
      render: (s) => <span className="font-semibold tabular-nums">{s.winRate.toFixed(1)}%</span>,
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="font-heading text-2xl md:text-3xl font-extrabold uppercase tracking-wide text-foreground">
            Statystyki zawodników
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            Mecze (M), indywidualne wygrane (niezależnie od drużyny), remisy (R), porażki (P), MVP i skuteczność.
          </p>
        </div>

        <select
          value={seasonId}
          onChange={(e) => handleSeasonChange(e.target.value)}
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

      <DataTable
        data={stats}
        columns={columns}
        keyExtractor={(s) => s.playerId}
        defaultSortKey="wins"
        defaultSortDir="desc"
        searchPlaceholder="Szukaj zawodnika..."
        searchFilter={(s, q) => `${s.fullName} ${s.nickname}`.toLowerCase().includes(q)}
        emptyMessage="Brak statystyk dla wybranego sezonu."
      />
    </div>
  );
}
