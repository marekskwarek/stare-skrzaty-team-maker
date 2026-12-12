import {
  collection,
  deleteDoc,
  deleteField,
  doc,
  getDocs,
  onSnapshot,
  query,
  runTransaction,
  setDoc,
  updateDoc,
  where,
  writeBatch,
  type WriteBatch,
} from 'firebase/firestore';
import {
  createContext,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import { createSampleData } from '../data/sampleData';
import { db } from '../lib/firebase';
import type { AppData, Match, PendingMatchDraft, Player, Season, Venue } from '../types';

const BATCH_CHUNK_LIMIT = 450;

type SnapshotSourceKey = 'players' | 'venues' | 'seasons' | 'matches' | 'meta';

function createEmptyAppData(): AppData {
  return {
    players: [],
    venues: [],
    seasons: [],
    matches: [],
    currentSeasonId: '',
    version: 1,
  };
}

function formatFirestoreError(prefix: string, err: unknown): string {
  const detail = err instanceof Error ? err.message : String(err);
  return `${prefix}: ${detail}`;
}

/**
 * Dzieli listę operacji zapisu/usunięcia na paczki po maks. 450 operacji (limit Firestore to 500).
 */
async function commitInChunks(ops: Array<(batch: WriteBatch) => void>): Promise<void> {
  for (let i = 0; i < ops.length; i += BATCH_CHUNK_LIMIT) {
    const batch = writeBatch(db);
    const slice = ops.slice(i, i + BATCH_CHUNK_LIMIT);
    slice.forEach((op) => op(batch));
    await batch.commit();
  }
}

interface DataContextValue {
  data: AppData;
  loading: boolean;
  syncError: string | null;
  clearSyncError: () => void;
  pendingMatchDraft: PendingMatchDraft | null;
  setPendingMatchDraft: (draft: PendingMatchDraft | null) => void;
  isPlayerUsedInMatches: (playerId: string) => boolean;
  addPlayer: (player: Omit<Player, 'id'>) => void;
  updatePlayer: (player: Player) => void;
  deletePlayer: (id: string) => void;
  togglePlayerActive: (id: string) => void;
  importPlayers: (players: Player[], replaceExisting: boolean) => void;
  addVenue: (venue: Omit<Venue, 'id'>) => void;
  updateVenue: (venue: Venue) => void;
  deleteVenue: (id: string) => void;
  addMatch: (match: Omit<Match, 'id'>) => void;
  updateMatch: (match: Match) => void;
  deleteMatch: (id: string) => void;
  archiveCurrentSeason: (newSeasonName: string) => void;
  setCurrentSeason: (seasonId: string) => void;
  resetStats: (scope: 'current' | 'all') => void;
  importBackup: (data: AppData) => void;
  restoreSampleData: () => void;
}

const DataContext = createContext<DataContextValue | undefined>(undefined);

/**
 * Główny magazyn danych aplikacji zsynchronizowany w czasie rzeczywistym z Cloud Firestore.
 */
export function DataProvider({ children }: { children: ReactNode }) {
  const [data, setData] = useState<AppData>(createEmptyAppData);
  const [loading, setLoading] = useState(true);
  const [syncError, setSyncError] = useState<string | null>(null);
  const [pendingMatchDraft, setPendingMatchDraft] = useState<PendingMatchDraft | null>(null);

  const readySourcesRef = useRef<Set<SnapshotSourceKey>>(new Set());
  const bootstrappingRef = useRef(false);

  useEffect(() => {
    const markReady = (source: SnapshotSourceKey) => {
      readySourcesRef.current.add(source);
      if (readySourcesRef.current.size >= 5) {
        setLoading(false);
      }
    };

    const handleListenerError = (label: string, err: unknown) => {
      setSyncError(formatFirestoreError(`Błąd synchronizacji (${label})`, err));
      setLoading(false);
    };

    const unsubPlayers = onSnapshot(
      collection(db, 'players'),
      (snap) => {
        const players = snap.docs
          .map((d) => d.data() as Player)
          .sort((a, b) =>
            `${a.lastName} ${a.firstName}`.localeCompare(`${b.lastName} ${b.firstName}`, 'pl'),
          );
        setData((prev) => ({ ...prev, players }));
        markReady('players');
      },
      (err) => handleListenerError('zawodnicy', err),
    );

    const unsubVenues = onSnapshot(
      collection(db, 'venues'),
      (snap) => {
        const venues = snap.docs
          .map((d) => d.data() as Venue)
          .sort((a, b) => a.name.localeCompare(b.name, 'pl'));
        setData((prev) => ({ ...prev, venues }));
        markReady('venues');
      },
      (err) => handleListenerError('boiska', err),
    );

    const unsubSeasons = onSnapshot(
      collection(db, 'seasons'),
      (snap) => {
        const seasons = snap.docs
          .map((d) => d.data() as Season)
          .sort((a, b) => a.startDate.localeCompare(b.startDate));
        setData((prev) => ({ ...prev, seasons }));
        markReady('seasons');
      },
      (err) => handleListenerError('sezony', err),
    );

    const unsubMatches = onSnapshot(
      collection(db, 'matches'),
      (snap) => {
        const matches = snap.docs
          .map((d) => d.data() as Match)
          .sort((a, b) => b.dateTime.localeCompare(a.dateTime));
        setData((prev) => ({ ...prev, matches }));
        markReady('matches');
      },
      (err) => handleListenerError('mecze', err),
    );

    const metaRef = doc(db, 'meta', 'app');
    const unsubMeta = onSnapshot(
      metaRef,
      (snap) => {
        if (!snap.exists()) {
          // Tworzymy pierwszy pusty sezon tylko po potwierdzeniu z serwera (nie z pustego cache),
          // wewnątrz transakcji, aby uniknąć duplikatów przy równoczesnym otwarciu przez wielu użytkowników.
          if (!snap.metadata.fromCache && !bootstrappingRef.current) {
            bootstrappingRef.current = true;
            void runTransaction(db, async (tx) => {
              const existingMeta = await tx.get(metaRef);
              if (existingMeta.exists()) return;

              const seasonId = crypto.randomUUID();
              const today = new Date().toISOString().slice(0, 10);
              const initialSeason: Season = {
                id: seasonId,
                name: `Sezon ${new Date().getFullYear()}`,
                startDate: today,
                archived: false,
              };
              tx.set(doc(db, 'seasons', seasonId), initialSeason);
              tx.set(metaRef, { currentSeasonId: seasonId, version: 1 });
            })
              .catch((err) => {
                setSyncError(
                  formatFirestoreError('Nie udało się zainicjalizować początkowego sezonu', err),
                );
                markReady('meta');
              })
              .finally(() => {
                bootstrappingRef.current = false;
              });
          }
          return;
        }

        const meta = snap.data() as { currentSeasonId?: string; version?: number };
        setData((prev) => ({
          ...prev,
          currentSeasonId: meta.currentSeasonId || prev.currentSeasonId,
          version: typeof meta.version === 'number' ? meta.version : prev.version,
        }));
        markReady('meta');
      },
      (err) => handleListenerError('konfiguracja', err),
    );

    return () => {
      unsubPlayers();
      unsubVenues();
      unsubSeasons();
      unsubMatches();
      unsubMeta();
    };
  }, []);

  const runMutation = (errorPrefix: string, task: () => Promise<void>) => {
    void task().catch((err) => {
      setSyncError(formatFirestoreError(errorPrefix, err));
    });
  };

  const clearSyncError = () => setSyncError(null);

  const isPlayerUsedInMatches = (playerId: string): boolean => {
    return data.matches.some(
      (m) =>
        m.mvpId === playerId ||
        m.teams.some((t) => t.playerIds.includes(playerId)) ||
        m.goals.some((g) => g.scorerId === playerId || g.assistId === playerId),
    );
  };

  const addPlayer = (payload: Omit<Player, 'id'>) => {
    runMutation('Nie udało się dodać zawodnika', async () => {
      const id = crypto.randomUUID();
      await setDoc(doc(db, 'players', id), { ...payload, id });
    });
  };

  const updatePlayer = (player: Player) => {
    runMutation('Nie udało się zaktualizować zawodnika', async () => {
      await setDoc(doc(db, 'players', player.id), player);
    });
  };

  const deletePlayer = (id: string) => {
    runMutation('Nie udało się usunąć zawodnika', async () => {
      await deleteDoc(doc(db, 'players', id));
    });
  };

  const togglePlayerActive = (id: string) => {
    const current = data.players.find((p) => p.id === id);
    if (!current) return;
    runMutation('Nie udało się zmienić statusu zawodnika', async () => {
      await updateDoc(doc(db, 'players', id), { active: !current.active });
    });
  };

  const importPlayers = (players: Player[], replaceExisting: boolean) => {
    runMutation('Nie udało się zaimportować zawodników', async () => {
      const ops: Array<(batch: WriteBatch) => void> = [];
      if (replaceExisting) {
        const existingSnap = await getDocs(collection(db, 'players'));
        const nextIds = new Set(players.map((p) => p.id));
        existingSnap.docs.forEach((d) => {
          if (!nextIds.has(d.id)) {
            ops.push((batch) => batch.delete(d.ref));
          }
        });
      }
      players.forEach((p) => {
        ops.push((batch) => batch.set(doc(db, 'players', p.id), p));
      });
      await commitInChunks(ops);
    });
  };

  const addVenue = (payload: Omit<Venue, 'id'>) => {
    runMutation('Nie udało się dodać boiska', async () => {
      const id = crypto.randomUUID();
      await setDoc(doc(db, 'venues', id), { ...payload, id });
    });
  };

  const updateVenue = (venue: Venue) => {
    runMutation('Nie udało się zaktualizować boiska', async () => {
      await setDoc(doc(db, 'venues', venue.id), venue);
    });
  };

  const deleteVenue = (id: string) => {
    runMutation('Nie udało się usunąć boiska', async () => {
      const affectedMatches = await getDocs(
        query(collection(db, 'matches'), where('venueId', '==', id)),
      );
      const ops: Array<(batch: WriteBatch) => void> = [
        (batch) => batch.delete(doc(db, 'venues', id)),
        ...affectedMatches.docs.map(
          (matchDoc) => (batch: WriteBatch) =>
            batch.update(matchDoc.ref, { venueId: deleteField() }),
        ),
      ];
      await commitInChunks(ops);
    });
  };

  const addMatch = (payload: Omit<Match, 'id'>) => {
    runMutation('Nie udało się zapisać meczu', async () => {
      const id = crypto.randomUUID();
      await setDoc(doc(db, 'matches', id), { ...payload, id });
    });
  };

  const updateMatch = (match: Match) => {
    runMutation('Nie udało się zaktualizować meczu', async () => {
      await setDoc(doc(db, 'matches', match.id), match);
    });
  };

  const deleteMatch = (id: string) => {
    runMutation('Nie udało się usunąć meczu', async () => {
      await deleteDoc(doc(db, 'matches', id));
    });
  };

  const archiveCurrentSeason = (newSeasonName: string) => {
    runMutation('Nie udało się zarchiwizować sezonu', async () => {
      const today = new Date().toISOString().slice(0, 10);
      const currentSeason = data.seasons.find((s) => s.id === data.currentSeasonId);
      const newSeasonId = crypto.randomUUID();
      const newSeason: Season = {
        id: newSeasonId,
        name: newSeasonName.trim() || `Sezon ${new Date().getFullYear()}`,
        startDate: today,
        archived: false,
      };

      const ops: Array<(batch: WriteBatch) => void> = [];
      if (currentSeason) {
        ops.push((batch) =>
          batch.update(doc(db, 'seasons', currentSeason.id), {
            archived: true,
            endDate: currentSeason.endDate ?? today,
          }),
        );
      }
      ops.push((batch) => batch.set(doc(db, 'seasons', newSeasonId), newSeason));
      ops.push((batch) =>
        batch.set(
          doc(db, 'meta', 'app'),
          { currentSeasonId: newSeasonId, version: data.version || 1 },
          { merge: true },
        ),
      );
      await commitInChunks(ops);
    });
  };

  const setCurrentSeason = (seasonId: string) => {
    runMutation('Nie udało się przełączyć sezonu', async () => {
      await setDoc(doc(db, 'meta', 'app'), { currentSeasonId: seasonId }, { merge: true });
    });
  };

  const resetStats = (scope: 'current' | 'all') => {
    runMutation('Nie udało się zresetować statystyk', async () => {
      const matchesSnap =
        scope === 'all'
          ? await getDocs(collection(db, 'matches'))
          : await getDocs(
              query(collection(db, 'matches'), where('seasonId', '==', data.currentSeasonId)),
            );
      const ops = matchesSnap.docs.map(
        (d) => (batch: WriteBatch) => batch.delete(d.ref),
      );
      await commitInChunks(ops);
    });
  };

  const importBackup = (backup: AppData) => {
    runMutation('Nie udało się zapisać kopii zapasowej w bazie', async () => {
      const [playersSnap, venuesSnap, seasonsSnap, matchesSnap] = await Promise.all([
        getDocs(collection(db, 'players')),
        getDocs(collection(db, 'venues')),
        getDocs(collection(db, 'seasons')),
        getDocs(collection(db, 'matches')),
      ]);

      const nextPlayerIds = new Set(backup.players.map((p) => p.id));
      const nextVenueIds = new Set(backup.venues.map((v) => v.id));
      const nextSeasonIds = new Set(backup.seasons.map((s) => s.id));
      const nextMatchIds = new Set(backup.matches.map((m) => m.id));

      const ops: Array<(batch: WriteBatch) => void> = [];

      playersSnap.docs.forEach((d) => {
        if (!nextPlayerIds.has(d.id)) ops.push((batch) => batch.delete(d.ref));
      });
      venuesSnap.docs.forEach((d) => {
        if (!nextVenueIds.has(d.id)) ops.push((batch) => batch.delete(d.ref));
      });
      seasonsSnap.docs.forEach((d) => {
        if (!nextSeasonIds.has(d.id)) ops.push((batch) => batch.delete(d.ref));
      });
      matchesSnap.docs.forEach((d) => {
        if (!nextMatchIds.has(d.id)) ops.push((batch) => batch.delete(d.ref));
      });

      backup.players.forEach((p) => {
        ops.push((batch) => batch.set(doc(db, 'players', p.id), p));
      });
      backup.venues.forEach((v) => {
        ops.push((batch) => batch.set(doc(db, 'venues', v.id), v));
      });
      backup.seasons.forEach((s) => {
        ops.push((batch) => batch.set(doc(db, 'seasons', s.id), s));
      });
      backup.matches.forEach((m) => {
        ops.push((batch) => batch.set(doc(db, 'matches', m.id), m));
      });

      ops.push((batch) =>
        batch.set(doc(db, 'meta', 'app'), {
          currentSeasonId: backup.currentSeasonId,
          version: backup.version || 1,
        }),
      );

      await commitInChunks(ops);
    });
  };

  const restoreSampleData = () => {
    importBackup(createSampleData());
  };

  const value: DataContextValue = {
    data,
    loading,
    syncError,
    clearSyncError,
    pendingMatchDraft,
    setPendingMatchDraft,
    isPlayerUsedInMatches,
    addPlayer,
    updatePlayer,
    deletePlayer,
    togglePlayerActive,
    importPlayers,
    addVenue,
    updateVenue,
    deleteVenue,
    addMatch,
    updateMatch,
    deleteMatch,
    archiveCurrentSeason,
    setCurrentSeason,
    resetStats,
    importBackup,
    restoreSampleData,
  };

  return <DataContext.Provider value={value}>{children}</DataContext.Provider>;
}

export function useData(): DataContextValue {
  const ctx = useContext(DataContext);
  if (!ctx) throw new Error('useData musi być użyty wewnątrz DataProvider');
  return ctx;
}
