// The paywall shows at Kingman (300), or at 330 / 455 for a player who drove through the night,
// so it says the miles, not the town.
const apply = require('./_apply.js');
apply('mile-marker-v2.html', [
  { name: 'paywall says the miles',
    from: `<div class="paywall-body">You made it to Kingman.<br>`,
    to: `<div class="paywall-body">You've driven \${state.currentMile + (state.extra || 0)} miles.<br>` }
]);
