// Lists every distinct place a carried result meets the next setup, from a play_taps.js transcript.
// node tools/seams.js <transcript.txt>   — read all of them after any change that joins text onto one screen.
const fs = require('fs');
const lines = fs.readFileSync(process.argv[2], 'utf8').split('\n');
const seams = new Map();
let node = null, lead = [], setup = null, seenRule = false;
const flush = () => { if (node && lead.length && setup) { const k = node + ' | ' + lead[lead.length - 1] + ' ⟶ ' + setup; seams.set(k, (seams.get(k) || 0) + 1); } };
for (const l of lines) {
  const m = l.match(/^-- (\S+)/);
  if (m) { flush(); node = m[1]; lead = []; setup = null; seenRule = false; continue; }
  if (l.startsWith('  | ---')) { seenRule = true; continue; }
  if (l.startsWith('  | ')) { lead.push(l.slice(4).slice(0, 110)); continue; }
  if (seenRule && setup == null && l.trim() && !l.startsWith('   [') && !l.startsWith('[radio]')) setup = l.slice(0, 90);
}
flush();
[...seams.keys()].sort().forEach(k => console.log(k));
console.log('unique seams:', seams.size);
