import { useId } from 'react';

interface AppLogoProps {
  className?: string;
}

/**
 * Logo aplikacji "Stare skrzaty team maker" w stylu oprawy UEFA Champions League (tarcza + Starball + złoty akcent MVP).
 */
export function AppLogo({ className = 'w-9 h-9' }: AppLogoProps) {
  const uid = useId().replace(/:/g, '');
  const bgId = `ucl-bg-${uid}`;
  const accentId = `ucl-accent-${uid}`;

  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 48 48"
      fill="none"
      className={className}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={bgId} x1="6" y1="4" x2="42" y2="44" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#1E3A8A" />
          <stop offset="100%" stopColor="#050A1F" />
        </linearGradient>
        <linearGradient id={accentId} x1="8" y1="6" x2="40" y2="42" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#38BDF8" />
          <stop offset="55%" stopColor="#2563EB" />
          <stop offset="100%" stopColor="#818CF8" />
        </linearGradient>
      </defs>
      {/* Tarcza / Herb */}
      <path
        d="M24 3L41 10.5V22.5C41 33.4 33.7 42.3 24 45C14.3 42.3 7 33.4 7 22.5V10.5L24 3Z"
        fill={`url(#${bgId})`}
        stroke={`url(#${accentId})`}
        strokeWidth="2.5"
        strokeLinejoin="round"
      />
      {/* Pierścień piłki */}
      <circle cx="24" cy="24" r="10.5" stroke="#38BDF8" strokeWidth="1.5" strokeOpacity="0.45" />
      {/* Centralna gwiazda (Starball) */}
      <path
        d="M24 14.5L26.7 20.3L33 21.1L28.3 25.4L29.5 31.6L24 28.5L18.5 31.6L19.7 25.4L15 21.1L21.3 20.3L24 14.5Z"
        fill={`url(#${accentId})`}
      />
      {/* Złoty akcent MVP u szczytu */}
      <circle cx="24" cy="9.5" r="2" fill="#F59E0B" />
    </svg>
  );
}
