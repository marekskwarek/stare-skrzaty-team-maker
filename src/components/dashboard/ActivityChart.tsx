import {
  BarElement,
  CategoryScale,
  Chart as ChartJS,
  Legend,
  LinearScale,
  Tooltip,
  type ChartOptions,
} from 'chart.js';
import { Bar } from 'react-chartjs-2';
import { getMonthlyMatchActivity } from '../../lib/stats';
import type { Match } from '../../types';
import { useChartTheme } from '../football/useChartTheme';

ChartJS.register(CategoryScale, LinearScale, BarElement, Tooltip, Legend);

interface ActivityChartProps {
  matches: Match[];
}

/**
 * Wykres słupkowy Chart.js pokazujący liczbę meczów rozegranych w ostatnich 12 miesiącach.
 */
export function ActivityChart({ matches }: ActivityChartProps) {
  const chartTheme = useChartTheme();
  const { labels, counts } = getMonthlyMatchActivity(matches, 12);

  const chartData = {
    labels,
    datasets: [
      {
        label: 'Rozegrane mecze',
        data: counts,
        backgroundColor: chartTheme.fillColor,
        borderColor: chartTheme.lineOrBarColor,
        hoverBackgroundColor: chartTheme.lineOrBarColor,
        borderWidth: 2,
        borderRadius: 6,
      },
    ],
  };

  const options: ChartOptions<'bar'> = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        display: false,
      },
      tooltip: {
        backgroundColor: chartTheme.tooltipBg,
        borderColor: chartTheme.tooltipBorder,
        borderWidth: 1,
        titleColor: chartTheme.tooltipText,
        bodyColor: chartTheme.tooltipText,
        padding: 10,
        cornerRadius: 8,
      },
    },
    scales: {
      x: {
        ticks: {
          color: chartTheme.tickColor,
          font: { size: 11, family: 'Instrument Sans, system-ui, sans-serif' },
        },
        grid: { display: false },
      },
      y: {
        beginAtZero: true,
        ticks: {
          color: chartTheme.tickColor,
          font: { size: 11, family: 'Instrument Sans, system-ui, sans-serif' },
          stepSize: 1,
          precision: 0,
        },
        grid: { color: chartTheme.gridColor },
      },
    },
  };

  return (
    <div className="h-64 md:h-80 w-full">
      <Bar data={chartData} options={options} />
    </div>
  );
}
