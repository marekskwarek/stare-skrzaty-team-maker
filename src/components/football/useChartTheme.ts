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
 * zgodną z Stitch Design System (Dark: Pitch Lime #9EE939 / Light: Turf Green #416900).
 */
export function useChartTheme(): ChartThemePalette {
  const { theme } = useTheme();
  const isDark = theme === 'dark';

  return {
    isDark,
    lineOrBarColor: isDark ? '#9EE939' : '#416900',
    fillColor: isDark ? 'rgba(158, 233, 57, 0.20)' : 'rgba(65, 105, 0, 0.16)',
    gridColor: isDark ? 'rgba(218, 226, 253, 0.08)' : 'rgba(19, 27, 46, 0.08)',
    tickColor: isDark ? '#8B947D' : '#727A64',
    tooltipBg: isDark ? '#171F33' : '#FFFFFF',
    tooltipBorder: isDark ? '#424936' : '#C1CAB0',
    tooltipText: isDark ? '#DAE2FD' : '#131B2E',
  };
}
