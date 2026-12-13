interface LogoProps {
  /** Wersja kompaktowa (mniejszy herb, np. na pasek mobilny lub zwinięty sidebar) */
  compact?: boolean;
  /** Czy wyświetlać tytuł i podtytuł obok herbu w wersji domyślnej */
  showText?: boolean;
  /** Opcjonalna klasa nadpisująca rozmiar samego obrazka herbu */
  imageClassName?: string;
  className?: string;
}

const CREST_BASE_CLASSES =
  'rounded-xl object-contain bg-[#060E20] ring-1 ring-sky-400/25 shadow-lg shadow-blue-950/40 shrink-0';

/**
 * Oficjalne logo aplikacji "Stare Skrzaty — Matchday Manager" oparte na herbie /logo.png.
 */
export function Logo({
  compact = false,
  showText = true,
  imageClassName = '',
  className = '',
}: LogoProps) {
  if (compact) {
    return (
      <img
        src="/logo.png"
        alt="Stare Skrzaty"
        className={`w-9 h-9 ${CREST_BASE_CLASSES} ${imageClassName} ${className}`}
      />
    );
  }

  if (!showText) {
    return (
      <img
        src="/logo.png"
        alt="Stare Skrzaty"
        className={`w-20 h-20 ${CREST_BASE_CLASSES} ${imageClassName} ${className}`}
      />
    );
  }

  return (
    <div className={`flex items-center gap-3 min-w-0 ${className}`}>
      <img
        src="/logo.png"
        alt="Stare Skrzaty"
        className={`w-12 h-12 ${CREST_BASE_CLASSES} ${imageClassName}`}
      />
      <div className="min-w-0">
        <p className="font-heading font-extrabold uppercase tracking-wider text-lg leading-none text-foreground truncate">
          STARE SKRZATY
        </p>
        <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-primary truncate mt-1">
          MATCHDAY MANAGER
        </p>
      </div>
    </div>
  );
}
