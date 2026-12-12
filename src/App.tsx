import { HashRouter, Navigate, Route, Routes } from 'react-router-dom';
import { Layout } from './components/layout/Layout';
import { LoadingScreen } from './components/ui/LoadingScreen';
import { Dashboard } from './pages/Dashboard';
import { Draw } from './pages/Draw';
import { Matches } from './pages/Matches';
import { Players } from './pages/Players';
import { Rankings } from './pages/Rankings';
import { Seasons } from './pages/Seasons';
import { Settings } from './pages/Settings';
import { Stats } from './pages/Stats';
import { Venues } from './pages/Venues';
import { DataProvider, useData } from './store/DataContext';
import { ThemeProvider } from './store/ThemeContext';

/**
 * Brama wstrzymująca renderowanie widoków do momentu wczytania początkowego stanu z Firestore.
 */
function DataGate() {
  const { loading } = useData();

  if (loading) {
    return <LoadingScreen />;
  }

  return (
    <HashRouter>
      <Layout>
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/zawodnicy" element={<Players />} />
          <Route path="/losowanie" element={<Draw />} />
          <Route path="/mecze" element={<Matches />} />
          <Route path="/statystyki" element={<Stats />} />
          <Route path="/rankingi" element={<Rankings />} />
          <Route path="/boiska" element={<Venues />} />
          <Route path="/sezony" element={<Seasons />} />
          <Route path="/ustawienia" element={<Settings />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Layout>
    </HashRouter>
  );
}

/**
 * Główny komponent aplikacji konfigurujący dostawców kontekstu i routing.
 */
export function App() {
  return (
    <ThemeProvider>
      <DataProvider>
        <DataGate />
      </DataProvider>
    </ThemeProvider>
  );
}

export default App;
