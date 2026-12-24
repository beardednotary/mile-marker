// ?look=worn tuning after the first gallery: white signs had gone grey, the LED clock too dim,
// the church board's letters not crooked enough to notice.
const apply = require('./_apply.js');
apply('mile-marker-v2.html', [
  { name: 'white signs stay white',
    from: `html.look-worn .rs-wrap .rs-white { background-image: radial-gradient(120% 90% at 85% 10%, rgba(255,255,255,0.10), transparent 60%), linear-gradient(180deg, rgba(255,255,255,0.06) 0%, rgba(0,0,0,0) 30%, rgba(0,0,0,0) 70%, rgba(40,28,12,0.22) 100%),`,
    to: `html.look-worn .rs-wrap .rs-white { background-image: linear-gradient(180deg, rgba(0,0,0,0) 65%, rgba(60,45,20,0.10) 100%),` },
  { name: 'white sign grain lighter',
    from: `<feColorMatrix values='0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0.22 0'/></filter><rect width='100%' height='100%' filter='url(%23n)'/></svg>"), radial-gradient(80% 60% at 15% 95%, rgba(120,90,40,0.12), transparent 70%); }`,
    to: `<feColorMatrix values='0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0.10 0'/></filter><rect width='100%' height='100%' filter='url(%23n)'/></svg>"), radial-gradient(70% 50% at 12% 96%, rgba(120,90,40,0.10), transparent 70%); }` },
  { name: 'LED dots softer',
    from: `background: repeating-linear-gradient(0deg, rgba(0,0,0,0.38) 0 1px, transparent 1px 3px), repeating-linear-gradient(90deg, rgba(0,0,0,0.3) 0 1px, transparent 1px 3px); }`,
    to: `background: repeating-linear-gradient(0deg, rgba(0,0,0,0.22) 0 1px, transparent 1px 3px), repeating-linear-gradient(90deg, rgba(0,0,0,0.16) 0 1px, transparent 1px 3px); }` },
  { name: 'church letters more crooked',
    from: `((rnd() - 0.5) * 2.4).toFixed(1) + 'px) rotate(' + ((rnd() - 0.5) * 4).toFixed(1) + 'deg)`,
    to: `((rnd() - 0.5) * 3.2).toFixed(1) + 'px) rotate(' + ((rnd() - 0.5) * 7).toFixed(1) + 'deg)` }
]);
