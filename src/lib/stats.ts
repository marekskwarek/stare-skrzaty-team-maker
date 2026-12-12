import type { AppData, Match, PlayerStats } from '../types';

/**
 * Określa wynik drużyny o danym indeksie w meczu 2-, 3- lub 4-drużynowym.
 * Najwyższy jednoznaczny wynik daje wygraną ('W'), remis na czele daje remis ('D'),
 * a niższy wynik oznacza porażkę ('L').
 */
export function matchResultForTeam(score: number[], teamIndex: number): 'W' | 'D' | 'L' {
  if (score.length === 0 || teamIndex < 0 || teamIndex >= score.length) {
    return 'D';
  }
  const maxScore = Math.max(...score);
  const winnersCount = score.filter((s) => s === maxScore).length;
  if (score[teamIndex] === maxScore) {
    return winnersCount === 1 ? 'W' : 'D';
  }
  return 'L';
}

/**
 * Oblicza zagregowane statystyki wszystkich zawodników dla wybranego sezonu lub łącznie ('all').
 * Obsługuje również przypadki historycznych ID usuniętych zawodników.
 */
export function computePlayerStats(data: AppData, seasonId: string | 'all' = 'all'): PlayerStats[] {
  const filteredMatches =
    seasonId === 'all' ? data.matches : data.matches.filter((m) => m.seasonId === seasonId);

  const statsMap = new Map<string, PlayerStats>();

  for (const player of data.players) {
    statsMap.set(player.id, {
      playerId: player.id,
      firstName: player.firstName,
      lastName: player.lastName,
      nickname: player.nickname,
      fullName: `${player.firstName} ${player.lastName}`.trim(),
      position: player.position,
      skill: player.skill,
      active: player.active,
      matches: 0,
      wins: 0,
      draws: 0,
      losses: 0,
      goals: 0,
      assists: 0,
      canadianPoints: 0,
      mvpCount: 0,
      winRate: 0,
    });
  }

  const ensureEntry = (playerId: string): PlayerStats => {
    const existing = statsMap.get(playerId);
    if (existing) return existing;
    const fallback: PlayerStats = {
      playerId,
      firstName: 'Usunięty',
      lastName: 'zawodnik',
      nickname: 'Brak danych',
      fullName: 'Usunięty zawodnik',
      position: 'UNI',
      skill: 5,
      active: false,
      matches: 0,
      wins: 0,
      draws: 0,
      losses: 0,
      goals: 0,
      assists: 0,
      canadianPoints: 0,
      mvpCount: 0,
      winRate: 0,
    };
    statsMap.set(playerId, fallback);
    return fallback;
  };

  for (const match of filteredMatches) {
    const seenInMatch = new Set<string>();

    match.teams.forEach((team, teamIndex) => {
      const outcome = matchResultForTeam(match.score, teamIndex);
      for (const playerId of team.playerIds) {
        if (seenInMatch.has(playerId)) continue;
        seenInMatch.add(playerId);

        const entry = ensureEntry(playerId);
        entry.matches += 1;
        if (outcome === 'W') entry.wins += 1;
        else if (outcome === 'D') entry.draws += 1;
        else entry.losses += 1;
      }
    });

    for (const goal of match.goals) {
      if (goal.scorerId) {
        ensureEntry(goal.scorerId).goals += 1;
      }
      if (goal.assistId) {
        ensureEntry(goal.assistId).assists += 1;
      }
    }

    if (match.mvpId) {
      ensureEntry(match.mvpId).mvpCount += 1;
    }
  }

  return Array.from(statsMap.values()).map((s) => ({
    ...s,
    canadianPoints: s.goals + s.assists,
    winRate: s.matches > 0 ? Number(((s.wins / s.matches) * 100).toFixed(1)) : 0,
  }));
}

/**
 * Zwraca posortowane mecze od najnowszego do najstarszego.
 */
export function sortMatchesDesc(matches: Match[]): Match[] {
  return [...matches].sort((a, b) => new Date(b.dateTime).getTime() - new Date(a.dateTime).getTime());
}

/**
 * Przygotowuje etykiety i liczby rozegranych meczów z ostatnich N miesięcy dla wykresu aktywności.
 */
export function getMonthlyMatchActivity(
  matches: Match[],
  monthsCount = 12,
  referenceDate = new Date(),
): { labels: string[]; counts: number[] } {
  const labels: string[] = [];
  const counts: number[] = [];

  const monthNames = ['Sty', 'Lut', 'Mar', 'Kwi', 'Maj', 'Cze', 'Lip', 'Sie', 'Wrz', 'Paź', 'Lis', 'Gru'];
  const bucketMap = new Map<string, number>();

  for (let offset = monthsCount - 1; offset >= 0; offset--) {
    const d = new Date(referenceDate.getFullYear(), referenceDate.getMonth() - offset, 1);
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
    const label = `${monthNames[d.getMonth()]} ${String(d.getFullYear()).slice(-2)}`;
    bucketMap.set(key, 0);
    labels.push(label);
  }

  for (const match of matches) {
    const d = new Date(match.dateTime);
    if (Number.isNaN(d.getTime())) continue;
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
    if (bucketMap.has(key)) {
      bucketMap.set(key, (bucketMap.get(key) ?? 0) + 1);
    }
  }

  for (const val of bucketMap.values()) {
    counts.push(val);
  }

  return { labels, counts };
}
