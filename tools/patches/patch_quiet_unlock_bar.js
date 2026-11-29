// Ray, 2026-11-29: the "Unlock all four roads" bar on the roads screen is fine as a line, but it
// should be less prominent. It was a blue road-sign card with the same weight as the roads above
// it. Now it is a plain outlined row in the page's own colours, so the four signs stay the
// thing you look at. Still a full-width button with a 44px tap target.
const apply = require('./_apply.js');
apply('mile-marker-v2.html', [
  { name: 'quiet unlock row',
    from: `.rt-card.bundle { background: var(--blue); display: flex; align-items: center; gap: 10px; }
.rt-card.bundle b { font-size: 16px; font-weight: 800; }
.rt-card.bundle span { margin-left: auto; font-size: 16px; font-weight: 800; }`,
    to: `.rt-card.bundle { background: transparent; color: var(--text); border: 1px solid var(--rule); box-shadow: none; display: flex; align-items: center; gap: 10px; min-height: 44px; margin-top: 4px; padding: 8px 12px; }
.rt-card.bundle b { font-size: 13px; font-weight: 700; }
.rt-card.bundle span { margin-left: auto; font-size: 13px; font-weight: 600; color: var(--muted); }` },
  { name: 'build stamp', from: `const BUILD = '2026-11-29.1';`, to: `const BUILD = '2026-11-29.2';` }
]);
