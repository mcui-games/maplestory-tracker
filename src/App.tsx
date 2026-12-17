import { Shell } from './components/Shell';
import { usePage } from './lib/router';
import { StoreProvider, useStore } from './lib/store';
import { BossesPage } from './pages/BossesPage';
import { CharacterPage } from './pages/CharacterPage';
import { GoalsPage } from './pages/GoalsPage';
import { HomePage } from './pages/HomePage';
import { LegionPage } from './pages/LegionPage';
import { MesosPage } from './pages/MesosPage';

function Routes() {
  const page = usePage();
  const { status, error, tracker, issues } = useStore();

  let body;
  if (status === 'loading') body = <div className="loading" role="status">Loading…</div>;
  else if (status === 'error' || !tracker) body = <div className="banner" role="alert"><strong>Couldn't load the data.</strong> {error}</div>;
  else {
    switch (page) {
      case 'character': body = <CharacterPage t={tracker} />; break;
      case 'bosses': body = <BossesPage t={tracker} />; break;
      case 'legion': body = <LegionPage t={tracker} />; break;
      case 'mesos': body = <MesosPage t={tracker} />; break;
      case 'goals': body = <GoalsPage t={tracker} />; break;
      default: body = <HomePage t={tracker} />;
    }
  }
  return (
    <Shell page={page}>
      {issues.length > 0 && (
        <details className="banner">
          <summary>{issues.length} problem{issues.length === 1 ? '' : 's'} in tracker.json</summary>
          <ul>{issues.map((i, n) => <li key={n}>{i}</li>)}</ul>
        </details>
      )}
      {body}
    </Shell>
  );
}

export function App() {
  return <StoreProvider><Routes /></StoreProvider>;
}
