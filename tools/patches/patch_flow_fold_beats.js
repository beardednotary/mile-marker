// Ray, 2026-12-27: folding the El Camino's warning straight into "Don't stop at the fruit
// stand." is out of rhythm: some one-button screens are a pause on purpose. `beat: true`
// keeps a scene's own screen and button under ?flow=fold. Chosen where the next scene
// echoes this one, starts a new day, or arrives at the end of the road.
const apply = require('./_apply.js');
const mark = (id, why) => ({ name: id, from: `\n  ${id}: {\n`, to: `\n  ${id}: {\n    beat: true,   // keeps its own screen under ?flow=fold: ${why}\n` });

apply('mile-marker-v2.html', [
  { name: 'engine: a beat is never folded',
    from: `  if (!FLOW_FOLD || node.isVictory || node.runEnd || /^(strand_|death_)/.test(nodeId)) return null;`,
    to: `  if (!FLOW_FOLD || node.beat || node.isVictory || node.runEnd || /^(strand_|death_)/.test(nodeId)) return null;` },
  mark('sw_005a', 'the warning, then the next scene repeats it'),
  mark('sw_008a', 'the night, before Morning'),
  mark('sw_008b', 'the night, before Morning'),
  mark('sw_008c', 'the night, before Morning'),
  mark('sw_008e', 'the night, before Morning'),
  mark('sw_010a', 'the last of the El Camino'),
  mark('sw_010b', 'the last of the El Camino'),
  mark('sw_010c', 'the last of the El Camino'),
  mark('sw_010d', 'the last of the El Camino'),
  mark('sw_011_help', 'arriving'),
  mark('sw_011d', 'arriving'),
  { name: 'build stamp', from: `const BUILD = '2026-12-27.1';`, to: `const BUILD = '2026-12-27.2';` }
]);
apply('routes/deep-south.js', [mark('ds_013', 'the bridge into the city, before the end')]);
apply('routes/pacific-coast.js', [
  mark('pc_k01', 'pulled over at the first full view of the sea'),
  mark('pc_kd_shore', 'the last long way, before the bridge'),
  mark('pc_kn_shore', 'the last long way, before the bridge')
]);
