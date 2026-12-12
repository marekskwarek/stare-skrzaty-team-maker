import { Logo } from './Logo';

/**
 * Pełnoekranowy ekran ładowania w stylu UEFA Champions League podczas pierwszego połączenia z Cloud Firestore.
 */
export function LoadingScreen() {
  return (
    <div className="min-h-screen w-full overflow-x-hidden flex flex-col items-center justify-center bg-[#F1F5F9] dark:bg-[#050A1F] dark:[background-image:radial-gradient(ellipse_at_top,#0E1C59_0%,#050A1F_60%)] text-foreground p-6">
      <div className="flex flex-col items-center gap-5">
        <Logo showText={false} imageClassName="w-24 h-24 sm:w-28 sm:h-28" />
        <div className="flex flex-col items-center gap-2 text-center">
          <p className="font-heading text-lg md:text-xl font-extrabold uppercase tracking-wider text-foreground">
            STARE SKRZATY
          </p>
          <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-sky-500 dark:text-sky-400">
            MATCHDAY MANAGER
          </p>
          <div className="mt-2 flex items-center gap-2.5 text-xs sm:text-sm text-muted-foreground">
            <span className="w-4 h-4 rounded-full border-2 border-[#CBD5E1] dark:border-[#1E2E68] border-t-[#1D4ED8] dark:border-t-[#38BDF8] animate-spin" />
            <span>Łączenie z bazą danych…</span>
          </div>
        </div>
      </div>
    </div>
  );
}
