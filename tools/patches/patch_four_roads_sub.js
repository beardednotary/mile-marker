// The paywall button now reads "Unlock all four roads", so its sub-line should not repeat it.
const apply = require('./_apply.js');
apply('mile-marker-v2.html', [
  { name: 'paywall sub-line',
    from: `: 'All four roads, all the way.'}</span>`,
    to: `: 'The rest of this one, then the Delta, the coast and the Hi-Line.'}</span>` }
]);
