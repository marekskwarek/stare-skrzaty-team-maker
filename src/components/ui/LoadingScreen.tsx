import { AppLogo } from '../football';

/**
 * Pełnoekranowy ekran ładowania w stylu UEFA Champions League podczas pierwszego połączenia z Cloud Firestore.
 */
export function LoadingScreen() {
  return (
    <div className="min-h-screen w-full overflow-x-hidden flex flex-col items-center justify-center bg-[#F1F5F9] dark:bg-[#050A1F] dark:[background-image:radial-gradient(ellipse_at_top,#0E1C59_0%,#050A1F_60%)] text-foreground p-6">
      <div className="flex flex-col items-center gap-4">
        <div className="relative flex items-center justify-center w-20 h-20">
          <div className="absolute inset-0 rounded-full border-4 border-[#CBD5E1] dark:border-[#1E2E68] border-t-[#1D4ED8] dark:border-t-[#38BDF8] animate-spin" />
          <AppLogo className="w-11 h-11 drop-shadow-[0_0_12px_rgba(56,189,248,0.35)]" />
        </div>
        <div className="text-center space-y-1">
          <p className="font-heading text-base md:text-lg font-extrabold uppercase tracking-wider text-foreground">
            Stare skrzaty team maker
          </p>
          <p className="text-xs sm:text-sm text-muted-foreground">
            Łączenie z bazą danych…
          </p>
        </div>
      </div>
    </div>
  );
}
