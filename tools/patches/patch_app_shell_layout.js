// Ray on the iPhone (TestFlight 1.0 (4), 2026-11-28): "The UI doesn't 'fit' to the screen. It's a
// little bit wider than the device so it moves about left/right/up/down." And: "the Road sign
// header and resources bar should be sticky, while the prose, radio and options should be
// scrollable if they don't fit on one screen."
//
// The page itself was the scrolling surface (body min-height 100vh, #app growing with its
// content), so iOS let the whole thing be dragged, and the header went up with the text. Now the
// app is a fixed shell the size of the screen and nothing outside it can move:
//   - html/body are exactly the screen and do not scroll
//   - the road sign, odometer, resources bar and receipt never shrink and never scroll
//   - in a scene, #scene is the only scroller, and the choices are inside it with the prose
//   - on the other screens (roads, travellers, paywall, arrival), #main-screen scrolls
// Scrollers scroll vertically only, so nothing can be panned sideways.
const apply = require('./_apply.js');

apply('mile-marker-v2.html', [
  { name: 'body is the screen, and does not scroll',
    from: `body {
  background: var(--ground);
  font-family: 'Overpass', sans-serif;
  color: var(--text);
  min-height: 100vh;
  display: flex;`,
    to: `html { height: 100%; overflow: hidden; }
body {
  background: var(--ground);
  font-family: 'Overpass', sans-serif;
  color: var(--text);
  height: 100%;
  overflow: hidden;
  overscroll-behavior: none;
  display: flex;` },

  { name: '#app is the screen',
    from: `#app { width: 100%; max-width: 420px; min-height: 100vh; display: flex;`,
    to: `#app { width: 100%; max-width: 420px; height: 100%; min-height: 0; overflow: hidden; display: flex;` },

  { name: 'the fixed parts and the two scrollers',
    from: `/* inside the app shell (native-bridge.js sets the class) */`,
    to: `/* The shell: the sign, odometer, resources and receipt stay put; one region scrolls. */
#header, #odometer, #stats-panel, #effects-log { flex-shrink: 0; }
#main-screen { flex: 1; min-height: 0; flex-direction: column; overflow-y: auto; overflow-x: hidden; overscroll-behavior: contain; touch-action: pan-y; }
#game-screen { min-height: 0; }
#scene { min-height: 0; overflow-x: hidden; overscroll-behavior: contain; touch-action: pan-y; }
/* inside the app shell (native-bridge.js sets the class) */` },

  { name: 'the choices scroll with the prose',
    from: `      <div id="tap-hint" onclick="skipAnimation()">tap to skip</div>
    </div>
    <div id="choices-section">
      <div id="choices-label">Your move</div>
      <div id="choices"></div>
    </div>
  </div>`,
    to: `      <div id="tap-hint" onclick="skipAnimation()">tap to skip</div>
      <div id="choices-section">
        <div id="choices-label">Your move</div>
        <div id="choices"></div>
      </div>
    </div>
  </div>` },

  { name: 'build stamp', from: `const BUILD = '2026-11-28.2';`, to: `const BUILD = '2026-11-28.3';` }
]);
