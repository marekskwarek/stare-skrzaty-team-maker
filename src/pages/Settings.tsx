import { useRef, useState, type ChangeEvent } from 'react';
import {
  CheckCircle2,
  DatabaseBackup,
  Download,
  FileSpreadsheet,
  FileText,
  Moon,
  RotateCcw,
  Share,
  Smartphone,
  Sun,
  Trash2,
  Upload,
} from 'lucide-react';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { ConfirmDialog } from '../components/ui/ConfirmDialog';
import { Logo } from '../components/ui/Logo';
import {
  exportJsonBackup,
  exportToCsv,
  exportToExcel,
  importPlayersFromFile,
  parseJsonBackup,
} from '../lib/exportImport';
import { usePwaInstall } from '../lib/usePwaInstall';
import { useData } from '../store/DataContext';
import { useTheme } from '../store/ThemeContext';

/**
 * Strona ustawień: eksport Excel/CSV, import danych, kopia zapasowa JSON, reset statystyk i motyw.
 */
export function Settings() {
  const { data, importBackup, importPlayers, resetStats, restoreSampleData } = useData();
  const { theme, setTheme } = useTheme();
  const { canPrompt, isInstalled, isIos, promptInstall } = usePwaInstall();

  const jsonInputRef = useRef<HTMLInputElement>(null);
  const sheetInputRef = useRef<HTMLInputElement>(null);

  const [replaceOnImport, setReplaceOnImport] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [confirmReset, setConfirmReset] = useState<'current' | 'all' | null>(null);
  const [confirmSample, setConfirmSample] = useState(false);
  const [showInstallHelp, setShowInstallHelp] = useState(false);

  const handleInstallApp = async () => {
    if (canPrompt) {
      const outcome = await promptInstall();
      if (outcome === 'accepted') {
        setShowInstallHelp(false);
        setFeedback({
          type: 'success',
          text: 'Dodano ikonę „Stare Skrzaty” na ekran główny urządzenia.',
        });
      }
      return;
    }
    setShowInstallHelp((prev) => !prev);
  };

  const handleJsonRestore = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    const text = await file.text();
    const parsed = parseJsonBackup(text);
    if (!parsed.ok) {
      setFeedback({ type: 'error', text: parsed.error });
      return;
    }
    importBackup(parsed.data);
    setFeedback({
      type: 'success',
      text: `Kopia zapasowa została zapisana w chmurze (${parsed.data.players.length} zawodników, ${parsed.data.matches.length} meczów).`,
    });
  };

  const handleSheetImport = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    const result = await importPlayersFromFile(file);
    if (!result.ok) {
      setFeedback({ type: 'error', text: result.error ?? 'Błąd importu pliku.' });
      return;
    }
    importPlayers(result.players, replaceOnImport);
    const warnSuffix =
      result.warnings.length > 0 ? ` Pominięto/ostrzeżenia: ${result.warnings.length}.` : '';
    setFeedback({
      type: 'success',
      text: `Zaimportowano i zapisano w chmurze ${result.players.length} zawodników (${
        replaceOnImport ? 'zastąpiono listę' : 'dopisano do obecnej listy'
      }).${warnSuffix}`,
    });
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-heading text-2xl md:text-3xl font-extrabold uppercase tracking-wide text-foreground">
          Ustawienia i dane
        </h1>
        <p className="text-sm text-muted-foreground mt-1">
          Eksport do Excel i CSV, kopia zapasowa JSON, import zawodników oraz zarządzanie danymi.
        </p>
      </div>

      {feedback && (
        <div
          className={`p-4 rounded-xl border text-sm ${
            feedback.type === 'success'
              ? 'bg-emerald-500/10 border-emerald-500/35 text-emerald-700 dark:text-emerald-300'
              : 'bg-rose-500/10 border-rose-500/35 text-rose-700 dark:text-rose-300'
          }`}
        >
          {feedback.text}
        </div>
      )}

      {/* Aplikacja na ekran główny smartfona (PWA) */}
      <Card
        title="Aplikacja na ekran główny"
        subtitle="Uruchamiaj Stare Skrzaty jednym kliknięciem prosto z pulpitu smartfona"
        className="border-blue-500/40 dark:border-sky-400/35"
      >
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-3.5 min-w-0">
              <Logo compact imageClassName="w-12 h-12" />
              <div className="min-w-0">
                <p className="font-heading text-sm font-bold uppercase tracking-wider text-foreground">
                  Stare Skrzaty — Matchday Manager
                </p>
                <p className="text-xs text-muted-foreground mt-0.5 leading-relaxed">
                  {isInstalled
                    ? 'Aplikacja działa już w trybie pełnoekranowym z ekranu głównego.'
                    : canPrompt
                      ? 'Kliknij przycisk obok, aby automatycznie dodać ikonę aplikacji na ekran główny.'
                      : 'Dodaj skrót z herbem drużyny na ekran główny telefonu — po kliknięciu otworzy stronę główną.'}
                </p>
              </div>
            </div>

            {isInstalled ? (
              <Badge color="green" className="gap-1.5 py-1.5 px-3 self-start sm:self-center shrink-0">
                <CheckCircle2 className="w-4 h-4" />
                Zainstalowano na urządzeniu
              </Badge>
            ) : (
              <Button
                variant="primary"
                onClick={handleInstallApp}
                className="w-full sm:w-auto min-h-[44px] shrink-0"
              >
                <Smartphone className="w-4 h-4" />
                Dodaj ikonę na ekran główny
              </Button>
            )}
          </div>

          {showInstallHelp && !isInstalled && (
            <div className="rounded-lg border border-blue-500/30 dark:border-sky-400/30 bg-blue-600/5 dark:bg-[#050A1F]/70 p-3.5 text-xs text-muted-foreground space-y-2">
              {isIos ? (
                <>
                  <p className="font-semibold text-foreground flex items-center gap-1.5">
                    <Share className="w-3.5 h-3.5 text-[#1D4ED8] dark:text-[#38BDF8]" />
                    Instrukcja dla iPhone / iPad (Safari):
                  </p>
                  <ol className="list-decimal list-inside space-y-1">
                    <li>
                      Dotknij ikony <strong className="text-foreground">Udostępnij</strong> (kwadrat
                      ze strzałką w górę) na pasku Safari.
                    </li>
                    <li>
                      Wybierz z listy <strong className="text-foreground">Do ekranu początkowego</strong>,
                      a następnie kliknij <strong className="text-foreground">Dodaj</strong>.
                    </li>
                  </ol>
                </>
              ) : (
                <>
                  <p className="font-semibold text-foreground">
                    Jeśli przeglądarka nie otworzyła okna automatycznie:
                  </p>
                  <ol className="list-decimal list-inside space-y-1">
                    <li>
                      Otwórz menu przeglądarki (<strong className="text-foreground">⋮</strong> w prawym
                      górnym rogu Chrome / Edge).
                    </li>
                    <li>
                      Wybierz <strong className="text-foreground">Dodaj do ekranu głównego</strong> lub{' '}
                      <strong className="text-foreground">Zainstaluj aplikację</strong>.
                    </li>
                  </ol>
                </>
              )}
            </div>
          )}
        </div>
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* Eksport Excel i CSV */}
        <Card
          title="Eksport danych"
          subtitle="Pobierz listy zawodników, historię meczów i statystyki"
        >
          <div className="space-y-3">
            <Button
              variant="primary"
              className="w-full min-h-[44px] justify-start"
              onClick={() => exportToExcel(data, 'all')}
            >
              <FileSpreadsheet className="w-4 h-4" />
              Eksportuj pełny raport do Excel (.xlsx)
            </Button>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              <Button
                variant="outline"
                size="sm"
                className="w-full min-h-[44px] sm:min-h-[40px]"
                onClick={() => exportToCsv(data, 'players')}
              >
                <FileText className="w-3.5 h-3.5" />
                CSV Zawodnicy
              </Button>
              <Button
                variant="outline"
                size="sm"
                className="w-full min-h-[44px] sm:min-h-[40px]"
                onClick={() => exportToCsv(data, 'matches')}
              >
                <FileText className="w-3.5 h-3.5" />
                CSV Mecze
              </Button>
              <Button
                variant="outline"
                size="sm"
                className="w-full min-h-[44px] sm:min-h-[40px]"
                onClick={() => exportToCsv(data, 'stats', 'all')}
              >
                <FileText className="w-3.5 h-3.5" />
                CSV Statystyki
              </Button>
            </div>
          </div>
        </Card>

        {/* Kopia zapasowa JSON */}
        <Card
          title="Kopia zapasowa (JSON)"
          subtitle="Pełny backup wszystkich zawodników, meczów, boisk i sezonów"
        >
          <div className="space-y-3">
            <div className="flex flex-col sm:flex-row flex-wrap gap-2.5">
              <Button
                variant="secondary"
                className="w-full sm:w-auto min-h-[44px]"
                onClick={() => exportJsonBackup(data)}
              >
                <Download className="w-4 h-4" />
                Pobierz kopię JSON
              </Button>
              <Button
                variant="outline"
                className="w-full sm:w-auto min-h-[44px]"
                onClick={() => jsonInputRef.current?.click()}
              >
                <Upload className="w-4 h-4" />
                Przywróć z JSON
              </Button>
              <input
                ref={jsonInputRef}
                type="file"
                accept=".json,application/json"
                onChange={handleJsonRestore}
                className="hidden"
              />
            </div>
            <p className="text-xs text-muted-foreground leading-relaxed">
              Dane aplikacji są przechowywane w chmurze Cloud Firestore i współdzielone w czasie
              rzeczywistym ze wszystkimi osobami posiadającymi link. Ponieważ każdy z dostępem może
              edytować lub usuwać wpisy, zalecamy regularne pobieranie kopii zapasowej JSON.
            </p>
          </div>
        </Card>

        {/* Import zawodników CSV / XLSX */}
        <Card
          title="Import zawodników (CSV / Excel)"
          subtitle="Wczytaj arkusz z kolumnami: Imię, Nazwisko, Pseudonim, Pozycja, Ocena, Aktywny"
        >
          <div className="space-y-3">
            <label className="flex items-center gap-2.5 min-h-[40px] text-xs text-muted-foreground cursor-pointer select-none">
              <input
                type="checkbox"
                checked={replaceOnImport}
                onChange={(e) => setReplaceOnImport(e.target.checked)}
                className="w-4 h-4 rounded accent-[#2563EB] dark:accent-[#38BDF8]"
              />
              Zastąp obecną listę zawodników (domyślnie dopisuje nowych)
            </label>

            <div>
              <Button
                variant="outline"
                className="w-full sm:w-auto min-h-[44px]"
                onClick={() => sheetInputRef.current?.click()}
              >
                <DatabaseBackup className="w-4 h-4" />
                Wybierz plik .csv / .xlsx
              </Button>
              <input
                ref={sheetInputRef}
                type="file"
                accept=".csv,.xlsx,.xls"
                onChange={handleSheetImport}
                className="hidden"
              />
            </div>
          </div>
        </Card>

        {/* Motyw */}
        <Card title="Wygląd interfejsu" subtitle="Wybierz preferowany tryb kolorystyczny">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => setTheme('light')}
              className={`min-h-[48px] p-3.5 rounded-lg border flex items-center gap-3 text-sm font-semibold transition-all ${
                theme === 'light'
                  ? 'border-[#1D4ED8] bg-blue-600/10 text-[#1D4ED8] ring-1 ring-[#1D4ED8]'
                  : 'border-[#CBD5E1] dark:border-[#1E2E68] text-foreground hover:bg-blue-500/10'
              }`}
            >
              <Sun className="w-4 h-4 text-amber-500 shrink-0" />
              Tryb jasny
            </button>
            <button
              type="button"
              onClick={() => setTheme('dark')}
              className={`min-h-[48px] p-3.5 rounded-lg border flex items-center gap-3 text-sm font-semibold transition-all ${
                theme === 'dark'
                  ? 'border-[#38BDF8] bg-[#38BDF8]/15 text-[#38BDF8] ring-1 ring-[#38BDF8]'
                  : 'border-[#CBD5E1] dark:border-[#1E2E68] text-foreground hover:bg-blue-500/10'
              }`}
            >
              <Moon className="w-4 h-4 text-[#38BDF8] shrink-0" />
              Tryb ciemny
            </button>
          </div>
        </Card>
      </div>

      {/* Strefa resetu */}
      <Card
        title="Reset statystyk i dane przykładowe"
        subtitle="Reset statystyk usuwa mecze przy pełnym zachowaniu listy zawodników i boisk"
        className="border-rose-500/35 dark:border-rose-500/35"
      >
        <div className="flex flex-col sm:flex-row sm:flex-wrap gap-3">
          <Button
            variant="outline"
            className="w-full sm:w-auto min-h-[44px] border-rose-500/50 text-rose-600 hover:bg-rose-500/10 dark:border-rose-500/45 dark:text-rose-400 dark:hover:bg-rose-500/15"
            onClick={() => setConfirmReset('current')}
          >
            <Trash2 className="w-4 h-4 text-rose-500" />
            Resetuj statystyki bieżącego sezonu
          </Button>
          <Button
            variant="danger"
            className="w-full sm:w-auto min-h-[44px] bg-rose-600 hover:bg-rose-700"
            onClick={() => setConfirmReset('all')}
          >
            <Trash2 className="w-4 h-4" />
            Resetuj wszystkie statystyki (wszystkie sezony)
          </Button>
          <Button
            variant="secondary"
            className="w-full sm:w-auto min-h-[44px]"
            onClick={() => setConfirmSample(true)}
          >
            <RotateCcw className="w-4 h-4" />
            Przywróć dane przykładowe (20 zawodników)
          </Button>
        </div>
      </Card>

      <ConfirmDialog
        open={confirmReset !== null}
        onClose={() => setConfirmReset(null)}
        onConfirm={() => {
          if (confirmReset) {
            resetStats(confirmReset);
            setFeedback({
              type: 'success',
              text:
                confirmReset === 'all'
                  ? 'Zresetowano wszystkie statystyki i mecze w chmurze. Lista zawodników została zachowana.'
                  : 'Zresetowano mecze i statystyki bieżącego sezonu w chmurze.',
            });
          }
        }}
        title="Reset statystyk"
        message={
          confirmReset === 'all'
            ? 'Czy na pewno chcesz usunąć wszystkie mecze ze wszystkich sezonów? Zawodnicy oraz boiska pozostaną nienaruszeni.'
            : 'Czy na pewno chcesz usunąć wszystkie mecze z bieżącego sezonu? Lista zawodników zostanie zachowana.'
        }
        confirmLabel="Resetuj statystyki"
      />

      <ConfirmDialog
        open={confirmSample}
        onClose={() => setConfirmSample(false)}
        onConfirm={() => {
          restoreSampleData();
          setFeedback({
            type: 'success',
            text: 'Zapisano w chmurze zestaw danych przykładowych (20 zawodników, 3 boiska, 8 meczów).',
          });
        }}
        title="Przywróć dane przykładowe"
        message="Uwaga: ta operacja zastąpi wspólne dane online dla wszystkich użytkowników zestawem startowym (20 zawodników, 3 boiska, Sezon 2026 i 8 meczów)."
        confirmLabel="Przywróć dane"
        variant="primary"
      />
    </div>
  );
}
