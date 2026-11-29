// The privacy page is live (2026-11-28), so the web beta shows the Privacy link again.
const apply = require('./_apply.js');
apply('mile-marker-v2.html', [
  { name: 'privacy link everywhere',
    from: `      \${SHOP.beta() ? '' : '<a href="https://dahvio.com/mile-marker-privacy" target="_blank" rel="noopener">Privacy</a>'}`,
    to: `      <a href="https://dahvio.com/mile-marker-privacy" target="_blank" rel="noopener">Privacy</a>` },
  { name: 'build stamp', from: `const BUILD = '2026-11-28.3';`, to: `const BUILD = '2026-11-28.4';` }
]);
