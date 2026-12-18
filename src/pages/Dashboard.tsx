import { Link } from 'react-router-dom';
import {
  Award,
  CalendarDays,
  MapPin,
  Percent,
  PlusCircle,
  Shuffle,
  Star,
  Trophy,
  Users,
} from 'lucide-react';
import { ActivityChart } from '../components/dashboard/ActivityChart';
import { StatCard } from '../components/football';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { Logo } from '../components/ui/Logo';
import { computePlayerStats, matchResultForTeam, sortMatchesDesc } from '../lib/stats';
import { useData } from '../store/DataContext';

/**
 * Strona główna (Dashboard) z klikalnymi kartami KPI, ostatnim meczem,
 * rankingiem wygranych, skutecznością, MVP oraz wykresem aktywności.
 */
export function Dashboard() {
  const { data } = useData();

  const activePlayersCount = data.players.filter((p) => p.active).length;
  const totalPlayersCount = data.players.length;
  const sortedMatches = sortMatchesDesc(data.matches);
  const lastMatch = sortedMatches[0];

  const stats = computePlayerStats(data, 'all');

  const topWinners = [...stats]
    .filter((s) => s.wins > 0)
    .sort((a, b) =>
      b.wins !== a.wins
        ? b.wins - a.wins
        : b.winRate !== a.winRate
          ? b.winRate - a.winRate
          : a.matches - b.matches,
    )
    .slice(0, 5);

  const topWinRate = [...stats]
    .filter((s) => s.matches >= 3)
    .sort((a, b) => (b.winRate !== a.winRate ? b.winRate - a.winRate : b.wins - a.wins))
    .slice(0, 5);

  const topMvp = [...stats]
    .filter((s) => s.mvpCount > 0)
    .sort((a, b) =>
      b.mvpCount !== a.mvpCount
        ? b.mvpCount - a.mvpCount
        : b.wins !== a.wins
          ? b.wins - a.wins
          : a.matches - b.matches,
    )
    .slice(0, 5);

  const currentSeason = data.seasons.find((s) => s.id === data.currentSeasonId);
  const playerMap = new Map(data.players.map((p) => [p.id, p]));
  const lastMatchVenue = lastMatch?.venueId
    ? data.venues.find((v) => v.id === lastMatch.venueId)
    : undefined;
  const lastMatchMvp = lastMatch?.mvpId ? playerMap.get(lastMatch.mvpId) : undefined;

  return (
    <div className="space-y-6">
      {/* Baner powitalny w stylu Matchday Editorial */}
      <div className="relative overflow-hidden rounded-xl border border-outline-variant/60 dark:border-primary/25 bg-gradient-to-br from-[#131B2E] via-[#0B1326] to-[#060E20] text-[#DAE2FD] shadow-sm">
        <div className="h-[3px] w-full bg-gradient-to-r from-[#9EE939] via-[#84CC16] to-[#FFB95F]" />
        <div className="p-5 sm:p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-center gap-4 min-w-0">
            <Logo showText={false} imageClassName="w-16 h-16 hidden sm:block" />
            <div className="min-w-0">
              <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#9EE939] mb-1">
                Centrum meczowe
              </p>
              <h1 className="font-heading text-3xl md:text-4xl font-extrabold uppercase tracking-wide text-white leading-none">
                Stare Skrzaty — Matchday Manager
              </h1>
              <p className="text-sm text-[#C1CAB0] mt-2 max-w-2xl">
                Panel zarządzania kadrą, sprawiedliwego losowania drużyn oraz indywidualnego rankingu wygranych.
              </p>
            </div>
          </div>
          <div className="flex flex-col sm:flex-row gap-2.5 w-full md:w-auto shrink-0">
            <Link to="/losowanie" className="w-full sm:w-auto">
              <Button
                variant="primary"
                className="w-full sm:w-auto bg-[#9EE939] hover:bg-[#84CC16] text-[#1F3700] border-transparent"
              >
                <Shuffle className="w-4 h-4" />
                Losuj drużyny
              </Button>
            </Link>
            <Link to="/mecze" className="w-full sm:w-auto">
              <Button
                variant="outline"
                className="w-full sm:w-auto border-[#424936] bg-[#171F33]/80 text-[#DAE2FD] hover:bg-[#222A3D] hover:border-[#9EE939]/50"
              >
                <PlusCircle className="w-4 h-4" />
                Dodaj mecz
              </Button>
            </Link>
          </div>
        </div>
      </div>

      {/* Klikalne karty KPI — każda uruchamia odpowiedni moduł aplikacji */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 md:gap-4">
        <Link
          to="/zawodnicy"
          className="block rounded-xl focus:outline-none focus-visible:ring-2 focus-visible:ring-primary group"
        >
          <StatCard
            title="Zawodnicy"
            value={totalPlayersCount}
            subtitle={`${activePlayersCount} aktywnych • Zarządzaj →`}
            icon={<Users className="w-4 h-4" />}
            accent="lime"
            className="h-full transition-all duration-150 group-hover:border-primary group-hover:-translate-y-0.5"
          />
        </Link>

        <Link
          to="/mecze"
          className="block rounded-xl focus:outline-none focus-visible:ring-2 focus-visible:ring-primary group"
        >
          <StatCard
            title="Rozegrane mecze"
            value={data.matches.length}
            subtitle={`${currentSeason?.name ?? 'Wszystkie sezony'} • Historia →`}
            icon={<CalendarDays className="w-4 h-4" />}
            accent="blue"
            className="h-full transition-all duration-150 group-hover:border-tertiary group-hover:-translate-y-0.5"
          />
        </Link>

        <Link
          to="/rankingi?tab=wins"
          className="block rounded-xl focus:outline-none focus-visible:ring-2 focus-visible:ring-primary group"
        >
          <StatCard
            title="Lider wygranych"
            value={topWinners[0] ? `${topWinners[0].wins} wygr.` : 'Brak'}
            subtitle={
              topWinners[0]
                ? `${topWinners[0].fullName} („${topWinners[0].nickname}”)`
                : 'Otwórz ranking →'
            }
            icon={<Trophy className="w-4 h-4" />}
            accent="gradient"
            className="h-full transition-all duration-150 group-hover:border-primary group-hover:-translate-y-0.5"
          />
        </Link>

        <Link
          to="/rankingi?tab=mvp"
          className="block rounded-xl focus:outline-none focus-visible:ring-2 focus-visible:ring-primary group"
        >
          <StatCard
            title="Lider MVP"
            value={topMvp[0] ? `${topMvp[0].mvpCount}x MVP` : 'Brak'}
            subtitle={
              topMvp[0]
                ? `${topMvp[0].fullName} („${topMvp[0].nickname}”)`
                : 'Otwórz ranking MVP →'
            }
            icon={<Award className="w-4 h-4" />}
            accent="gold"
            className="h-full transition-all duration-150 group-hover:border-[#F59E0B] group-hover:-translate-y-0.5"
          />
        </Link>
      </div>

      {/* Ostatni mecz + Wykres aktywności */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <Card
          title="Ostatni mecz"
          subtitle={
            lastMatch ? lastMatch.dateTime.replace('T', ' ').slice(0, 16) : 'Brak rozegranych meczów'
          }
          className="lg:col-span-5"
          action={
            <Link
              to="/mecze"
              className="text-xs font-bold uppercase tracking-wider text-primary hover:underline"
            >
              Wszystkie mecze →
            </Link>
          }
        >
          {lastMatch ? (
            <Link to="/mecze" className="block space-y-4 group">
              {lastMatchVenue && (
                <div className="inline-flex items-center gap-1.5 text-xs font-medium text-muted-foreground bg-surface-container border border-outline-variant/50 px-3 py-1 rounded-md">
                  <MapPin className="w-3.5 h-3.5 text-primary" />
                  {lastMatchVenue.name}
                </div>
              )}

              <div className="space-y-2">
                {lastMatch.teams.map((team, idx) => {
                  const outcome = matchResultForTeam(lastMatch.score, idx);
                  return (
                    <div
                      key={idx}
                      className={`flex items-center justify-between px-3.5 py-2.5 rounded-lg border transition-colors ${
                        outcome === 'W'
                          ? 'bg-primary/10 border-primary/40'
                          : 'bg-surface-container/80 dark:bg-surface-lowest/75 border-outline-variant/45 group-hover:border-outline-variant'
                      }`}
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <span
                          className="w-3 h-3 rounded-full shrink-0"
                          style={{ backgroundColor: team.color }}
                        />
                        <span className="font-semibold text-sm text-foreground truncate">
                          {team.name}
                        </span>
                        <span className="text-xs text-muted-foreground tabular-nums shrink-0">
                          ({team.playerIds.length} os.)
                        </span>
                        {outcome === 'W' && (
                          <Badge color="green" className="text-[10px] py-0 px-1.5">
                            Wygrana
                          </Badge>
                        )}
                      </div>
                      <span className="font-heading text-2xl md:text-3xl font-extrabold tabular-nums text-primary leading-none">
                        {lastMatch.score[idx] ?? 0}
                      </span>
                    </div>
                  );
                })}
              </div>

              {lastMatchMvp && (
                <div className="flex items-center justify-between gap-2 rounded-lg bg-secondary-container/70 border border-[#F59E0B]/35 px-3 py-2 text-xs">
                  <span className="inline-flex items-center gap-1.5 font-bold uppercase tracking-wider text-secondary-on-container">
                    <Star className="w-3.5 h-3.5 fill-current" />
                    MVP spotkania
                  </span>
                  <Badge color="amber" className="gap-1">
                    <Trophy className="w-3 h-3" />
                    {lastMatchMvp.firstName} {lastMatchMvp.lastName}
                  </Badge>
                </div>
              )}
            </Link>
          ) : (
            <p className="text-sm text-muted-foreground py-8 text-center">
              Nie zapisano jeszcze żadnego meczu.
            </p>
          )}
        </Card>

        <Card
          title="Aktywność meczów"
          subtitle="Liczba spotkań w ostatnich 12 miesiącach"
          className="lg:col-span-7"
        >
          <ActivityChart matches={data.matches} />
        </Card>
      </div>

      {/* Trzy listy liderów */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        <Card
          title="Ranking wygranych"
          subtitle="Niezależnie od drużyny"
          action={
            <Link
              to="/rankingi?tab=wins"
              className="text-xs font-bold uppercase tracking-wider text-primary hover:underline"
            >
              Pełny ranking →
            </Link>
          }
        >
          {topWinners.length === 0 ? (
            <p className="text-sm text-muted-foreground">Brak zapisanych wygranych meczów.</p>
          ) : (
            <ul className="divide-y divide-outline-variant/35">
              {topWinners.map((s, idx) => (
                <li key={s.playerId} className="py-2.5 flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span
                      className={`w-6 h-6 rounded-md text-xs font-bold tabular-nums flex items-center justify-center shrink-0 border ${
                        idx === 0
                          ? 'bg-secondary-container text-secondary-on-container border-[#F59E0B]/45'
                          : 'bg-surface-high text-primary border-primary/30'
                      }`}
                    >
                      {idx === 0 ? <Trophy className="w-3.5 h-3.5" /> : idx + 1}
                    </span>
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-foreground truncate">{s.fullName}</p>
                      <p className="text-xs text-muted-foreground truncate tabular-nums">
                        „{s.nickname}” • {s.matches} m. ({s.winRate.toFixed(0)}%)
                      </p>
                    </div>
                  </div>
                  <Badge color={idx === 0 ? 'amber' : 'green'}>{s.wins} wygr.</Badge>
                </li>
              ))}
            </ul>
          )}
        </Card>

        <Card
          title="Najwyższa skuteczność"
          subtitle="Min. 3 rozegrane mecze"
          action={
            <Link
              to="/rankingi?tab=winRate"
              className="inline-flex items-center gap-1 text-xs font-bold uppercase tracking-wider text-primary hover:underline"
            >
              <Percent className="w-3.5 h-3.5" />
              Ranking →
            </Link>
          }
        >
          {topWinRate.length === 0 ? (
            <p className="text-sm text-muted-foreground">Rozegraj min. 3 mecze, aby zobaczyć ranking.</p>
          ) : (
            <ul className="divide-y divide-outline-variant/35">
              {topWinRate.map((s, idx) => (
                <li key={s.playerId} className="py-2.5 flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span
                      className={`w-6 h-6 rounded-md text-xs font-bold tabular-nums flex items-center justify-center shrink-0 border ${
                        idx === 0
                          ? 'bg-secondary-container text-secondary-on-container border-[#F59E0B]/45'
                          : 'bg-tertiary-container text-tertiary-on-container border-tertiary/30'
                      }`}
                    >
                      {idx === 0 ? <Star className="w-3.5 h-3.5" /> : idx + 1}
                    </span>
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-foreground truncate">{s.fullName}</p>
                      <p className="text-xs text-muted-foreground truncate tabular-nums">
                        „{s.nickname}” • {s.wins}W / {s.matches}M
                      </p>
                    </div>
                  </div>
                  <Badge color={idx === 0 ? 'amber' : 'blue'}>{s.winRate.toFixed(1)}%</Badge>
                </li>
              ))}
            </ul>
          )}
        </Card>

        <Card
          title="Najlepsze MVP"
          className="border-[#F59E0B]/40"
          action={
            <Link
              to="/rankingi?tab=mvp"
              className="inline-flex items-center gap-1 text-xs font-bold uppercase tracking-wider text-secondary hover:underline"
            >
              <Trophy className="w-3.5 h-3.5" />
              Ranking →
            </Link>
          }
        >
          {topMvp.length === 0 ? (
            <p className="text-sm text-muted-foreground">Brak przyznanych nagród MVP.</p>
          ) : (
            <ul className="divide-y divide-outline-variant/35">
              {topMvp.map((s, idx) => (
                <li key={s.playerId} className="py-2.5 flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span
                      className={`w-6 h-6 rounded-md text-xs font-bold tabular-nums flex items-center justify-center shrink-0 border ${
                        idx === 0
                          ? 'bg-[#F59E0B] text-[#2A1700] border-[#F59E0B]'
                          : 'bg-secondary-container text-secondary-on-container border-[#F59E0B]/35'
                      }`}
                    >
                      {idx === 0 ? <Trophy className="w-3.5 h-3.5" /> : idx + 1}
                    </span>
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-foreground truncate">{s.fullName}</p>
                      <p className="text-xs text-muted-foreground truncate tabular-nums">
                        „{s.nickname}” • {s.matches} m.
                      </p>
                    </div>
                  </div>
                  <Badge color="amber">{s.mvpCount}x MVP</Badge>
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>
    </div>
  );
}
