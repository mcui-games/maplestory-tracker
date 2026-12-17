import type { ReactNode } from 'react';
import { nextBossReset, nextDailyReset, untilLabel } from '../lib/clock';
import { href, type Page } from '../lib/router';
import { useNow } from '../lib/store';
import { Crystal, Hills, Leaf, Sky } from './art';

const NAV: [Page, string][] = [['home', 'Home'], ['character', 'Character'], ['bosses', 'Bosses'], ['mesos', 'Mesos'], ['legion', 'Legion'], ['goals', 'Goals']];

const localTime = (d: Date) =>
  d.toLocaleString('en-US', { weekday: 'short', hour: 'numeric', minute: '2-digit' });

function ResetClock() {
  const now = useNow();
  const daily = nextDailyReset(now);
  const boss = nextBossReset(now);
  return (
    <div className="clock" aria-label="Game resets">
      <div className="clock-item">
        <span className="clock-label">Daily reset</span>
        <span className="clock-value">{untilLabel(now, daily)}</span>
      </div>
      <div className="clock-item">
        <span className="clock-label"><Crystal size={13} /> Boss reset</span>
        <span className="clock-value">{untilLabel(now, boss)}</span>
        <span className="clock-sub">{localTime(boss)}</span>
      </div>
    </div>
  );
}

export function Shell({ page, children }: { page: Page; children: ReactNode }) {
  return (
    <>
      <Sky />
      <div className="wrap">
        <header className="header">
          <a className="brand" href={href('home')}>
            <span className="brand-mark"><Leaf size={26} /></span>
            <span className="brand-name">Maple Tracker</span>
          </a>
          <ResetClock />
        </header>
        <nav className="tabs" aria-label="Pages">
          {NAV.map(([p, label]) => (
            <a key={p} className="tab" href={href(p)} aria-current={p === page ? 'page' : undefined}>{label}</a>
          ))}
        </nav>
        <main className="main">{children}</main>
      </div>
      <footer className="footer">
        <Hills />
        <p className="footer-note">A personal progress tracker. Not affiliated with Nexon. MapleStory is a trademark of Nexon.</p>
      </footer>
    </>
  );
}
