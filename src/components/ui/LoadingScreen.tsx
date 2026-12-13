import { Logo } from './Logo';

/**
 * Pełnoekranowy ekran ładowania z oficjalnym herbem podczas pierwszego połączenia z Cloud Firestore.
 */
export function LoadingScreen() {
  return (
    <div className="min-h-screen w-full overflow-x-hidden flex flex-col items-center justify-center bg-background text-foreground p-6">
      <div className="flex flex-col items-center gap-5">
        <Logo showText={false} imageClassName="w-24 h-24 sm:w-28 sm:h-28" />
        <div className="flex flex-col items-center gap-2 text-center">
          <p className="font-heading text-2xl md:text-3xl font-extrabold uppercase tracking-wider text-foreground leading-none">
            STARE SKRZATY
          </p>
          <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-primary">
            MATCHDAY MANAGER
          </p>
          <div className="mt-2 flex items-center gap-2.5 text-xs sm:text-sm text-muted-foreground">
            <span className="w-4 h-4 rounded-full border-2 border-outline-variant border-t-primary animate-spin" />
            <span>Łączenie z bazą danych…</span>
          </div>
        </div>
      </div>
    </div>
  );
}
