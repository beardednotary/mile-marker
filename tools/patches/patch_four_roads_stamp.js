// Build stamp for the "all four roads" wording (Ray, 2026-11-28: future roads may be sold
// separately at $0.99-$1.99, so the unlock must not promise "every road").
const apply = require('./_apply.js');
apply('mile-marker-v2.html', [
  { name: 'build stamp', from: `const BUILD = '2026-11-28.1';`, to: `const BUILD = '2026-11-28.2';` }
]);
