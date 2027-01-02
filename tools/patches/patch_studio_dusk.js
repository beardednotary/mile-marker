// The studio splash opens on the launch screen (the gauge at dusk, art/launch-dusk.jpg, drawn
// "cover" like the native image), night comes down from the top, and the sign follows. boot()
// waits for that picture before it lifts the native splash, so the hand-over can't flash.
//   node tools/patches/patch_studio_dusk.js
const apply = require('./_apply');

apply('mile-marker-v2.html', [
{
  name: 'css: dusk and nightfall under the sign',
  from: `#studio .ss-stage { position: absolute;`,
  to: `#studio .ss-dusk, #studio .ss-night { position: absolute; inset: 0; }
#studio .ss-dusk { background: #070707 url(art/launch-dusk.jpg) center / cover no-repeat; }
#studio .ss-night { background: #070707; -webkit-mask-image: linear-gradient(180deg, #000 40%, transparent 60%); mask-image: linear-gradient(180deg, #000 40%, transparent 60%);
  -webkit-mask-size: 100% 250%; mask-size: 100% 250%; -webkit-mask-repeat: no-repeat; mask-repeat: no-repeat; -webkit-mask-position: 0 100%; mask-position: 0 100%; }
#studio.ss-go .ss-night { animation: ss-dusk 1.1s cubic-bezier(0.45, 0, 0.55, 1) 0.3s both; }
#studio.ss-still .ss-night { -webkit-mask-image: none; mask-image: none; animation: ss-fade 0.5s ease 0.4s both; }
#studio.ss-still .ss-stage { animation: ss-fade 0.4s ease 0.9s both; }
@keyframes ss-dusk { from { -webkit-mask-position: 0 100%; mask-position: 0 100%; } to { -webkit-mask-position: 0 0; mask-position: 0 0; } }
@keyframes ss-fade { from { opacity: 0; } to { opacity: 1; } }
#studio .ss-stage { position: absolute;`
},
{
  name: 'css: the sign waits for night',
  from: `#studio.ss-go .ss-stage { animation: ss-near 3.6s linear forwards; }
#studio.ss-go .ss-dark { animation: ss-dark 3.6s linear forwards; }
#studio.ss-go .ss-lit { animation: ss-beam 3.6s linear forwards; }`,
  to: `#studio.ss-go .ss-stage { animation: ss-near 3.6s linear 1.1s both; }
#studio.ss-go .ss-dark { animation: ss-dark 3.6s linear 1.1s both; }
#studio.ss-go .ss-lit { animation: ss-beam 3.6s linear 1.1s both; }`
},
{
  name: 'css: header comment',
  from: `   Night: a guide sign on two posts. Headlights sweep onto it from the left, hold, and leave to the
   right; then the ground goes to day (the game's own 0.9 s) and the roads screen comes up under it. */`,
  to: `   It opens on the launch screen (the gauge at dusk). Night comes down from the top; a guide sign on
   two posts is there in the dark; headlights sweep onto it from the left, hold, and leave to the
   right; then the ground goes to day (the game's own 0.9 s) and the roads screen comes up under it. */`
},
{
  name: 'js: comment',
  from: `// The studio's splash, at every launch of the app: a DahVio Studios guide sign at night. boot() calls
// STUDIO.go() once the first screen is drawn (that is when the native splash lifts). A tap skips it.
// With Reduce Motion the sign is lit and still for 2.2 s.`,
  to: `// The studio's splash, at every launch of the app: dusk, then a DahVio Studios guide sign at night.
// It starts on the launch screen's own picture, so boot() waits for STUDIO.loaded before it lifts
// the native splash, then calls STUDIO.go(). A tap skips it. With Reduce Motion it fades from dusk
// to the lit sign, still, for 2.2 s.`
},
{
  name: 'js: off has a loaded promise',
  from: `  const off = { go() {} };`,
  to: `  const off = { go() {}, loaded: Promise.resolve() };`
},
{
  name: 'js: dusk and night layers',
  from: `  const html = '<div id="studio" role="img" aria-label="DahVio Studios"><div class="ss-stage">' +`,
  to: `  const DUSK = 'art/launch-dusk.jpg';
  const loaded = new Promise(done => {
    if (typeof Image !== 'function') { done(); return; }
    const img = new Image();
    img.onload = img.onerror = () => done();
    img.src = DUSK;
    if (img.decode) img.decode().then(done, done);
    setTimeout(done, 1500);             // never hold the launch longer than this for a picture
  });
  const html = '<div id="studio" role="img" aria-label="DahVio Studios"><div class="ss-dusk"></div><div class="ss-night"></div><div class="ss-stage">' +`
},
{
  name: 'js: return loaded, longer timers',
  from: `  return {
    go() {
      if (started || over) return; started = true;
      put();
      const still = motionReduced();
      el.classList.add(still ? 'ss-still' : 'ss-go');
      setTimeout(end, still ? 2200 : 3650);
    }
  };`,
  to: `  return {
    loaded,
    go() {
      if (started || over) return; started = true;
      put();
      const still = motionReduced();
      el.classList.add(still ? 'ss-still' : 'ss-go');
      setTimeout(end, still ? 3300 : 4750);
    }
  };`
},
{
  name: 'boot: wait for the dusk picture before lifting the native splash',
  from: `  if (n && n.ready) { try { n.ready(); } catch (e) {} }
  STUDIO.go();`,
  to: `  await STUDIO.loaded;
  if (n && n.ready) { try { n.ready(); } catch (e) {} }
  STUDIO.go();`
},
{
  name: 'css: the beam clears the sign before and after (its slant showed a sliver of the left edge)',
  from: `#studio .ss-lit { -webkit-mask-image: linear-gradient(98deg, transparent 0%, transparent 19%, #000 30%, #000 70%, transparent 81%, transparent 100%); mask-image: linear-gradient(98deg, transparent 0%, transparent 19%, #000 30%, #000 70%, transparent 81%, transparent 100%);`,
  to: `#studio .ss-lit { -webkit-mask-image: linear-gradient(98deg, transparent 0%, transparent 24%, #000 33%, #000 67%, transparent 76%, transparent 100%); mask-image: linear-gradient(98deg, transparent 0%, transparent 24%, #000 33%, #000 67%, transparent 76%, transparent 100%);`
},
{
  name: 'build stamp',
  from: "const BUILD = '2027-01-01.5';",
  to: "const BUILD = '2027-01-01.6';"
}
]);
