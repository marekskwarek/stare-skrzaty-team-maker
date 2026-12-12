import type { AppData, Match, Player, Season, Venue } from '../types';

/**
 * Przykładowi zawodnicy (20 osób) - mieszanka pozycji, ocen 3-10, 18 aktywnych + 2 nieaktywnych.
 */
export const SAMPLE_PLAYERS: Player[] = [
  { id: 'p-01', firstName: 'Tomasz', lastName: 'Kowalski', nickname: 'Rękawica', position: 'GK', skill: 8, active: true, joinedAt: '2024-03-10' },
  { id: 'p-02', firstName: 'Marcin', lastName: 'Nowak', nickname: 'Pantera', position: 'GK', skill: 7, active: true, joinedAt: '2024-04-02' },
  { id: 'p-03', firstName: 'Łukasz', lastName: 'Zieliński', nickname: 'Kocur', position: 'GK', skill: 6, active: true, joinedAt: '2025-01-15' },
  { id: 'p-04', firstName: 'Piotr', lastName: 'Wiśniewski', nickname: 'Mur', position: 'DEF', skill: 9, active: true, joinedAt: '2023-09-01' },
  { id: 'p-05', firstName: 'Krzysztof', lastName: 'Wójcik', nickname: 'Żelazo', position: 'DEF', skill: 8, active: true, joinedAt: '2024-01-20' },
  { id: 'p-06', firstName: 'Adam', lastName: 'Kamiński', nickname: 'Czołg', position: 'DEF', skill: 6, active: true, joinedAt: '2024-06-11' },
  { id: 'p-07', firstName: 'Paweł', lastName: 'Lewandowski', nickname: 'Profesor', position: 'DEF', skill: 7, active: true, joinedAt: '2025-02-05' },
  { id: 'p-08', firstName: 'Michał', lastName: 'Szymański', nickname: 'Skała', position: 'DEF', skill: 5, active: false, joinedAt: '2024-05-18' },
  { id: 'p-09', firstName: 'Jakub', lastName: 'Dąbrowski', nickname: 'Dyrygent', position: 'MID', skill: 10, active: true, joinedAt: '2023-08-14' },
  { id: 'p-10', firstName: 'Mateusz', lastName: 'Kozłowski', nickname: 'Silnik', position: 'MID', skill: 8, active: true, joinedAt: '2024-02-22' },
  { id: 'p-11', firstName: 'Bartosz', lastName: 'Jankowski', nickname: 'Czarodziej', position: 'MID', skill: 9, active: true, joinedAt: '2024-03-29' },
  { id: 'p-12', firstName: 'Rafał', lastName: 'Mazur', nickname: 'Błyskawica', position: 'MID', skill: 7, active: true, joinedAt: '2025-03-12' },
  { id: 'p-13', firstName: 'Grzegorz', lastName: 'Krawczyk', nickname: 'Płuco', position: 'MID', skill: 6, active: true, joinedAt: '2025-04-08' },
  { id: 'p-14', firstName: 'Dawid', lastName: 'Piotrowski', nickname: 'Sniper', position: 'FWD', skill: 9, active: true, joinedAt: '2023-11-03' },
  { id: 'p-15', firstName: 'Sebastian', lastName: 'Grabowski', nickname: 'Kanonier', position: 'FWD', skill: 8, active: true, joinedAt: '2024-05-09' },
  { id: 'p-16', firstName: 'Maciej', lastName: 'Pawłowski', nickname: 'Lis', position: 'FWD', skill: 7, active: true, joinedAt: '2024-09-17' },
  { id: 'p-17', firstName: 'Kamil', lastName: 'Michalski', nickname: 'Strzała', position: 'FWD', skill: 5, active: true, joinedAt: '2025-05-20' },
  { id: 'p-18', firstName: 'Wojciech', lastName: 'Król', nickname: 'Skrzat', position: 'UNI', skill: 8, active: true, joinedAt: '2023-08-01' },
  { id: 'p-19', firstName: 'Damian', lastName: 'Wieczorek', nickname: 'Joker', position: 'UNI', skill: 7, active: true, joinedAt: '2024-10-12' },
  { id: 'p-20', firstName: 'Artur', lastName: 'Wróbel', nickname: 'Weteran', position: 'UNI', skill: 4, active: false, joinedAt: '2023-10-04' },
];

/**
 * Przykładowe boiska / miejsca rozgrywania meczów.
 */
export const SAMPLE_VENUES: Venue[] = [
  {
    id: 'v-01',
    name: 'Orlik przy Szkole nr 12',
    address: 'ul. Sportowa 14',
    surface: 'orlik',
    notes: 'Oświetlenie do 22:00, szatnia po prawej stronie.',
  },
  {
    id: 'v-02',
    name: 'Arena Zielone Skrzaty',
    address: 'ul. Leśna 88',
    surface: 'sztuczna',
    notes: 'Pełnowymiarowe boisko 7x7 pod balonem.',
  },
  {
    id: 'v-03',
    name: 'Hala Miejska OSiR',
    address: 'al. Piłkarska 3',
    surface: 'hala',
    notes: 'Wymagane obuwie halowe z jasną podeszwą.',
  },
];

export const SAMPLE_SEASONS: Season[] = [
  {
    id: 'season-2026',
    name: 'Sezon 2026',
    startDate: '2026-01-01',
    archived: false,
  },
];

/**
 * 8 przykładowych meczów rozłożonych na kilka ostatnich miesięcy 2026 roku.
 */
export const SAMPLE_MATCHES: Match[] = [
  {
    id: 'm-01',
    seasonId: 'season-2026',
    dateTime: '2026-05-14T19:30',
    venueId: 'v-01',
    teams: [
      { name: 'Zieloni', color: '#10b981', playerIds: ['p-01', 'p-04', 'p-06', 'p-09', 'p-12', 'p-14', 'p-18'] },
      { name: 'Biali', color: '#64748b', playerIds: ['p-02', 'p-05', 'p-07', 'p-10', 'p-11', 'p-15', 'p-16'] },
    ],
    score: [5, 4],
    goals: [
      { id: 'g-01-1', teamIndex: 0, scorerId: 'p-14', assistId: 'p-09' },
      { id: 'g-01-2', teamIndex: 0, scorerId: 'p-09', assistId: 'p-18' },
      { id: 'g-01-3', teamIndex: 0, scorerId: 'p-14', assistId: 'p-12' },
      { id: 'g-01-4', teamIndex: 0, scorerId: 'p-18', assistId: 'p-09' },
      { id: 'g-01-5', teamIndex: 0, scorerId: 'p-14' },
      { id: 'g-01-6', teamIndex: 1, scorerId: 'p-15', assistId: 'p-11' },
      { id: 'g-01-7', teamIndex: 1, scorerId: 'p-16', assistId: 'p-10' },
      { id: 'g-01-8', teamIndex: 1, scorerId: 'p-11', assistId: 'p-15' },
      { id: 'g-01-9', teamIndex: 1, scorerId: 'p-15', assistId: 'p-11' },
    ],
    mvpId: 'p-14',
    notes: 'Zacięte otwarcie wiosny, zwycięski gol w ostatniej minucie.',
  },
  {
    id: 'm-02',
    seasonId: 'season-2026',
    dateTime: '2026-06-11T20:00',
    venueId: 'v-01',
    teams: [
      { name: 'Zieloni', color: '#10b981', playerIds: ['p-01', 'p-05', 'p-07', 'p-11', 'p-13', 'p-15', 'p-19'] },
      { name: 'Biali', color: '#64748b', playerIds: ['p-02', 'p-04', 'p-06', 'p-09', 'p-10', 'p-14', 'p-17'] },
    ],
    score: [3, 3],
    goals: [
      { id: 'g-02-1', teamIndex: 0, scorerId: 'p-15', assistId: 'p-11' },
      { id: 'g-02-2', teamIndex: 0, scorerId: 'p-11', assistId: 'p-19' },
      { id: 'g-02-3', teamIndex: 0, scorerId: 'p-19', assistId: 'p-11' },
      { id: 'g-02-4', teamIndex: 1, scorerId: 'p-14', assistId: 'p-09' },
      { id: 'g-02-5', teamIndex: 1, scorerId: 'p-09', assistId: 'p-10' },
      { id: 'g-02-6', teamIndex: 1, scorerId: 'p-17', assistId: 'p-09' },
    ],
    mvpId: 'p-11',
  },
  {
    id: 'm-03',
    seasonId: 'season-2026',
    dateTime: '2026-07-09T19:00',
    venueId: 'v-02',
    teams: [
      { name: 'Zieloni', color: '#10b981', playerIds: ['p-02', 'p-04', 'p-09', 'p-13', 'p-16', 'p-18'] },
      { name: 'Biali', color: '#64748b', playerIds: ['p-01', 'p-05', 'p-10', 'p-11', 'p-14', 'p-19'] },
    ],
    score: [4, 6],
    goals: [
      { id: 'g-03-1', teamIndex: 0, scorerId: 'p-16', assistId: 'p-09' },
      { id: 'g-03-2', teamIndex: 0, scorerId: 'p-18', assistId: 'p-09' },
      { id: 'g-03-3', teamIndex: 0, scorerId: 'p-09', assistId: 'p-16' },
      { id: 'g-03-4', teamIndex: 0, scorerId: 'p-16', assistId: 'p-18' },
      { id: 'g-03-5', teamIndex: 1, scorerId: 'p-14', assistId: 'p-11' },
      { id: 'g-03-6', teamIndex: 1, scorerId: 'p-14', assistId: 'p-10' },
      { id: 'g-03-7', teamIndex: 1, scorerId: 'p-11', assistId: 'p-14' },
      { id: 'g-03-8', teamIndex: 1, scorerId: 'p-19', assistId: 'p-11' },
      { id: 'g-03-9', teamIndex: 1, scorerId: 'p-10', assistId: 'p-05' },
      { id: 'g-03-10', teamIndex: 1, scorerId: 'p-14' },
    ],
    mvpId: 'p-14',
  },
  {
    id: 'm-04',
    seasonId: 'season-2026',
    dateTime: '2026-08-20T19:30',
    venueId: 'v-01',
    teams: [
      { name: 'Zieloni', color: '#10b981', playerIds: ['p-01', 'p-04', 'p-07', 'p-10', 'p-12', 'p-15', 'p-18'] },
      { name: 'Biali', color: '#64748b', playerIds: ['p-03', 'p-05', 'p-06', 'p-09', 'p-11', 'p-16', 'p-17'] },
    ],
    score: [7, 4],
    goals: [
      { id: 'g-04-1', teamIndex: 0, scorerId: 'p-15', assistId: 'p-10' },
      { id: 'g-04-2', teamIndex: 0, scorerId: 'p-15', assistId: 'p-18' },
      { id: 'g-04-3', teamIndex: 0, scorerId: 'p-18', assistId: 'p-12' },
      { id: 'g-04-4', teamIndex: 0, scorerId: 'p-12', assistId: 'p-15' },
      { id: 'g-04-5', teamIndex: 0, scorerId: 'p-15', assistId: 'p-04' },
      { id: 'g-04-6', teamIndex: 0, scorerId: 'p-10', assistId: 'p-18' },
      { id: 'g-04-7', teamIndex: 0, scorerId: 'p-04' },
      { id: 'g-04-8', teamIndex: 1, scorerId: 'p-11', assistId: 'p-09' },
      { id: 'g-04-9', teamIndex: 1, scorerId: 'p-16', assistId: 'p-09' },
      { id: 'g-04-10', teamIndex: 1, scorerId: 'p-09', assistId: 'p-11' },
      { id: 'g-04-11', teamIndex: 1, scorerId: 'p-17', assistId: 'p-16' },
    ],
    mvpId: 'p-15',
  },
  {
    id: 'm-05',
    seasonId: 'season-2026',
    dateTime: '2026-09-17T20:00',
    venueId: 'v-02',
    teams: [
      { name: 'Zieloni', color: '#10b981', playerIds: ['p-01', 'p-05', 'p-09', 'p-12', 'p-14', 'p-19'] },
      { name: 'Biali', color: '#64748b', playerIds: ['p-02', 'p-04', 'p-10', 'p-13', 'p-15', 'p-18'] },
      { name: 'Czerwoni', color: '#ef4444', playerIds: ['p-03', 'p-06', 'p-07', 'p-11', 'p-16', 'p-17'] },
    ],
    score: [5, 3, 2],
    goals: [
      { id: 'g-05-1', teamIndex: 0, scorerId: 'p-14', assistId: 'p-09' },
      { id: 'g-05-2', teamIndex: 0, scorerId: 'p-09', assistId: 'p-19' },
      { id: 'g-05-3', teamIndex: 0, scorerId: 'p-14', assistId: 'p-12' },
      { id: 'g-05-4', teamIndex: 0, scorerId: 'p-19', assistId: 'p-09' },
      { id: 'g-05-5', teamIndex: 0, scorerId: 'p-12' },
      { id: 'g-05-6', teamIndex: 1, scorerId: 'p-15', assistId: 'p-18' },
      { id: 'g-05-7', teamIndex: 1, scorerId: 'p-18', assistId: 'p-10' },
      { id: 'g-05-8', teamIndex: 1, scorerId: 'p-15', assistId: 'p-04' },
      { id: 'g-05-9', teamIndex: 2, scorerId: 'p-11', assistId: 'p-16' },
      { id: 'g-05-10', teamIndex: 2, scorerId: 'p-16', assistId: 'p-11' },
    ],
    mvpId: 'p-09',
    notes: 'Turniej trzech drużyn — każdy z każdym, łączna tabela bramek.',
  },
  {
    id: 'm-06',
    seasonId: 'season-2026',
    dateTime: '2026-10-15T20:30',
    venueId: 'v-02',
    teams: [
      { name: 'Zieloni', color: '#10b981', playerIds: ['p-02', 'p-04', 'p-06', 'p-11', 'p-13', 'p-14', 'p-18'] },
      { name: 'Biali', color: '#64748b', playerIds: ['p-01', 'p-05', 'p-07', 'p-09', 'p-10', 'p-15', 'p-19'] },
    ],
    score: [4, 5],
    goals: [
      { id: 'g-06-1', teamIndex: 0, scorerId: 'p-14', assistId: 'p-11' },
      { id: 'g-06-2', teamIndex: 0, scorerId: 'p-18', assistId: 'p-04' },
      { id: 'g-06-3', teamIndex: 0, scorerId: 'p-11', assistId: 'p-14' },
      { id: 'g-06-4', teamIndex: 0, scorerId: 'p-14', assistId: 'p-18' },
      { id: 'g-06-5', teamIndex: 1, scorerId: 'p-15', assistId: 'p-09' },
      { id: 'g-06-6', teamIndex: 1, scorerId: 'p-09', assistId: 'p-10' },
      { id: 'g-06-7', teamIndex: 1, scorerId: 'p-19', assistId: 'p-09' },
      { id: 'g-06-8', teamIndex: 1, scorerId: 'p-10', assistId: 'p-15' },
      { id: 'g-06-9', teamIndex: 1, scorerId: 'p-15', assistId: 'p-19' },
    ],
    mvpId: 'p-09',
  },
  {
    id: 'm-07',
    seasonId: 'season-2026',
    dateTime: '2026-11-12T21:00',
    venueId: 'v-03',
    teams: [
      { name: 'Zieloni', color: '#10b981', playerIds: ['p-01', 'p-04', 'p-09', 'p-12', 'p-16', 'p-18'] },
      { name: 'Biali', color: '#64748b', playerIds: ['p-03', 'p-05', 'p-10', 'p-11', 'p-14', 'p-17'] },
    ],
    score: [6, 5],
    goals: [
      { id: 'g-07-1', teamIndex: 0, scorerId: 'p-18', assistId: 'p-09' },
      { id: 'g-07-2', teamIndex: 0, scorerId: 'p-16', assistId: 'p-12' },
      { id: 'g-07-3', teamIndex: 0, scorerId: 'p-09', assistId: 'p-18' },
      { id: 'g-07-4', teamIndex: 0, scorerId: 'p-16', assistId: 'p-09' },
      { id: 'g-07-5', teamIndex: 0, scorerId: 'p-12', assistId: 'p-04' },
      { id: 'g-07-6', teamIndex: 0, scorerId: 'p-18', assistId: 'p-01' },
      { id: 'g-07-7', teamIndex: 1, scorerId: 'p-14', assistId: 'p-11' },
      { id: 'g-07-8', teamIndex: 1, scorerId: 'p-11', assistId: 'p-10' },
      { id: 'g-07-9', teamIndex: 1, scorerId: 'p-14', assistId: 'p-11' },
      { id: 'g-07-10', teamIndex: 1, scorerId: 'p-17', assistId: 'p-14' },
      { id: 'g-07-11', teamIndex: 1, scorerId: 'p-10' },
    ],
    mvpId: 'p-18',
    notes: 'Świetna postawa bramkarzy mimo wysokiego wyniku na hali.',
  },
  {
    id: 'm-08',
    seasonId: 'season-2026',
    dateTime: '2026-12-03T20:00',
    venueId: 'v-03',
    teams: [
      { name: 'Zieloni', color: '#10b981', playerIds: ['p-02', 'p-05', 'p-07', 'p-09', 'p-13', 'p-15', 'p-19'] },
      { name: 'Biali', color: '#64748b', playerIds: ['p-01', 'p-04', 'p-06', 'p-10', 'p-11', 'p-14', 'p-18'] },
    ],
    score: [4, 6],
    goals: [
      { id: 'g-08-1', teamIndex: 0, scorerId: 'p-15', assistId: 'p-09' },
      { id: 'g-08-2', teamIndex: 0, scorerId: 'p-19', assistId: 'p-13' },
      { id: 'g-08-3', teamIndex: 0, scorerId: 'p-09', assistId: 'p-15' },
      { id: 'g-08-4', teamIndex: 0, scorerId: 'p-15', assistId: 'p-09' },
      { id: 'g-08-5', teamIndex: 1, scorerId: 'p-14', assistId: 'p-11' },
      { id: 'g-08-6', teamIndex: 1, scorerId: 'p-18', assistId: 'p-10' },
      { id: 'g-08-7', teamIndex: 1, scorerId: 'p-14', assistId: 'p-18' },
      { id: 'g-08-8', teamIndex: 1, scorerId: 'p-11', assistId: 'p-04' },
      { id: 'g-08-9', teamIndex: 1, scorerId: 'p-14', assistId: 'p-11' },
      { id: 'g-08-10', teamIndex: 1, scorerId: 'p-10', assistId: 'p-14' },
    ],
    mvpId: 'p-14',
    notes: 'Mikołajkowe granie na hali OSiR.',
  },
];

export function createSampleData(): AppData {
  return {
    players: SAMPLE_PLAYERS.map((p) => ({ ...p })),
    venues: SAMPLE_VENUES.map((v) => ({ ...v })),
    seasons: SAMPLE_SEASONS.map((s) => ({ ...s })),
    matches: SAMPLE_MATCHES.map((m) => ({
      ...m,
      teams: m.teams.map((t) => ({ ...t, playerIds: [...t.playerIds] })),
      score: [...m.score],
      goals: m.goals.map((g) => ({ ...g })),
    })),
    currentSeasonId: 'season-2026',
    version: 1,
  };
}
