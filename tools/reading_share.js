// Read-only. Usage: node tools/reading_share.js   (SHORT=1 for ?setup=short, ONLY=southwest for one route)
// What a player reads on each decision screen under the default (fold) flow:
//   lead  = the result of the last choice + any one-button scenes folded into this screen
//   scene = this scene's own setup text (the "toll" in the Reddit comment)
//   choice = words per choice row (text + sub)
const path = require('path');
const REPO = path.join(__dirname, '..');
const S = require(path.join(REPO, 'tools/sim.js'));
const { X, NODES, P } = S;

const words = (v) => {
  if (v == null) return 0;
  if (Array.isArray(v)) return v.reduce((a, s) => a + words(s), 0);
  if (typeof v !== 'string') return 0;
  return v.replace(/<[^>]+>/g, ' ').split(/\s+/).filter(Boolean).length;
};
const SHORT = !!process.env.SHORT;
const rd = (v, st) => (typeof v === 'function' ? v(st) : v) || [];
const sceneText = (n, st) => { X.setState(st); if (SHORT && n.brief) return rd(n.brief, st); return n.textFn ? n.textFn(st) : n.text; };
const outText = (n, key, st) => { const o = (n.outcomes || {})[key]; return typeof o === 'function' ? o(st) : o; };

function folds(id, n, st) {
  if (n.beat || n.isVictory || n.runEnd || /^(strand_|death_)/.test(id)) return null;
  const vis = (n.choices || []).filter(c => !c.showIf || c.showIf(st));
  if (vis.length !== 1) return null;
  const c = vis[0];
  if (c.check || c.pump || c.action || c.strand || c.take || c.requires || c.addMiles || c.outcome || !c.next) return null;
  if (X.isChoiceLocked(c)) return null;
  return c;
}

// A lighter copy of sim.run that records screens. Stats still move (rolls, deltas, pumps)
// so textFn branches see a plausible state; stranding is followed the same way.
function walk(routeId, arch, policy, out) {
  const RT = X.ROUTES[routeId];
  const a = S.ARCHETYPES[arch];
  const st = { archetype: arch, flags: {}, road: 0, choices: 0, stats: { ...a.stats }, maxStats: { ...a.max },
    currentNode: RT.start, lastRoll: null, strandings: 0, strandReturn: null, lastMile: 0, paid: true, run: 1,
    route: RT.id, taken: 0, extra: 0, carried: { routes: {}, objects: [], arrived: 0 },
    seed: (Math.floor(Math.random() * 0xffffffff) >>> 0) || 1 };
  X.setState(st);
  let node = RT.start, lead = 0, steps = 0;
  while (steps++ < 200) {
    if (node === '__RESUME__') node = st.strandReturn || RT.strandFallback;
    const n0 = NODES[node];
    if (n0 && n0.oneOf && n0.oneOf.length) { X.setState(st); node = n0.oneOf[Math.floor(X.runRand('slot:' + node) * n0.oneOf.length) % n0.oneOf.length]; }
    node = X.resolveSlot ? (X.setState(st), X.resolveSlot(node)) : node;
    st.currentNode = node;
    const n = NODES[node];
    if (!n) return;
    if (n.onLoad) n.onLoad(st);
    const drove = n.mile != null ? Math.max(0, n.mile - (st.lastMile || 0)) : 0;
    if (n.mile != null) st.lastMile = n.mile;
    X.setState(st); X.radioLine(n, drove);
    if (node === 'strand_end' || n.runEnd || n.isVictory) return;
    const sw = words(sceneText(n, st));
    const f = folds(node, n, st);
    if (f) { lead += sw; node = f.next; continue; }
    const cs = (n.choices || []).filter(c => (!c.showIf || c.showIf(st)));
    const open = cs.filter(c => !X.isChoiceLocked(c));
    if (!open.length) return;
    if (cs.length >= 2) {
      const per = cs.map(c => words(c.text) + words(c.sub));
      out.push({ id: node, route: routeId, lead, scene: sw, choiceAvg: per.reduce((x, y) => x + y, 0) / per.length, choiceAll: per.reduce((x, y) => x + y, 0), n: cs.length });
    }
    lead = 0;
    const c = policy(open, st);
    Object.assign(st.flags, c.flags || {});
    if (c.road) st.road = Math.max(-8, Math.min(8, (st.road || 0) + c.road));
    let r = c.check ? (X.rollCheck(c.check.stat, c.check.difficulty) ? c.success : c.failure)
      : { next: c.next, outcome: c.outcome, deltas: c.deltas, strand: c.strand, strandReturn: c.strandReturn };
    r = r || {};
    Object.assign(st.flags, r.flags || {});
    if (r.take) { st.taken = Math.min(r.take, st.stats.wallet || 0); r = Object.assign({}, r, { deltas: Object.assign({}, r.deltas, { wallet: -st.taken }) }); }
    const pump = r.pump || (r.next && c.pump);
    if (pump) r = Object.assign({}, r, { deltas: Object.assign({}, r.deltas, X.pumpDeltas(st, pump)) });
    X.applyDeltas(r.deltas || {});
    if (c.addMiles) st.extra = (st.extra || 0) + c.addMiles;
    const trip = X.mileageCost(r.next, c.addMiles);
    if (trip.tank) X.applyDeltas({ tank: trip.tank }, trip.miles);
    if (r.outcome) lead += words(outText(n, r.outcome, st));
    if (SHORT) { X.setState(st); lead += words(rd((c.check && r.after) || c.after, st)) + words(rd(n.after, st)); }
    const dry = st.stats.tank <= 0;
    if (r.strand || dry) { st.strandReturn = r.strandReturn || (dry ? r.next : null) || st.strandReturn || RT.strandFallback; st.strandings++; node = st.strandings >= 2 ? ((RT.strand || {}).end || 'strand_end') : ((RT.strand || {}).one || 'strand_1'); continue; }
    node = r.next;
  }
}

const med = (a) => { const s = [...a].sort((x, y) => x - y); return s.length ? s[Math.floor(s.length / 2)] : 0; };
const sum = (a) => a.reduce((x, y) => x + y, 0);
const archs = Object.keys(S.ARCHETYPES);
const routes = Object.keys(X.ROUTES);
const all = [];
const only = process.env.ONLY; for (const rt of routes.filter(r => !only || r === only)) for (let i = 0; i < 400; i++) walk(rt, archs[i % archs.length], i % 2 ? P.random : P.smart, all);

console.log('route'.padEnd(14), 'screens/run', 'lead', 'scene', 'row', 'scene÷row', 'scene share of reading');
for (const rt of routes) {
  const a = all.filter(s => s.route === rt); if (!a.length) continue;
  const runs = 400;
  const L = sum(a.map(s => s.lead)), Sc = sum(a.map(s => s.scene)), C = sum(a.map(s => s.choiceAll));
  console.log(rt.padEnd(14), (a.length / runs).toFixed(1).padStart(11), String(med(a.map(s => s.lead))).padStart(4),
    String(med(a.map(s => s.scene))).padStart(5), med(a.map(s => Math.round(s.choiceAvg))).toString().padStart(3),
    (med(a.map(s => s.scene / s.choiceAvg))).toFixed(1).padStart(9),
    ('lead ' + Math.round(100 * L / (L + Sc + C)) + '%  scene ' + Math.round(100 * Sc / (L + Sc + C)) + '%  choices ' + Math.round(100 * C / (L + Sc + C)) + '%').padStart(34));
}
// Per-scene: the setups that cost the most relative to a row. Unique scenes, median over visits.
const by = {};
for (const s of all) (by[s.id] = by[s.id] || []).push(s);
const rows = Object.entries(by).map(([id, v]) => ({ id, route: v[0].route, visits: v.length, scene: med(v.map(x => x.scene)), lead: med(v.map(x => x.lead)), row: Math.round(med(v.map(x => x.choiceAvg))) }));
const within = (k) => rows.filter(r => r.scene <= k * r.row).length;
console.log('\nunique decision scenes', rows.length, '| setup ≤ 1.5× a row:', within(1.5), '| ≤ 3×:', within(3), '| > 5×:', rows.filter(r => r.scene > 5 * r.row).length);
console.log('\nheaviest setups (words), by visits × setup:');
rows.sort((a, b) => b.visits * b.scene - a.visits * a.scene).slice(0, 15).forEach(r => console.log(' ', r.id.padEnd(22), r.route.padEnd(12), 'setup', String(r.scene).padStart(3), ' lead', String(r.lead).padStart(3), ' row', r.row));
if (process.env.ROWS) require('fs').writeFileSync(process.env.ROWS, JSON.stringify(rows, null, 1));
