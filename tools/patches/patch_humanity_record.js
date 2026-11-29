// The record line said "You've..." three times in a row. Two sentences instead.
const apply = require('./_apply.js');
apply('mile-marker-v2.html', [
  { name: 'endings and keepsakes in one sentence',
    from: `    parts.push(e >= endings
      ? (endings === 1 ? "You've seen how it ends." : "You've seen all " + endings + ' endings.')
      : "You've seen " + e + ' of its ' + endings + ' endings.');
    const k = Object.keys(r.kept).length;
    if (k) parts.push(k >= keepsakes
      ? (keepsakes === 1 ? "You've found its keepsake." : "You've found all " + keepsakes + ' keepsakes.')
      : "You've found " + k + ' of its ' + keepsakes + ' keepsakes.');`,
    to: `    const k = Object.keys(r.kept).length;
    const seen = e >= endings ? (endings === 1 ? 'seen how it ends' : 'seen all ' + endings + ' endings') : 'seen ' + e + ' of its ' + endings + ' endings';
    const found = !k ? '' : k >= keepsakes ? (keepsakes === 1 ? ' and found its keepsake' : ' and found all ' + keepsakes + ' keepsakes') : ' and found ' + k + ' of its ' + keepsakes + ' keepsakes';
    parts.push('So far you have ' + seen + found + '.');` }
]);
