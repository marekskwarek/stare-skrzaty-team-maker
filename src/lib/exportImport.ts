import * as XLSX from 'xlsx';
import type { AppData, Player, Position } from '../types';
import { POSITION_LABELS } from '../types';
import { computePlayerStats, sortMatchesDesc } from './stats';

function triggerDownload(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

function todayStamp(): string {
  return new Date().toISOString().slice(0, 10);
}

function buildPlayersRows(data: AppData) {
  return data.players.map((p) => ({
    ID: p.id,
    Imię: p.firstName,
    Nazwisko: p.lastName,
    Pseudonim: p.nickname,
    Pozycja: POSITION_LABELS[p.position],
    Ocena: p.skill,
    Aktywny: p.active ? 'Tak' : 'Nie',
    'Data dołączenia': p.joinedAt,
  }));
}

function buildMatchesRows(data: AppData) {
  const playerMap = new Map(data.players.map((p) => [p.id, `${p.firstName} ${p.lastName} (${p.nickname})`]));
  const venueMap = new Map(data.venues.map((v) => [v.id, v.name]));
  const seasonMap = new Map(data.seasons.map((s) => [s.id, s.name]));

  return sortMatchesDesc(data.matches).map((m) => {
    const scoreStr = m.score.join(':');
    const teamsStr = m.teams
      .map((t) => `${t.name}: ${t.playerIds.map((id) => playerMap.get(id) ?? 'Usunięty').join(', ')}`)
      .join(' | ');
    const goalsStr = m.goals
      .map((g) => {
        const scorer = playerMap.get(g.scorerId) ?? 'Usunięty';
        const assist = g.assistId ? ` (as. ${playerMap.get(g.assistId) ?? 'Usunięty'})` : '';
        return `${scorer}${assist}`;
      })
      .join('; ');

    return {
      ID: m.id,
      Sezon: seasonMap.get(m.seasonId) ?? m.seasonId,
      'Data i godzina': m.dateTime.replace('T', ' '),
      Boisko: m.venueId ? (venueMap.get(m.venueId) ?? 'Nieznane') : '-',
      Drużyny: m.teams.map((t) => t.name).join(' vs '),
      Wynik: scoreStr,
      MVP: m.mvpId ? (playerMap.get(m.mvpId) ?? 'Usunięty') : '-',
      Składy: teamsStr,
      'Bramki i asysty': goalsStr || '-',
      Notatki: m.notes ?? '',
    };
  });
}

function buildStatsRows(data: AppData, seasonId: string | 'all' = 'all') {
  return computePlayerStats(data, seasonId).map((s) => ({
    Zawodnik: s.fullName,
    Pseudonim: s.nickname,
    Pozycja: POSITION_LABELS[s.position],
    Mecze: s.matches,
    Wygrane: s.wins,
    Remisy: s.draws,
    Porażki: s.losses,
    Gole: s.goals,
    Asysty: s.assists,
    'Kanadyjska (G+A)': s.canadianPoints,
    MVP: s.mvpCount,
    'Skuteczność (%)': s.winRate,
  }));
}

/**
 * Eksportuje pełen raport do pliku Excel (.xlsx) z arkuszami: Zawodnicy, Mecze, Statystyki.
 */
export function exportToExcel(data: AppData, seasonId: string | 'all' = 'all'): void {
  const wb = XLSX.utils.book_new();
  const wsPlayers = XLSX.utils.json_to_sheet(buildPlayersRows(data));
  const wsMatches = XLSX.utils.json_to_sheet(buildMatchesRows(data));
  const wsStats = XLSX.utils.json_to_sheet(buildStatsRows(data, seasonId));

  XLSX.utils.book_append_sheet(wb, wsPlayers, 'Zawodnicy');
  XLSX.utils.book_append_sheet(wb, wsMatches, 'Mecze');
  XLSX.utils.book_append_sheet(wb, wsStats, 'Statystyki');

  XLSX.writeFile(wb, `stare-skrzaty-raport-${todayStamp()}.xlsx`);
}

function rowsToCsv(rows: Record<string, string | number>[]): string {
  if (rows.length === 0) return '';
  const headers = Object.keys(rows[0]);
  const escapeCell = (value: string | number): string => {
    const str = String(value ?? '');
    if (/[",;\n\r]/.test(str)) {
      return `"${str.replace(/"/g, '""')}"`;
    }
    return str;
  };
  const lines = [
    headers.map(escapeCell).join(';'),
    ...rows.map((row) => headers.map((h) => escapeCell(row[h])).join(';')),
  ];
  return '\uFEFF' + lines.join('\r\n');
}

/**
 * Eksportuje wybraną tabelę ('players' | 'matches' | 'stats') do pliku CSV (UTF-8 BOM).
 */
export function exportToCsv(
  data: AppData,
  kind: 'players' | 'matches' | 'stats',
  seasonId: string | 'all' = 'all',
): void {
  const rows =
    kind === 'players'
      ? buildPlayersRows(data)
      : kind === 'matches'
        ? buildMatchesRows(data)
        : buildStatsRows(data, seasonId);

  const csv = rowsToCsv(rows);
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const label = kind === 'players' ? 'zawodnicy' : kind === 'matches' ? 'mecze' : 'statystyki';
  triggerDownload(blob, `stare-skrzaty-${label}-${todayStamp()}.csv`);
}

/**
 * Eksportuje pełną kopię zapasową aplikacji do pliku JSON.
 */
export function exportJsonBackup(data: AppData): void {
  const json = JSON.stringify(data, null, 2);
  const blob = new Blob([json], { type: 'application/json;charset=utf-8;' });
  triggerDownload(blob, `stare-skrzaty-backup-${todayStamp()}.json`);
}

const VALID_POSITIONS: Position[] = ['GK', 'DEF', 'MID', 'FWD', 'UNI'];

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

/**
 * Waliduje i parsuje kopię zapasową JSON przed nadpisaniem stanu aplikacji.
 */
export function parseJsonBackup(rawText: string): { ok: true; data: AppData } | { ok: false; error: string } {
  try {
    const parsed: unknown = JSON.parse(rawText);
    if (!isRecord(parsed)) {
      return { ok: false, error: 'Nieprawidłowy format pliku JSON (oczekiwano obiektu).' };
    }

    if (
      !Array.isArray(parsed.players) ||
      !Array.isArray(parsed.venues) ||
      !Array.isArray(parsed.seasons) ||
      !Array.isArray(parsed.matches)
    ) {
      return {
        ok: false,
        error: 'Brak wymaganych tablic (players, venues, seasons, matches) w kopii zapasowej.',
      };
    }

    for (const p of parsed.players) {
      if (
        !isRecord(p) ||
        typeof p.id !== 'string' ||
        typeof p.firstName !== 'string' ||
        typeof p.lastName !== 'string' ||
        !VALID_POSITIONS.includes(p.position as Position) ||
        typeof p.skill !== 'number'
      ) {
        return { ok: false, error: 'Błąd walidacji danych zawodnika w kopii zapasowej.' };
      }
    }

    for (const v of parsed.venues) {
      if (!isRecord(v) || typeof v.id !== 'string' || typeof v.name !== 'string') {
        return { ok: false, error: 'Błąd walidacji danych boiska w kopii zapasowej.' };
      }
    }

    for (const s of parsed.seasons) {
      if (!isRecord(s) || typeof s.id !== 'string' || typeof s.name !== 'string') {
        return { ok: false, error: 'Błąd walidacji danych sezonu w kopii zapasowej.' };
      }
    }

    for (const m of parsed.matches) {
      if (
        !isRecord(m) ||
        typeof m.id !== 'string' ||
        !Array.isArray(m.teams) ||
        !Array.isArray(m.score) ||
        !Array.isArray(m.goals)
      ) {
        return { ok: false, error: 'Błąd walidacji danych meczu w kopii zapasowej.' };
      }
    }

    const currentSeasonId =
      typeof parsed.currentSeasonId === 'string' && parsed.currentSeasonId
        ? parsed.currentSeasonId
        : (parsed.seasons[0] as { id?: string } | undefined)?.id ?? 'season-2026';

    return {
      ok: true,
      data: {
        players: parsed.players as AppData['players'],
        venues: parsed.venues as AppData['venues'],
        seasons: parsed.seasons as AppData['seasons'],
        matches: parsed.matches as AppData['matches'],
        currentSeasonId,
        version: typeof parsed.version === 'number' ? parsed.version : 1,
      },
    };
  } catch {
    return { ok: false, error: 'Nie udało się odczytać pliku JSON. Sprawdź poprawność składni.' };
  }
}

function normalizePosition(raw: unknown): Position {
  const val = String(raw ?? '').trim().toLowerCase();
  if (['gk', 'br', 'bramkarz', 'goalkeeper'].includes(val)) return 'GK';
  if (['def', 'ob', 'obrońca', 'obronca', 'defender'].includes(val)) return 'DEF';
  if (['mid', 'po', 'pomocnik', 'midfielder'].includes(val)) return 'MID';
  if (['fwd', 'na', 'napastnik', 'forward', 'striker'].includes(val)) return 'FWD';
  return 'UNI';
}

function normalizeActive(raw: unknown): boolean {
  if (typeof raw === 'boolean') return raw;
  const val = String(raw ?? 'tak').trim().toLowerCase();
  if (['nie', 'no', 'false', '0', 'n', 'nieaktywny'].includes(val)) return false;
  return true;
}

function getField(row: Record<string, unknown>, keys: string[]): unknown {
  const entries = Object.entries(row);
  for (const key of keys) {
    const match = entries.find(([k]) => k.trim().toLowerCase() === key.toLowerCase());
    if (match !== undefined && match[1] !== '') return match[1];
  }
  return undefined;
}

/**
 * Importuje listę zawodników z pliku CSV lub Excel (.xlsx / .xls).
 */
export async function importPlayersFromFile(file: File): Promise<{
  ok: boolean;
  players: Player[];
  warnings: string[];
  error?: string;
}> {
  try {
    const buffer = await file.arrayBuffer();
    const workbook = XLSX.read(buffer, { type: 'array' });
    const firstSheetName = workbook.SheetNames[0];
    if (!firstSheetName) {
      return { ok: false, players: [], warnings: [], error: 'Plik nie zawiera żadnego arkusza.' };
    }

    const sheet = workbook.Sheets[firstSheetName];
    const rows = XLSX.utils.sheet_to_json<Record<string, unknown>>(sheet, { defval: '' });

    if (rows.length === 0) {
      return { ok: false, players: [], warnings: [], error: 'Arkusz jest pusty.' };
    }

    const players: Player[] = [];
    const warnings: string[] = [];

    rows.forEach((row, index) => {
      const firstName = String(getField(row, ['Imię', 'Imie', 'firstName', 'first_name']) ?? '').trim();
      const lastName = String(getField(row, ['Nazwisko', 'lastName', 'last_name']) ?? '').trim();

      if (!firstName && !lastName) {
        warnings.push(`Wiersz ${index + 2}: pominięto z powodu braku imienia i nazwiska.`);
        return;
      }

      const nicknameRaw = String(getField(row, ['Pseudonim', 'Ksywa', 'nickname']) ?? '').trim();
      const posRaw = getField(row, ['Pozycja', 'position', 'pos']);
      const skillRaw = Number(getField(row, ['Ocena', 'Umiejętności', 'Umiejetnosci', 'skill', 'rating']));
      const activeRaw = getField(row, ['Aktywny', 'Status', 'active']);
      const joinedRaw = String(
        getField(row, ['Data dołączenia', 'Data dolaczenia', 'joinedAt', 'joined_at']) ?? '',
      ).trim();

      const skill = Number.isFinite(skillRaw) ? Math.min(10, Math.max(1, Math.round(skillRaw))) : 5;
      const joinedAt = /^\d{4}-\d{2}-\d{2}$/.test(joinedRaw) ? joinedRaw : todayStamp();

      players.push({
        id: crypto.randomUUID(),
        firstName: firstName || 'Zawodnik',
        lastName: lastName || `#${index + 1}`,
        nickname: nicknameRaw || firstName || 'Skrzat',
        position: normalizePosition(posRaw),
        skill,
        active: normalizeActive(activeRaw),
        joinedAt,
      });
    });

    if (players.length === 0) {
      return {
        ok: false,
        players: [],
        warnings,
        error: 'Nie znaleziono żadnych poprawnych rekordów zawodników. Wymagane kolumny np.: Imię, Nazwisko, Pseudonim, Pozycja, Ocena.',
      };
    }

    return { ok: true, players, warnings };
  } catch {
    return {
      ok: false,
      players: [],
      warnings: [],
      error: 'Nie udało się przetworzyć pliku CSV/Excel.',
    };
  }
}
