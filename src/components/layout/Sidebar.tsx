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
import { useData } from '../../store/DataContext';
import { Logo } from '../ui/Logo';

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
 * Boczne menu nawigacyjne — stałe na desktopie (260px), płynnie wysuwana szuflada (drawer) na mobile.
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
    <div className="flex flex-col h-full bg-surface-lowest dark:bg-surface-low border-r border-outline-variant/60 dark:border-outline-variant/40">
      {/* Cienka linia akcentowa */}
      <div className="h-[2px] w-full bg-gradient-to-r from-[#416900] via-[#84CC16] to-[#FFB95F] dark:from-[#9EE939] dark:via-[#84CC16] dark:to-[#FFB95F] shrink-0" />

      {/* Nagłówek / oficjalny herb drużyny */}
      <div className="px-4 py-4 border-b border-outline-variant/50 dark:border-outline-variant/35 flex items-center justify-between gap-2 bg-surface-low/60 dark:bg-surface-lowest/50">
        <Logo />
        <button
          type="button"
          onClick={onClose}
          className="md:hidden min-h-[44px] min-w-[44px] inline-flex items-center justify-center rounded-lg text-muted-foreground hover:text-foreground hover:bg-surface-high transition-colors"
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
              `relative min-h-[44px] sm:min-h-[40px] flex items-center gap-3 px-3.5 py-2.5 rounded-lg text-sm font-medium transition-colors duration-150 ${
                isActive
                  ? "bg-primary/15 text-primary border border-primary/35 font-semibold before:content-[''] before:absolute before:left-0 before:top-2 before:bottom-2 before:w-1 before:rounded-r before:bg-primary"
                  : 'text-muted-foreground border border-transparent hover:bg-surface-container hover:text-foreground'
              }`
            }
          >
            <Icon className="w-4 h-4 shrink-0" />
            <span className="truncate">{label}</span>
          </NavLink>
        ))}
      </nav>

      {/* Stopka z aktualnym sezonem */}
      <div className="p-4 border-t border-outline-variant/50 dark:border-outline-variant/35">
        <div className="rounded-xl bg-surface-container/70 dark:bg-surface-lowest/80 border border-outline-variant/50 dark:border-outline-variant/40 p-3.5">
          <div className="flex items-center gap-2">
            <span className="inline-block w-2 h-2 rounded-full bg-primary shrink-0" />
            <p className="text-[10px] uppercase tracking-widest font-bold text-primary">
              Aktywny sezon
            </p>
          </div>
          <p className="font-heading text-base font-bold uppercase tracking-wide text-foreground truncate mt-1">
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
      <aside className="hidden md:block w-[260px] shrink-0 h-screen sticky top-0">{navContent}</aside>

      {/* Płynnie animowana szuflada mobilna (< md) */}
      <div
        className={`fixed inset-0 z-40 md:hidden flex transition-opacity duration-200 ${
          open ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
        }`}
        aria-hidden={!open}
      >
        <div
          className={`fixed inset-0 bg-[#060E20]/80 backdrop-blur-sm transition-opacity duration-200 ${
            open ? 'opacity-100' : 'opacity-0'
          }`}
          onClick={onClose}
          aria-hidden="true"
        />
        <aside
          className={`relative z-10 w-72 max-w-[85vw] h-full shadow-2xl transform transition-transform duration-200 ease-out ${
            open ? 'translate-x-0' : '-translate-x-full'
          }`}
        >
          {navContent}
        </aside>
      </div>
    </>
  );
}
