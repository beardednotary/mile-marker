// 2027-01-01 — sw_003 (after dropping the hitchhiker in Needles) said the highway opens back
// up past Needles, and the next scene is the Needles pump. Folded onto one screen since
// 2026-12-27 and glaring under ?setup=short. You stay in town: the radio line is kept.
// Run: node tools/patches/patch_needles_seam.js          (Needles, applied first)
//      node tools/patches/patch_needles_seam.js closure  (the second closure)
const apply = require('./_apply.js');
if (process.argv[2] !== 'closure') apply('mile-marker-v2.html', [
  { name: 'BUILD', from: "const BUILD = '2027-01-01.1';", to: "const BUILD = '2027-01-01.2';" },
  { name: 'sw_003 stays in Needles', from:
`      ? ["The highway opens back up past Needles. Flat and long and exactly the same as before. You turn the radio on. Static mostly. Something country underneath it.", "The road keeps going."]`, to:
`      ? ["You turn the radio on. Static mostly. Something country underneath it."]` }
]);

// Second patch, same session: sw_006b clears the Painted Flats zone, and sw_006b2 (45 miles on)
// opens "It isn't a slowdown. It's a stop." Folded together, that reads as the same jam again.
// sw_006d also leads into sw_006b2 and has not hit the zone yet, so the bridge goes on sw_006b.
if (process.argv[2] === 'closure') apply('mile-marker-v2.html', [
  { name: 'BUILD', from: "const BUILD = '2027-01-01.2';", to: "const BUILD = '2027-01-01.3';" },
  { name: 'sw_006b second closure', from:
`"When you finally clear it your tank is measurably worse and the sun is lower than you wanted it to be."]`, to:
`"When you finally clear it your tank is measurably worse and the sun is lower than you wanted it to be.", "Forty miles on, the brake lights come on again."]` }
]);
