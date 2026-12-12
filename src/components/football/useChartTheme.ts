import { useTheme } from '../../store/ThemeContext';

export interface ChartThemePalette {
  isDark: boolean;
  lineOrBarColor: string;
  fillColor: string;
  gridColor: string;
  tickColor: string;
  tooltipBg: string;
  tooltipBorder: string;
  tooltipText: string;
}

/**
 * Hook dostarczający dynamiczną paletę kolorów dla wykresów Chart.js
 * zgodną z aktualnym motywem (Dark Mode "Starball Night" / Light Mode "Broadcast Day").
 */
export function useChartTheme(): ChartThemePalette {
  const { theme } = useTheme();
  const isDark = theme === 'dark';

  return {
    isDark,
    lineOrBarColor: isDark ? '#38BDF8' : '#1D4ED8',
    fillColor: isDark ? 'rgba(56, 189, 248, 0.18)' : 'rgba(29, 78, 216, 0.12)',
    gridColor: isDark ? 'rgba(30, 46, 104, 0.5)' : 'rgba(148, 163, 184, 0.25)',
    tickColor: isDark ? '#94A3B8' : '#475569',
    tooltipBg: isDark ? '#0B1333' : '#060B26',
    tooltipBorder: isDark ? '#1E2E68' : '#CBD5E1',
    tooltipText: '#F8FAFC',
  };
}
