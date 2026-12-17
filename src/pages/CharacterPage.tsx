import { Leaf } from '../components/art';
import { Bar, Empty, Window } from '../components/bits';
import { day } from '../lib/format';
import type { Tracker } from '../lib/types';

/** Stats worth showing big; everything else goes in the full sheet. */
const KEY = ['Boss damage', 'Ignore defense', 'Damage', 'Final damage', 'Critical damage', 'Attack power', 'Star Force', 'Mesos obtained'];

export function CharacterPage({ t }: { t: Tracker }) {
  const c = t.character;
  const keyRows = KEY.flatMap((k) => t.sheet.filter((r) => r.label === k));
  const arc = t.symbols.arcane, sac = t.symbols.sacred;
  return (
    <>
      <Window title={`${c.name} · ${c.job}`} icon={<Leaf size={18} />} tone="maple">
        {t.sheet.length === 0 ? <Empty>No stat window yet.</Empty> : (
          <div className="key-stats">
            {keyRows.map((r) => (
              <div key={r.label} className="key-stat"><span className="stat-label">{r.label}</span><span className="key-val">{r.value}</span></div>
            ))}
          </div>
        )}
        <p className="muted small">From the stat window{c.asOf ? `, ${day(c.asOf)}` : ''}.</p>
      </Window>

      <div className="grid-2">
        <Window title="Arcane symbols">
          {arc.length === 0 ? <Empty>Not recorded.</Empty> : (
            <ul className="symbols">
              {arc.map((s) => (
                <li key={s.name}>
                  <span className="sym-name">{s.name}</span>
                  <span className="sym-lvl">{s.level >= 20 ? 'MAX' : `Lv ${s.level}`}</span>
                  <Bar value={s.level / 20} label={`${s.name} level`} />
                </li>
              ))}
            </ul>
          )}
          <p className="muted small">{arc.filter((s) => s.level >= 20).length} of 6 maxed</p>
        </Window>
        <Window title="Sacred symbols">
          {sac.length === 0 ? <Empty>Not recorded.</Empty> : (
            <ul className="symbols">
              {sac.map((s) => (
                <li key={s.name}>
                  <span className="sym-name">{s.name}</span>
                  <span className="sym-lvl">{s.level >= 11 ? 'MAX' : `Lv ${s.level} / 11`}</span>
                  <Bar value={s.level / 11} label={`${s.name} level`} />
                </li>
              ))}
            </ul>
          )}
          <p className="muted small">{sac.length} of 6 unlocked. Sacred power is the main thing holding back harder bosses at your level.</p>
        </Window>
      </div>

      <Window title="Full stat sheet">
        {t.sheet.length === 0 ? <Empty>No stat window yet.</Empty> : (
          <dl className="sheet">
            {t.sheet.map((r) => <div key={r.label} className="sheet-row"><dt>{r.label}</dt><dd>{r.value}</dd></div>)}
          </dl>
        )}
      </Window>
    </>
  );
}
