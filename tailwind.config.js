/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      fontFamily: {
        sans: [
          'Instrument Sans',
          'system-ui',
          '-apple-system',
          'BlinkMacSystemFont',
          'Segoe UI',
          'Roboto',
          'sans-serif',
        ],
        heading: ['Sofia Sans Condensed', 'Instrument Sans', 'system-ui', 'sans-serif'],
        display: ['Sofia Sans Condensed', 'Instrument Sans', 'system-ui', 'sans-serif'],
      },
      colors: {
        background: 'var(--background)',
        foreground: 'var(--foreground)',
        card: 'var(--surface-container-low)',
        border: 'var(--outline-variant)',
        'muted-foreground': 'var(--on-surface-variant)',
        surface: {
          DEFAULT: 'var(--surface)',
          dim: 'var(--surface-dim)',
          bright: 'var(--surface-bright)',
          lowest: 'var(--surface-container-lowest)',
          low: 'var(--surface-container-low)',
          container: 'var(--surface-container)',
          high: 'var(--surface-container-high)',
          highest: 'var(--surface-container-highest)',
        },
        outline: {
          DEFAULT: 'var(--outline)',
          variant: 'var(--outline-variant)',
        },
        primary: {
          DEFAULT: 'var(--primary)',
          hover: 'var(--primary-container)',
          container: 'var(--primary-container)',
          foreground: 'var(--on-primary)',
          'on-container': 'var(--on-primary-container)',
        },
        secondary: {
          DEFAULT: 'var(--secondary)',
          container: 'var(--secondary-container)',
          foreground: 'var(--on-secondary)',
          'on-container': 'var(--on-secondary-container)',
        },
        tertiary: {
          DEFAULT: 'var(--tertiary)',
          container: 'var(--tertiary-container)',
          foreground: 'var(--on-tertiary)',
          'on-container': 'var(--on-tertiary-container)',
        },
        danger: {
          DEFAULT: 'var(--error)',
          container: 'var(--error-container)',
          foreground: 'var(--on-error)',
          'on-container': 'var(--on-error-container)',
        },
        'pitch-lime': '#84CC16',
        'prestige-gold': '#F59E0B',
        'accent-glow': 'var(--primary)',
        trophy: 'var(--secondary)',
      },
    },
  },
  plugins: [],
};
