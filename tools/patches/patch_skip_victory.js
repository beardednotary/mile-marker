// Found while checking the new layout (2026-11-28): tapping "tap to skip" on a road's last scene
// cancelled the timer that shows the arrival screen, and skipAnimation() only re-rendered
// choices for ordinary scenes, so the player was left on the final scene with no way forward.
// Every road. Now skipping the last scene goes straight to the arrival screen.
const apply = require('./_apply.js');
apply('mile-marker-v2.html', [
  { name: 'skipping the last scene shows the arrival',
    from: `  const node = NODES[state.currentNode];
  if (node && !node.isVictory && !document.querySelector('#choices .choice-btn')) renderChoices(node);`,
    to: `  const node = NODES[state.currentNode];
  if (node && node.isVictory) { showVictory(node); state.animating = false; return; }
  if (node && !document.querySelector('#choices .choice-btn')) renderChoices(node);` }
]);
