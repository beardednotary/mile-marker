// Ray on TestFlight 1.0 (6), 2026-11-29, Route 2's first scene: "the screen can be moved
// l,r,u,d and the top banners only lock after you nudge it up a bit. That leaves the bottom of
// the first screen (with 4 options) slightly cut off."
//
// Since the fixed shell (patch_app_shell_layout.js) the page itself never needs to scroll: only
// #scene and #main-screen do. capacitor.config.json now turns the iOS web view's own scrolling
// off again (it was turned off in build 2, when the page WAS the scroller, and had to come back).
// Two more things here so nothing outside the two scrollers can be left shifted:
//   - in the app, if the page or #app is ever scrolled (by WebKit, a focus, anything), put it back
//   - the "stay in this scene" scroll moves #scene only; scrollIntoView also scrolls every
//     ancestor, including ones with overflow: hidden, which can shift the whole shell
const apply = require('./_apply.js');
apply('mile-marker-v2.html', [
  { name: 'pin the shell in the app',
    from: `function nativeBridge() { return (typeof window !== 'undefined' && window.MMNative) || null; }`,
    to: `function nativeBridge() { return (typeof window !== 'undefined' && window.MMNative) || null; }
// In the app only #scene and #main-screen scroll. If anything moves the page or the shell, put it back.
(function pinShell() {
  if (typeof window === 'undefined' || typeof document === 'undefined') return;
  const pin = () => {
    if (!document.documentElement.classList.contains('app')) return;
    if (window.scrollX || window.scrollY) window.scrollTo(0, 0);
    for (const id of ['app', 'game-screen']) {
      const el = document.getElementById(id);
      if (el && (el.scrollTop || el.scrollLeft)) { el.scrollTop = 0; el.scrollLeft = 0; }
    }
  };
  window.addEventListener('scroll', pin, { passive: true });
  window.addEventListener('resize', pin);
  document.addEventListener('scroll', e => { const t = e.target; if (t && (t.id === 'app' || t.id === 'game-screen')) pin(); }, { capture: true, passive: true });
})();` },
  { name: 'stay-here scroll moves the scene only',
    from: `  const toRule = () => { try { if (hr) hr.scrollIntoView({ block: 'start', behavior: motionReduced() ? 'auto' : 'smooth' }); } catch (e) {} };`,
    to: `  const toRule = () => { try {
    const sc = document.getElementById('scene');
    if (hr && sc) sc.scrollTo({ top: Math.max(0, sc.scrollTop + hr.getBoundingClientRect().top - sc.getBoundingClientRect().top - 12), behavior: motionReduced() ? 'auto' : 'smooth' });
  } catch (e) {} };` },
  { name: 'build stamp', from: `const BUILD = '2026-11-29.2';`, to: `const BUILD = '2026-11-29.3';` }
]);
