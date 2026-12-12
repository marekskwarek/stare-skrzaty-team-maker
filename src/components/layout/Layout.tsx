import { useState, type ReactNode } from 'react';
import { AlertCircle, Menu, X } from 'lucide-react';
import { useData } from '../../store/DataContext';
import { Logo } from '../ui/Logo';
import { Sidebar } from './Sidebar';
import { ThemeToggle } from './ThemeToggle';

interface LayoutProps {
  children: ReactNode;
}

/**
 * Główny szkielet aplikacji w stylu oprawy UEFA Champions League z pełnym RWD.
 */
export function Layout({ children }: LayoutProps) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { syncError, clearSyncError } = useData();

  return (
    <div className="min-h-screen w-full overflow-x-hidden flex bg-[#F1F5F9] dark:bg-[#050A1F] dark:[background-image:radial-gradient(ellipse_at_top,#0E1C59_0%,#050A1F_60%)] dark:bg-fixed text-foreground">
      <Sidebar open={sidebarOpen} onClose={() => setSidebarOpen(false)} />

      <div className="flex-1 flex flex-col min-w-0">
        {/* Górny pasek transmisji meczowej */}
        <header className="sticky top-0 z-30 border-b border-[#CBD5E1] dark:border-[#1E2E68] bg-white/85 dark:bg-[#0B1333]/85 backdrop-blur-md">
          <div className="h-0.5 w-full bg-gradient-to-r from-[#2563EB] via-[#38BDF8] to-indigo-500" />
          <div className="px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <button
                type="button"
                onClick={() => setSidebarOpen(true)}
                className="md:hidden min-h-[44px] min-w-[44px] inline-flex items-center justify-center rounded-lg border border-[#CBD5E1] dark:border-[#1E2E68] bg-white dark:bg-[#0B1333] text-foreground hover:border-blue-500/50 dark:hover:border-sky-400/50 transition-colors"
                aria-label="Otwórz menu"
              >
                <Menu className="w-5 h-5" />
              </button>
              <div className="flex items-center gap-2.5 md:hidden min-w-0">
                <Logo compact />
                <div className="min-w-0">
                  <p className="font-heading font-extrabold uppercase tracking-wider text-sm leading-tight truncate">
                    Stare Skrzaty
                  </p>
                  <p className="text-[9px] font-semibold uppercase tracking-[0.2em] text-sky-500 dark:text-sky-400 truncate">
                    Matchday Manager
                  </p>
                </div>
              </div>
              <div className="hidden md:flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-blue-700 dark:text-[#38BDF8] bg-blue-600/10 dark:bg-[#38BDF8]/10 border border-blue-500/25 dark:border-[#38BDF8]/30 px-3 py-1.5 rounded-md">
                <span className="w-2 h-2 rounded-full bg-[#1D4ED8] dark:bg-[#38BDF8] animate-pulse" />
                Organizacja meczów i sprawiedliwe losowanie drużyn
              </div>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <ThemeToggle />
            </div>
          </div>
        </header>

        {/* Baner błędu synchronizacji z Firestore */}
        {syncError && (
          <div className="px-4 sm:px-6 lg:px-8 pt-4 max-w-7xl w-full mx-auto">
            <div
              role="alert"
              className="flex items-start justify-between gap-3 p-4 rounded-xl border border-rose-500/40 bg-rose-500/10 dark:bg-rose-950/75 backdrop-blur-md text-rose-700 dark:text-rose-200 text-sm"
            >
              <div className="flex items-start gap-2.5 min-w-0">
                <AlertCircle className="w-5 h-5 shrink-0 mt-0.5 text-rose-600 dark:text-rose-400" />
                <span className="break-words">{syncError}</span>
              </div>
              <button
                type="button"
                onClick={clearSyncError}
                className="min-h-[36px] min-w-[36px] inline-flex items-center justify-center rounded-lg hover:bg-rose-500/15 dark:hover:bg-rose-900/60 shrink-0 transition-colors"
                aria-label="Zamknij komunikat o błędzie"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        {/* Główna zawartość strony */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto min-w-0">{children}</main>
      </div>
    </div>
  );
}
