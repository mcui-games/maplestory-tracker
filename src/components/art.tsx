/**
 * Original decorations drawn for this site: a maple leaf, a meso coin, a boss crystal, and a
 * sky-and-hills backdrop. No game assets are used or loaded.
 */

export function Leaf({ size = 24, color = 'var(--maple)' }: { size?: number; color?: string }) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} aria-hidden="true">
      <path d="M12 2.5l1.7 3.9 3.1-1.4-.7 3.7 3.4 1-2.8 2.2 1.4 2.8-3.5-.5L12 21.5l-2.6-7.3-3.5.5 1.4-2.8-2.8-2.2 3.4-1-.7-3.7 3.1 1.4z" fill={color} />
      <path d="M12 9v12.5" stroke="rgba(0,0,0,.18)" strokeWidth="1" />
    </svg>
  );
}

export function Coin({ size = 18 }: { size?: number }) {
  return (
    <svg viewBox="0 0 20 20" width={size} height={size} aria-hidden="true" className="icon">
      <circle cx="10" cy="10" r="8.5" fill="#F2B21B" stroke="#A86F00" strokeWidth="1.5" />
      <circle cx="10" cy="10" r="5.6" fill="none" stroke="#FFE38A" strokeWidth="1.3" />
      <path d="M7.2 12.6V7.4l2.8 3 2.8-3v5.2" fill="none" stroke="#A86F00" strokeWidth="1.5" strokeLinejoin="round" />
    </svg>
  );
}

export function Crystal({ size = 18 }: { size?: number }) {
  return (
    <svg viewBox="0 0 20 20" width={size} height={size} aria-hidden="true" className="icon">
      <path d="M10 1.5l6 6-6 11-6-11z" fill="#9AD8F2" stroke="#2F6F96" strokeWidth="1.3" strokeLinejoin="round" />
      <path d="M4 7.5h12M10 1.5l-2.4 6L10 18.5l2.4-11z" fill="none" stroke="#2F6F96" strokeWidth=".9" strokeLinejoin="round" />
      <path d="M7.4 4.5l1.3-1.3" stroke="#fff" strokeWidth="1.2" strokeLinecap="round" />
    </svg>
  );
}

export function Star({ on = true }: { on?: boolean }) {
  return (
    <svg viewBox="0 0 12 12" width="12" height="12" aria-hidden="true" className="icon">
      <path d="M6 .8l1.5 3.3 3.6.4-2.7 2.4.8 3.6L6 8.7 2.8 10.5l.8-3.6L.9 4.5l3.6-.4z" fill={on ? '#FFC928' : '#D8DCE2'} stroke={on ? '#B98500' : '#A9B0BA'} strokeWidth=".8" strokeLinejoin="round" />
    </svg>
  );
}

/** Soft clouds drifting across the top of the page. */
export function Sky() {
  return (
    <div className="sky" aria-hidden="true">
      <svg className="cloud cloud--a" viewBox="0 0 120 50"><path d="M18 42h86a14 14 0 0 0 0-28 20 20 0 0 0-37-8 16 16 0 0 0-27 8A17 17 0 0 0 18 42z" /></svg>
      <svg className="cloud cloud--b" viewBox="0 0 120 50"><path d="M18 42h86a14 14 0 0 0 0-28 20 20 0 0 0-37-8 16 16 0 0 0-27 8A17 17 0 0 0 18 42z" /></svg>
      <svg className="cloud cloud--c" viewBox="0 0 120 50"><path d="M18 42h86a14 14 0 0 0 0-28 20 20 0 0 0-37-8 16 16 0 0 0-27 8A17 17 0 0 0 18 42z" /></svg>
    </div>
  );
}

/** Rolling hills, a few trees and a strip of soil along the bottom of the page. */
export function Hills() {
  return (
    <svg className="hills" viewBox="0 0 1200 160" preserveAspectRatio="none" aria-hidden="true">
      <path d="M0 90 C 150 40, 300 40, 450 80 S 750 120, 900 70 S 1100 40, 1200 70 V160 H0z" fill="#A6D98A" />
      <g className="trees" fill="#5FA548">
        <circle cx="210" cy="58" r="22" /><circle cx="236" cy="50" r="18" /><rect x="219" y="66" width="6" height="22" fill="#8A5A34" />
        <circle cx="960" cy="52" r="20" /><circle cx="984" cy="60" r="16" /><rect x="968" y="62" width="6" height="20" fill="#8A5A34" />
      </g>
      <path d="M0 118 C 200 92, 380 100, 600 116 S 1000 124, 1200 104 V160 H0z" fill="#79C25A" />
      <path d="M0 140 H1200 V160 H0z" fill="#9B6B42" />
      <path d="M0 138 H1200 V146 H0z" fill="#5E9E41" />
    </svg>
  );
}
