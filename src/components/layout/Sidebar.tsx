import { useEffect } from 'react';
import { NavLink } from 'react-router-dom';
import {
  BarChart3,
  CalendarDays,
  LayoutDashboard,
  MapPin,
  Medal,
  Settings,
  Shuffle,
  Trophy,
  Users,
  X,
} from 'lucide-react';
import { AppLogo } from '../football';
import { useData } from '../../store/DataContext';

interface SidebarProps {
  open: boolean;
  onClose: () => void;
}

const NAV_ITEMS = [
  { to: '/', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/losowanie', label: 'Losowanie drużyn', icon: Shuffle },
  { to: '/zawodnicy', label: 'Zawodnicy', icon: Users },
  { to: '/mecze', label: 'Historia meczów', icon: CalendarDays },
  { to: '/statystyki', label: 'Statystyki', icon: BarChart3 },
  { to: '/rankingi', label: 'Rankingi', icon: Medal },
  { to: '/boiska', label: 'Boiska', icon: MapPin },
  { to: '/sezony', label: 'Sezony', icon: Trophy },
  { to: '/ustawienia', label: 'Ustawienia', icon: Settings },
];

/**
 * Boczne menu nawigacyjne — stałe na desktopie, płynnie wysuwana szuflada (drawer) na mobile.
 */
export function Sidebar({ open, onClose }: SidebarProps) {
  const { data } = useData();
  const currentSeason = data.seasons.find((s) => s.id === data.currentSeasonId);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  const navContent = (
    <div className="flex flex-col h-full bg-white/95 dark:bg-[#0B1333]/90 backdrop-blur-xl border-r border-[#CBD5E1] dark:border-[#1E2E68]">
      {/* Cienka linia akcentowa broadcast */}
      <div className="h-0.5 w-full bg-gradient-to-r from-[#2563EB] via-[#38BDF8] to-fuchsia-500 shrink-0" />

      {/* Nagłówek / herb drużyny */}
      <div className="px-4 py-4 border-b border-[#CBD5E1]/80 dark:border-[#1E2E68] flex items-center justify-between gap-2 bg-gradient-to-r from-blue-600/10 via-sky-400/5 to-transparent dark:from-[#0E1C59]/80 dark:via-[#0B1333]/70 dark:to-transparent">
        <div className="flex items-center gap-3 min-w-0">
          <AppLogo className="w-10 h-10 shrink-0 drop-shadow-[0_0_10px_rgba(56,189,248,0.28)]" />
          <div className="min-w-0">
            <p className="font-heading font-extrabold uppercase tracking-wider text-sm text-foreground leading-tight truncate">
              Stare skrzaty
            </p>
            <p className="text-[10px] font-semibold uppercase tracking-widest text-blue-700 dark:text-[#38BDF8] truncate mt-0.5">
              team maker
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={onClose}
          className="md:hidden min-h-[44px] min-w-[44px] inline-flex items-center justify-center rounded-lg text-muted-foreground hover:text-foreground hover:bg-blue-500/10 transition-colors"
          aria-label="Zamknij menu"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Nawigacja */}
      <nav className="flex-1 overflow-y-auto p-3 space-y-1">
        {NAV_ITEMS.map(({ to, label, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            end={to === '/'}
            onClick={onClose}
            className={({ isActive }) =>
              `relative min-h-[44px] sm:min-h-[40px] flex items-center gap-3 px-3.5 py-2.5 rounded-lg text-sm font-medium transition-all ${
                isActive
                  ? "bg-blue-600/10 dark:bg-[#38BDF8]/15 text-[#1D4ED8] dark:text-[#38BDF8] border border-blue-500/30 dark:border-[#38BDF8]/35 font-semibold shadow-sm dark:shadow-[0_0_16px_rgba(56,189,248,0.12)] before:content-[''] before:absolute before:left-0 before:top-2 before:bottom-2 before:w-1 before:rounded-r before:bg-[#1D4ED8] dark:before:bg-[#38BDF8]"
                  : 'text-slate-600 dark:text-slate-300 border border-transparent hover:bg-blue-500/10 hover:text-foreground dark:hover:text-white'
              }`
            }
          >
            <Icon className="w-4 h-4 shrink-0" />
            <span className="truncate">{label}</span>
          </NavLink>
        ))}
      </nav>

      {/* Stopka z aktualnym sezonem */}
      <div className="p-4 border-t border-[#CBD5E1]/80 dark:border-[#1E2E68]">
        <div className="rounded-xl bg-slate-100/90 dark:bg-[#050A1F]/70 border border-[#CBD5E1] dark:border-[#1E2E68] p-3.5">
          <p className="text-[10px] uppercase tracking-widest font-semibold text-[#1D4ED8] dark:text-[#38BDF8]">
            Aktywny sezon
          </p>
          <p className="font-heading text-sm font-bold text-foreground truncate mt-1">
            {currentSeason?.name ?? 'Brak sezonu'}
          </p>
          <p className="text-xs text-muted-foreground mt-0.5 tabular-nums">
            Zawodnicy: {data.players.filter((p) => p.active).length} aktywnych
          </p>
        </div>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop sidebar */}
      <aside className="hidden md:block w-64 shrink-0 h-screen sticky top-0">{navContent}</aside>

      {/* Płynnie animowana szuflada mobilna (< md) */}
      <div
        className={`fixed inset-0 z-40 md:hidden flex transition-opacity duration-300 ${
          open ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
        }`}
        aria-hidden={!open}
      >
        <div
          className={`fixed inset-0 bg-[#050A1F]/80 backdrop-blur-sm transition-opacity duration-300 ${
            open ? 'opacity-100' : 'opacity-0'
          }`}
          onClick={onClose}
          aria-hidden="true"
        />
        <aside
          className={`relative z-10 w-72 max-w-[85vw] h-full shadow-2xl transform transition-transform duration-300 ease-out ${
            open ? 'translate-x-0' : '-translate-x-full'
          }`}
        >
          {navContent}
        </aside>
      </div>
    </>
  );
}
