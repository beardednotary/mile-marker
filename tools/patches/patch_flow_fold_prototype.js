// Ray, 2026-12-27: a reader on r/interactivefiction said the game reads more than it plays.
// Half the free desert stretch is screens with one button ("Keep going"). ?flow=fold folds
// those, and the Continue after a roll, into the next real decision: what happened opens the
// next scene, under a rule. Off unless asked for. Nothing in the content changes.
const apply = require('./_apply.js');
apply('mile-marker-v2.html', [
  { name: 'switch',
    from: `function loadNode(nodeId) {`,
    to: `// ?flow=fold: a screen with one way out is not a screen of its own (see loadNode).
const FLOW_FOLD = (typeof globalThis !== 'undefined' && globalThis.__FLOW_FOLD === true) ||
  (typeof location !== 'undefined' && /[?&]flow=fold\\b/.test((location && location.search) || ''));

// The one choice a scene offers, if that is all it offers and taking it decides nothing:
// no roll, no pump, no price, no lock, no stranding, and it goes somewhere else.
function foldThrough(nodeId, node) {
  if (!FLOW_FOLD || node.isVictory || node.runEnd || /^(strand_|death_)/.test(nodeId)) return null;
  const vis = (node.choices || []).filter(c => !c.showIf || c.showIf(state));
  if (vis.length !== 1) return null;
  const c = vis[0];
  if (c.check || c.pump || c.action || c.strand || c.take || c.requires || c.addMiles || c.outcome || !c.next) return null;
  if (resolveSlot(c.next) === nodeId || isChoiceLocked(c)) return null;
  return c;
}

function loadNode(nodeId, lead) {` },

  { name: 'fold a pass-through scene into the next one',
    from: `  const sceneText = document.getElementById('scene-text');
  sceneText.innerHTML = '';
  text.forEach(p => {`,
    to: `  // Take the only way out the way handleChoice would, and carry this scene's text forward.
  const _pass = foldThrough(nodeId, node);
  if (_pass) {
    const carried = (lead || []).concat(text.filter(p => !(typeof p === 'string' && p.indexOf('%%RADIO%%') === 0)));
    applyFlags(_pass.flags);
    if (_pass.road) state.road = Math.max(-8, Math.min(8, (state.road || 0) + _pass.road));
    const before = (state.lastEffects || []).slice();
    applyDeltas(_pass.deltas || {});
    const eventFx = state.lastEffects.slice();
    const trip = mileageCost(_pass.next);
    if (trip.tank) applyDeltas({ tank: trip.tank }, trip.miles);
    state.lastEffects = before.concat(eventFx, trip.tank ? state.lastEffects : []);
    updateStatsUI(state.lastEffects);
    if (state.stats.tank <= 0) { strandOut(_pass.next); return; }
    loadNode(_pass.next, carried);
    return;
  }
  if (lead && lead.length) text = lead.map(p => '%%LEAD%%' + p).concat(['%%RULE%%'], text);

  const sceneText = document.getElementById('scene-text');
  sceneText.innerHTML = '';
  text.forEach(p => {
    if (p === '%%RULE%%') {
      const hr = document.createElement('div');
      hr.className = 'scene-paragraph fold-rule';
      hr.dataset.lead = '1';
      hr.style.cssText = 'border-top:2px solid rgba(128,128,128,0.35);margin:12px 0;';
      sceneText.appendChild(hr);
      return;
    }
    if (typeof p === 'string' && p.indexOf('%%LEAD%%') === 0) {
      const div = document.createElement('div');
      div.className = 'scene-paragraph fold-lead';
      div.dataset.lead = '1';
      div.innerHTML = p.slice(8);
      handLetter(div);
      sceneText.appendChild(div);
      return;
    }` },

  { name: 'carried text comes in quicker than the new scene',
    from: `  paragraphs.forEach((p, i) => {
    state.timeouts.push(setTimeout(() => p.classList.add('visible'), i * 550 + 200));
  });

  const afterText = paragraphs.length * 550 + 600;`,
    to: `  // Same 550ms rhythm as always; text carried over from a folded screen comes in at 300.
  let _at = 200;
  paragraphs.forEach((p) => {
    const at = _at;
    state.timeouts.push(setTimeout(() => p.classList.add('visible'), at));
    _at += (p.dataset && p.dataset.lead) ? 300 : 550;
  });

  const afterText = _at + 400;` },

  { name: 'a roll result opens the next scene instead of waiting on Continue',
    from: `  if (told) {
    saveGame(result.next);   // closing the app mid-outcome resumes after the choice, not before it
    showOutcomeThen(told, result.next);`,
    to: `  if (told && FLOW_FOLD) { loadNode(result.next, told); return; }
  if (told) {
    saveGame(result.next);   // closing the app mid-outcome resumes after the choice, not before it
    showOutcomeThen(told, result.next);` },

  { name: 'build stamp', from: `const BUILD = '2026-12-23.3';`, to: `const BUILD = '2026-12-27.1';` }
]);
