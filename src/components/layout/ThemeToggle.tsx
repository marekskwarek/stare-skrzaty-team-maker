import { Moon, Sun } from 'lucide-react';
import { useTheme } from '../../store/ThemeContext';

/**
 * Przełącznik trybu jasnego ("Broadcast Day") i ciemnego ("Starball Night").
 */
export function ThemeToggle() {
  const { theme, toggleTheme } = useTheme();

  return (
    <button
      type="button"
      onClick={toggleTheme}
      className="inline-flex items-center justify-center gap-2 min-h-[44px] sm:min-h-[40px] px-3 py-2 rounded-lg text-xs sm:text-sm font-semibold border border-[#CBD5E1] dark:border-[#1E2E68] bg-white dark:bg-[#0B1333]/90 text-foreground hover:border-blue-500/40 dark:hover:border-[#38BDF8]/45 hover:bg-blue-500/10 transition-colors"
      aria-label="Przełącz motyw kolorystyczny"
    >
      {theme === 'dark' ? (
        <>
          <Sun className="w-4 h-4 text-[#F59E0B] shrink-0" />
          <span className="hidden sm:inline">Jasny</span>
        </>
      ) : (
        <>
          <Moon className="w-4 h-4 text-[#1D4ED8] shrink-0" />
          <span className="hidden sm:inline">Ciemny</span>
        </>
      )}
    </button>
  );
}
