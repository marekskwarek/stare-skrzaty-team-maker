import { useState, type ReactNode } from 'react';
import { NavLink } from 'react-router-dom';
import {
  AlertCircle,
  CalendarDays,
  LayoutDashboard,
  Medal,
  Menu,
  Shuffle,
  Users,
  X,
} from 'lucide-react';
import { useData } from '../../store/DataContext';
import { Logo } from '../ui/Logo';
import { Sidebar } from './Sidebar';
import { ThemeToggle } from './ThemeToggle';

interface LayoutProps {
  children: ReactNode;
}

const MOBILE_QUICK_NAV = [
  { to: '/', label: 'Start', icon: LayoutDashboard },
  { to: '/losowanie', label: 'Losuj', icon: Shuffle },
  { to: '/mecze', label: 'Mecze', icon: CalendarDays },
  { to: '/zawodnicy', label: 'Gracze', icon: Users },
  { to: '/rankingi', label: 'Ranking', icon: Medal },
];

/**
 * Główny szkielet aplikacji zgodny z Stitch Design System (Matchday Night / Daylight Editorial) z pełnym RWD.
 */
export function Layout({ children }: LayoutProps) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { syncError, clearSyncError } = useData();

  return (
    <div className="min-h-screen w-full overflow-x-hidden flex bg-background text-foreground">
      <Sidebar open={sidebarOpen} onClose={() => setSidebarOpen(false)} />

      <div className="flex-1 flex flex-col min-w-0">
        {/* Górny pasek aplikacji */}
        <header className="sticky top-0 z-30 border-b border-outline-variant/60 dark:border-outline-variant/40 bg-surface-lowest/90 dark:bg-surface-low/90 backdrop-blur-md">
          <div className="h-[2px] w-full bg-gradient-to-r from-[#416900] via-[#84CC16] to-[#38BDF8] dark:from-[#9EE939] dark:via-[#84CC16] dark:to-[#FFB95F]" />
          <div className="px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <button
                type="button"
                onClick={() => setSidebarOpen(true)}
                className="md:hidden min-h-[44px] min-w-[44px] inline-flex items-center justify-center rounded-lg border border-outline-variant/60 bg-surface-low dark:bg-surface-container text-foreground hover:border-primary/60 transition-colors"
                aria-label="Otwórz menu"
              >
                <Menu className="w-5 h-5" />
              </button>
              <div className="flex items-center gap-2.5 md:hidden min-w-0">
                <Logo compact />
                <div className="min-w-0">
                  <p className="font-heading font-extrabold uppercase tracking-wider text-base leading-none truncate">
                    Stare Skrzaty
                  </p>
                  <p className="text-[9px] font-bold uppercase tracking-[0.2em] text-primary truncate mt-0.5">
                    Matchday Manager
                  </p>
                </div>
              </div>
              <div className="hidden md:flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-primary bg-primary/10 border border-primary/25 px-3 py-1.5 rounded-md">
                <span className="w-2 h-2 rounded-full bg-primary animate-pulse" />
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
              className="flex items-start justify-between gap-3 p-4 rounded-xl border border-danger/40 bg-danger-container/90 text-danger-on-container text-sm"
            >
              <div className="flex items-start gap-2.5 min-w-0">
                <AlertCircle className="w-5 h-5 shrink-0 mt-0.5 text-danger" />
                <span className="break-words">{syncError}</span>
              </div>
              <button
                type="button"
                onClick={clearSyncError}
                className="min-h-[36px] min-w-[36px] inline-flex items-center justify-center rounded-lg hover:bg-danger/15 shrink-0 transition-colors"
                aria-label="Zamknij komunikat o błędzie"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        {/* Główna zawartość strony */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8 pb-24 md:pb-8 max-w-7xl w-full mx-auto min-w-0">
          {children}
        </main>

        {/* Dolny pasek szybkiej nawigacji mobilnej (< md) */}
        <nav
          aria-label="Szybka nawigacja mobilna"
          className="md:hidden fixed bottom-0 inset-x-0 z-30 border-t border-outline-variant/60 dark:border-outline-variant/40 bg-surface-lowest/95 dark:bg-surface-lowest/95 backdrop-blur-md"
        >
          <div className="grid grid-cols-5 h-16 px-1">
            {MOBILE_QUICK_NAV.map(({ to, label, icon: Icon }) => (
              <NavLink
                key={to}
                to={to}
                end={to === '/'}
                className={({ isActive }) =>
                  `flex flex-col items-center justify-center gap-1 rounded-lg text-[10px] font-semibold uppercase tracking-wide transition-colors ${
                    isActive
                      ? 'text-primary'
                      : 'text-muted-foreground hover:text-foreground'
                  }`
                }
              >
                {({ isActive }) => (
                  <>
                    <span
                      className={`inline-flex items-center justify-center w-9 h-7 rounded-full transition-colors ${
                        isActive ? 'bg-primary/15' : ''
                      }`}
                    >
                      <Icon className="w-4 h-4" />
                    </span>
                    <span className="truncate">{label}</span>
                  </>
                )}
              </NavLink>
            ))}
          </div>
        </nav>
      </div>
    </div>
  );
}
