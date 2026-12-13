import { Link } from 'react-router-dom';
import {
  CalendarDays,
  MapPin,
  PlusCircle,
  Shuffle,
  Star,
  Target,
  Trophy,
  Users,
} from 'lucide-react';
import { ActivityChart } from '../components/dashboard/ActivityChart';
import { StatCard } from '../components/football';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { Logo } from '../components/ui/Logo';
import { computePlayerStats, sortMatchesDesc } from '../lib/stats';
import { useData } from '../store/DataContext';

/**
 * Strona główna (Dashboard) w stylu Stitch Design System (Matchday Night / Daylight Editorial)
 * z kartami KPI, ostatnim meczem, liderami oraz wykresem aktywności.
 */
export function Dashboard() {
  const { data } = useData();

  const activePlayersCount = data.players.filter((p) => p.active).length;
  const totalPlayersCount = data.players.length;
  const sortedMatches = sortMatchesDesc(data.matches);
  const lastMatch = sortedMatches[0];

  const stats = computePlayerStats(data, 'all');
  const topScorers = [...stats]
    .filter((s) => s.goals > 0)
    .sort((a, b) => (b.goals !== a.goals ? b.goals - a.goals : a.matches - b.matches))
    .slice(0, 5);

  const topAssists = [...stats]
    .filter((s) => s.assists > 0)
    .sort((a, b) => (b.assists !== a.assists ? b.assists - a.assists : a.matches - b.matches))
    .slice(0, 5);

  const topMvp = [...stats]
    .filter((s) => s.mvpCount > 0)
    .sort((a, b) => (b.mvpCount !== a.mvpCount ? b.mvpCount - a.mvpCount : a.matches - b.matches))
    .slice(0, 5);

  const totalGoals = data.matches.reduce((acc, m) => acc + m.score.reduce((s, v) => s + v, 0), 0);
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
                Panel zarządzania kadrą, sprawiedliwego losowania drużyn i statystyk meczowych.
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

      {/* Karty KPI */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 md:gap-4">
        <StatCard
          title="Zawodnicy"
          value={totalPlayersCount}
          subtitle={`${activePlayersCount} aktywnych w grze`}
          icon={<Users className="w-4 h-4" />}
          accent="lime"
        />
        <StatCard
          title="Rozegrane mecze"
          value={data.matches.length}
          subtitle={`Łącznie bramek: ${totalGoals}`}
          icon={<CalendarDays className="w-4 h-4" />}
          accent="blue"
        />
        <StatCard
          title="Najlepszy strzelec"
          value={topScorers[0] ? `${topScorers[0].goals} goli` : 'Brak'}
          subtitle={topScorers[0] ? `${topScorers[0].fullName} („${topScorers[0].nickname}”)` : 'Rozegraj mecz'}
          icon={<Target className="w-4 h-4" />}
          accent="gradient"
        />
        <StatCard
          title="Lider MVP"
          value={topMvp[0] ? `${topMvp[0].mvpCount}x MVP` : 'Brak'}
          subtitle={topMvp[0] ? `${topMvp[0].fullName} („${topMvp[0].nickname}”)` : 'Rozegraj mecz'}
          icon={<Trophy className="w-4 h-4" />}
          accent="gold"
        />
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
            <div className="space-y-4">
              {lastMatchVenue && (
                <div className="inline-flex items-center gap-1.5 text-xs font-medium text-muted-foreground bg-surface-container border border-outline-variant/50 px-3 py-1 rounded-md">
                  <MapPin className="w-3.5 h-3.5 text-primary" />
                  {lastMatchVenue.name}
                </div>
              )}

              <div className="space-y-2">
                {lastMatch.teams.map((team, idx) => (
                  <div
                    key={idx}
                    className="flex items-center justify-between px-3.5 py-2.5 rounded-lg bg-surface-container/80 dark:bg-surface-lowest/75 border border-outline-variant/45"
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
                    </div>
                    <span className="font-heading text-2xl md:text-3xl font-extrabold tabular-nums text-primary leading-none">
                      {lastMatch.score[idx] ?? 0}
                    </span>
                  </div>
                ))}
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
            </div>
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
          title="Najlepsi strzelcy"
          action={
            <Link
              to="/rankingi"
              className="text-xs font-bold uppercase tracking-wider text-primary hover:underline"
            >
              Ranking →
            </Link>
          }
        >
          {topScorers.length === 0 ? (
            <p className="text-sm text-muted-foreground">Brak danych strzeleckich.</p>
          ) : (
            <ul className="divide-y divide-outline-variant/35">
              {topScorers.map((s, idx) => (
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
                        „{s.nickname}” • {s.matches} m.
                      </p>
                    </div>
                  </div>
                  <Badge color={idx === 0 ? 'amber' : 'green'}>{s.goals} goli</Badge>
                </li>
              ))}
            </ul>
          )}
        </Card>

        <Card
          title="Najlepsi asystenci"
          action={
            <Link
              to="/statystyki"
              className="text-xs font-bold uppercase tracking-wider text-primary hover:underline"
            >
              Statystyki →
            </Link>
          }
        >
          {topAssists.length === 0 ? (
            <p className="text-sm text-muted-foreground">Brak danych o asystach.</p>
          ) : (
            <ul className="divide-y divide-outline-variant/35">
              {topAssists.map((s, idx) => (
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
                        „{s.nickname}” • {s.matches} m.
                      </p>
                    </div>
                  </div>
                  <Badge color={idx === 0 ? 'amber' : 'blue'}>{s.assists} as.</Badge>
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
              to="/rankingi"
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
