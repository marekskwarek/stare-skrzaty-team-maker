import { Moon, Sun } from 'lucide-react';
import { useTheme } from '../../store/ThemeContext';

/**
 * Przełącznik trybu jasnego i ciemnego zgodny z Stitch Design System.
 */
export function ThemeToggle() {
  const { theme, toggleTheme } = useTheme();

  return (
    <button
      type="button"
      onClick={toggleTheme}
      className="inline-flex items-center justify-center gap-2 min-h-[44px] sm:min-h-[40px] px-3 py-2 rounded-lg text-xs sm:text-sm font-semibold border border-outline-variant/60 dark:border-outline-variant/50 bg-surface-low dark:bg-surface-container text-foreground hover:bg-surface-high hover:border-primary/50 transition-colors duration-150"
      aria-label="Przełącz motyw kolorystyczny"
    >
      {theme === 'dark' ? (
        <>
          <Sun className="w-4 h-4 text-[#FFB95F] shrink-0" />
          <span className="hidden sm:inline">Jasny</span>
        </>
      ) : (
        <>
          <Moon className="w-4 h-4 text-[#416900] shrink-0" />
          <span className="hidden sm:inline">Ciemny</span>
        </>
      )}
    </button>
  );
}
