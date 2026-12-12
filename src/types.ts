/**
 * Główne typy domenowe aplikacji "Stare skrzaty team maker".
 */

export type Position = 'GK' | 'DEF' | 'MID' | 'FWD' | 'UNI';

export const POSITION_LABELS: Record<Position, string> = {
  GK: 'Bramkarz',
  DEF: 'Obrońca',
  MID: 'Pomocnik',
  FWD: 'Napastnik',
  UNI: 'Uniwersalny',
};

export const POSITION_SHORT: Record<Position, string> = {
  GK: 'BR',
  DEF: 'OB',
  MID: 'PO',
  FWD: 'NA',
  UNI: 'UN',
};

export type SurfaceType = 'trawa' | 'sztuczna' | 'hala' | 'orlik';

export const SURFACE_LABELS: Record<SurfaceType, string> = {
  trawa: 'Trawa naturalna',
  sztuczna: 'Sztuczna murawa',
  hala: 'Hala sportowa',
  orlik: 'Orlik',
};

export interface Player {
  id: string;
  firstName: string;
  lastName: string;
  nickname: string;
  position: Position;
  /** Ocena umiejętności w skali 1–10 */
  skill: number;
  active: boolean;
  /** Data dołączenia w formacie YYYY-MM-DD */
  joinedAt: string;
}

export interface Venue {
  id: string;
  name: string;
  address: string;
  surface: SurfaceType;
  notes?: string;
}

export interface Season {
  id: string;
  name: string;
  startDate: string;
  endDate?: string;
  archived: boolean;
}

export interface MatchTeam {
  name: string;
  color: string;
  playerIds: string[];
}

export interface Goal {
  id: string;
  /** Indeks drużyny w tablicy teams (0..3) */
  teamIndex: number;
  scorerId: string;
  assistId?: string;
}

export interface Match {
  id: string;
  seasonId: string;
  /** Data i godzina w formacie ISO (lub YYYY-MM-DDTHH:mm) */
  dateTime: string;
  venueId?: string;
  teams: MatchTeam[];
  /** Końcowy wynik odpowiadający indeksom tablicy teams */
  score: number[];
  goals: Goal[];
  mvpId?: string;
  notes?: string;
}

export interface AppData {
  players: Player[];
  venues: Venue[];
  seasons: Season[];
  matches: Match[];
  currentSeasonId: string;
  version: number;
}

export type DrawMode = 'random' | 'balanced' | 'positions';

export interface TeamDraft {
  name: string;
  color: string;
  players: Player[];
  sum: number;
  avg: number;
}

export interface DrawResult {
  teams: TeamDraft[];
  /** Procentowe zbalansowanie drużyn (0–100%) */
  balancePct: number;
  /** Różnica siły między najmocniejszą a najsłabszą drużyną w % */
  diffPct: number;
}

export interface PlayerStats {
  playerId: string;
  firstName: string;
  lastName: string;
  nickname: string;
  fullName: string;
  position: Position;
  skill: number;
  active: boolean;
  matches: number;
  wins: number;
  draws: number;
  losses: number;
  goals: number;
  assists: number;
  canadianPoints: number;
  mvpCount: number;
  /** Skuteczność zwycięstw w % (0–100) */
  winRate: number;
}

export interface PendingMatchDraft {
  teams: MatchTeam[];
}
