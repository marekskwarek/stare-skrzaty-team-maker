import type { DrawMode, DrawResult, Player, Position, TeamDraft } from '../types';

/** Domyślne nazwy i kolory drużyn (do 4 zespołów) */
export const DEFAULT_TEAM_PRESETS: Array<{ name: string; color: string }> = [
  { name: 'Zieloni', color: '#10b981' },
  { name: 'Biali', color: '#64748b' },
  { name: 'Czerwoni', color: '#ef4444' },
  { name: 'Niebiescy', color: '#3b82f6' },
];

/**
 * Tasuje kopię tablicy algorytmem Fisher-Yates.
 */
function shuffle<T>(items: T[]): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

/**
 * Sortuje zawodników malejąco po ocenie umiejętności; równe oceny tasuje losowo,
 * aby kolejne losowania nie były identyczne.
 */
function sortBySkillWithRandomTies(players: Player[]): Player[] {
  return shuffle(players).sort((a, b) => b.skill - a.skill);
}

function teamSum(players: Player[]): number {
  return players.reduce((acc, p) => acc + p.skill, 0);
}

function teamAvg(players: Player[]): number {
  if (players.length === 0) return 0;
  return teamSum(players) / players.length;
}

/**
 * Wyznacza miarę rozrzutu siły drużyn.
 * Gdy wszystkie drużyny mogą mieć równą liczebność, minimalizujemy rozrzut sum;
 * przy nierównych liczebnościach priorytetem jest różnica średnich (z rozstrzyganiem remisów przez sumę).
 */
function calculateSpread(buckets: Player[][], equalSizes: boolean): { primary: number; secondary: number } {
  const sums = buckets.map(teamSum);
  const avgs = buckets.map(teamAvg);
  const sumDiff = Math.max(...sums) - Math.min(...sums);
  const avgDiff = Math.max(...avgs) - Math.min(...avgs);

  return equalSizes
    ? { primary: sumDiff, secondary: avgDiff }
    : { primary: avgDiff, secondary: sumDiff };
}

function isStrictlyBetter(
  candidate: { primary: number; secondary: number },
  current: { primary: number; secondary: number },
): boolean {
  const eps = 1e-9;
  if (candidate.primary < current.primary - eps) return true;
  if (Math.abs(candidate.primary - current.primary) <= eps && candidate.secondary < current.secondary - eps) {
    return true;
  }
  return false;
}

/**
 * Lokalna optymalizacja przez zamianę par zawodników z pola między drużynami.
 * W trybie 'positions' zamieniani są wyłącznie zawodnicy na tej samej pozycji.
 */
function optimizeBySwaps(
  buckets: Player[][],
  equalSizes: boolean,
  requireSamePosition: boolean,
  maxIterations = 200,
): void {
  const teamCount = buckets.length;
  for (let iter = 0; iter < maxIterations; iter++) {
    let improved = false;
    let bestSpread = calculateSpread(buckets, equalSizes);
    let bestMove: { t1: number; i1: number; t2: number; i2: number } | null = null;

    for (let t1 = 0; t1 < teamCount; t1++) {
      for (let t2 = t1 + 1; t2 < teamCount; t2++) {
        for (let i1 = 0; i1 < buckets[t1].length; i1++) {
          const p1 = buckets[t1][i1];
          if (p1.position === 'GK') continue;

          for (let i2 = 0; i2 < buckets[t2].length; i2++) {
            const p2 = buckets[t2][i2];
            if (p2.position === 'GK') continue;
            if (requireSamePosition && p1.position !== p2.position) continue;
            if (p1.skill === p2.skill) continue;

            // Symuluj zamianę
            buckets[t1][i1] = p2;
            buckets[t2][i2] = p1;
            const nextSpread = calculateSpread(buckets, equalSizes);

            if (isStrictlyBetter(nextSpread, bestSpread)) {
              bestSpread = nextSpread;
              bestMove = { t1, i1, t2, i2 };
              improved = true;
            }

            // Cofnij symulację
            buckets[t1][i1] = p1;
            buckets[t2][i2] = p2;
          }
        }
      }
    }

    if (!improved || !bestMove) {
      break;
    }

    const { t1, i1, t2, i2 } = bestMove;
    const temp = buckets[t1][i1];
    buckets[t1][i1] = buckets[t2][i2];
    buckets[t2][i2] = temp;
  }
}

/**
 * Rozdziela wybranych zawodników na 2, 3 lub 4 drużyny zgodnie z wybranym trybem.
 * Bramkarze (GK) są zawsze rozdzielani automatycznie na początku, tak aby każda drużyna
 * otrzymała maksymalnie jednego bramkarza przed przydzieleniem kolejnych.
 */
export function drawTeams(players: Player[], teamCount: 2 | 3 | 4, mode: DrawMode): DrawResult {
  const buckets: Player[][] = Array.from({ length: teamCount }, () => []);
  const totalPlayers = players.length;
  const maxSize = Math.max(1, Math.ceil(totalPlayers / teamCount));
  const equalSizes = totalPlayers % teamCount === 0;

  // 1. Automatyczne rozdzielenie bramkarzy (round-robin)
  const goalkeepers = players.filter((p) => p.position === 'GK');
  const orderedGKs = mode === 'random' ? shuffle(goalkeepers) : sortBySkillWithRandomTies(goalkeepers);
  const gkStartOffset = mode === 'random' ? Math.floor(Math.random() * teamCount) : 0;

  orderedGKs.forEach((gk, idx) => {
    const targetTeam = (gkStartOffset + idx) % teamCount;
    buckets[targetTeam].push(gk);
  });

  // 2. Przydział zawodników z pola (non-GK)
  const outfield = players.filter((p) => p.position !== 'GK');

  if (mode === 'random') {
    const shuffledOutfield = shuffle(outfield);
    for (const player of shuffledOutfield) {
      // Wybierz drużynę o najmniejszej liczbie zawodników (poniżej limitu)
      const eligibleIndices = buckets
        .map((team, idx) => ({ idx, len: team.length }))
        .filter((t) => t.len < maxSize)
        .sort((a, b) => a.len - b.len);

      const target = eligibleIndices[0]?.idx ?? 0;
      buckets[target].push(player);
    }
  } else if (mode === 'balanced') {
    const sortedOutfield = sortBySkillWithRandomTies(outfield);
    for (const player of sortedOutfield) {
      const eligible = buckets
        .map((team, idx) => ({ idx, len: team.length, sum: teamSum(team) }))
        .filter((t) => t.len < maxSize)
        .sort((a, b) => (a.sum !== b.sum ? a.sum - b.sum : a.len - b.len));

      const target = eligible[0]?.idx ?? 0;
      buckets[target].push(player);
    }
    optimizeBySwaps(buckets, equalSizes, false, 200);
  } else {
    // Tryb 'positions': podział na grupy pozycyjne i zbilansowanie liczby graczy na każdej pozycji
    const positionOrder: Position[] = ['DEF', 'MID', 'FWD', 'UNI'];
    for (const pos of positionOrder) {
      const group = sortBySkillWithRandomTies(outfield.filter((p) => p.position === pos));
      for (const player of group) {
        const eligible = buckets
          .map((team, idx) => ({
            idx,
            len: team.length,
            posCount: team.filter((p) => p.position === pos).length,
            sum: teamSum(team),
          }))
          .filter((t) => t.len < maxSize)
          .sort((a, b) => {
            if (a.posCount !== b.posCount) return a.posCount - b.posCount;
            if (a.sum !== b.sum) return a.sum - b.sum;
            return a.len - b.len;
          });

        const target = eligible[0]?.idx ?? 0;
        buckets[target].push(player);
      }
    }
    optimizeBySwaps(buckets, equalSizes, true, 200);
  }

  // Sortowanie wewnętrzne składu w karcie drużyny: bramkarz na górze, potem wg oceny malejąco
  const positionWeight: Record<Position, number> = { GK: 0, DEF: 1, MID: 2, FWD: 3, UNI: 4 };
  const teams: TeamDraft[] = buckets.map((teamPlayers, idx) => {
    const sortedPlayers = [...teamPlayers].sort((a, b) => {
      if (positionWeight[a.position] !== positionWeight[b.position]) {
        return positionWeight[a.position] - positionWeight[b.position];
      }
      return b.skill - a.skill;
    });
    const sum = teamSum(sortedPlayers);
    const avg = sortedPlayers.length > 0 ? Number((sum / sortedPlayers.length).toFixed(2)) : 0;
    const preset = DEFAULT_TEAM_PRESETS[idx] ?? { name: `Drużyna ${idx + 1}`, color: '#10b981' };
    return {
      name: preset.name,
      color: preset.color,
      players: sortedPlayers,
      sum,
      avg,
    };
  });

  // Wyliczenie różnicy siły w % i procentowego zbalansowania na bazie średnich ocen
  const nonEmptyAvgs = teams.filter((t) => t.players.length > 0).map((t) => t.avg);
  let diffPct = 0;
  if (nonEmptyAvgs.length > 1) {
    const maxAvg = Math.max(...nonEmptyAvgs);
    const minAvg = Math.min(...nonEmptyAvgs);
    if (maxAvg > 0) {
      diffPct = Number((((maxAvg - minAvg) / maxAvg) * 100).toFixed(1));
    }
  }
  const balancePct = Number(Math.max(0, 100 - diffPct).toFixed(1));

  return {
    teams,
    balancePct,
    diffPct,
  };
}
