// The headless checks run the game with a bare window object; pinShell must skip itself there.
const apply = require('./_apply.js');
apply('mile-marker-v2.html', [
  { name: 'pinShell skips a bare window',
    from: `  if (typeof window === 'undefined' || typeof document === 'undefined') return;
  const pin = () => {`,
    to: `  if (typeof window === 'undefined' || typeof document === 'undefined' || typeof window.addEventListener !== 'function' || typeof document.addEventListener !== 'function') return;
  const pin = () => {` }
]);
