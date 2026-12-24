// Ray, 2026-12-23, on the 1.0.1 build: "The whole top is covered by the dynamic island and status
// bar." The shell started at the very top of the screen: the web view reported a top safe-area
// inset of 0 to env(safe-area-inset-top). Earlier builds had it right; build 8 changed nothing in
// the layout, so the cause is outside the game (a newer Xcode on Codemagic, or iOS itself).
// The fix does not depend on the web view: app/native-bridge.js reads the real insets from iOS
// (capacitor-plugin-safe-area) into --mm-safe-top/right/bottom/left, and the shell uses the larger
// of that and env(). In a browser neither is set, so nothing changes there.
const apply = require('./_apply.js');
const pick = side => `max(env(safe-area-inset-${side}, 0px), var(--mm-safe-${side}, 0px))`;
apply('mile-marker-v2.html', [
  { name: 'shell padding takes the native inset too',
    from: `padding: calc(10px + env(safe-area-inset-top, 0px)) calc(10px + env(safe-area-inset-right, 0px)) env(safe-area-inset-bottom, 0px) calc(10px + env(safe-area-inset-left, 0px));`,
    to: `padding: calc(10px + ${pick('top')}) calc(10px + ${pick('right')}) ${pick('bottom')} calc(10px + ${pick('left')});` },
  { name: 'the strip behind the status bar too',
    from: `html.app body::before { content: ''; position: fixed; top: 0; left: 0; right: 0; height: env(safe-area-inset-top, 0px);`,
    to: `html.app body::before { content: ''; position: fixed; top: 0; left: 0; right: 0; height: ${pick('top')};` },
  { name: 'build stamp', from: `const BUILD = '2026-12-14.1';`, to: `const BUILD = '2026-12-23.1';` }
]);
