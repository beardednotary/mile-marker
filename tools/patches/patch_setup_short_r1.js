// 2027-01-01 — ?setup=short trial on Route 1, Barstow to Kingman (the web demo stretch).
// From an r/interactivefiction comment: the text should be the reward for choosing, not a
// toll paid before it. Scenes in the trial get a `brief` (what is in front of you, about a
// choice row long) and `after` text (on the node, the choice, or a roll's arm) that shows
// on the next screen with the result. The original text is untouched: without the flag
// every scene reads exactly as before, and nothing here changes a stat, flag or route.
// Run once from the repo root: node tools/patches/patch_setup_short_r1.js
const apply = require('./_apply.js');

apply('mile-marker-v2.html', [
  // ── engine ──────────────────────────────────────────────────────────────
  { name: 'BUILD', from: "const BUILD = '2026-12-27.3';", to: "const BUILD = '2027-01-01.1';" },
  { name: 'SETUP_SHORT + helpers', from:
`function loadNode(nodeId, lead) {`, to:
`// ?setup=short (trial, 2027-01-01): a scene with a \`brief\` shows that instead of its full
// setup, and the text it moved shows after you choose: the choice's (or roll arm's) \`after\`,
// then its outcome, then the scene's own \`after\`. Without the flag nothing changes.
const SETUP_SHORT = (typeof globalThis !== 'undefined' && globalThis.__SETUP_SHORT === true) ||
  (typeof location !== 'undefined' && !!location && /[?&]setup=short\\b/.test(location.search || ''));

function setupText(node) {
  if (SETUP_SHORT && node.brief) return typeof node.brief === 'function' ? node.brief(state) : node.brief;
  return node.textFn ? node.textFn(state) : (node.text || []);
}

function movedAfter(node, choice, result, told) {
  if (!SETUP_SHORT || !node) return told;
  const read = (v) => (typeof v === 'function' ? v(state) : v) || [];
  const out = read((choice.check && result.after) || choice.after).concat(told || [], read(node.after))
    .map(p => p === '%%STASHED_ITEM%%' ? STASHED_ITEMS[Math.floor(Math.random() * STASHED_ITEMS.length)] : p);
  return out.length ? out : told;
}

function loadNode(nodeId, lead) {` },
  { name: 'loadNode reads setupText', from:
`  let text = node.textFn ? node.textFn(state) : (node.text || []);
  const _car = lastCarLine(node);`, to:
`  let text = setupText(node);
  const _car = lastCarLine(node);` },
  { name: 'handleChoice carries moved text', from:
`  const told = prose ? (typeof prose === 'function' ? prose(state) : prose) : null;`, to:
`  const told = movedAfter(currentNode, choice, result, prose ? (typeof prose === 'function' ? prose(state) : prose) : null);` },

  // ── shared text ─────────────────────────────────────────────────────────
  { name: 'SW_FLAT / SW_RIDE / SW_ONRAMP', from:
`// Cord / El Camino continuity rules:`, to:
`// ?setup=short: sw_002's road and ride, moved to after the choice. Same words as sw_002/sw_002a.
const SW_FLAT = [
  "Forty miles out of Barstow the road goes flat and the world goes quiet.",
  "No exits. No overpasses. Nothing but creosote and powerlines and the kind of heat that makes distant asphalt look like water."
];
const SW_RIDE = [
  "They reach for the passenger door, then stop.",
  "'One second.'",
  "%%STASHED_ITEM%%",
  "Then they get in without another word.",
  "You pull back onto the highway. The AC is fighting a losing battle. Neither of you speaks for a while and somehow that feels correct.",
  "The miles go. You learn three things about them: they don't fidget, they don't ask questions, and they watch the side mirrors more than the road ahead."
];
// sw_001's on-ramp, after breakfast or coffee. Reads the run's burn like the setup does.
const SW_ONRAMP = () => {
  const b = burnMod();
  return ["The sign over the eastbound on-ramp says NEEDLES."].concat(
    b >= 1.07 ? ["Out there it will be worse. It is always worse out there."]
    : b <= 0.93 ? ["The vinyl isn't sticking to your arms yet. You'll take it. It won't last."] : []);
};

// Cord / El Camino continuity rules:` },

  // ── sw_001 Barstow ──────────────────────────────────────────────────────
  { name: 'sw_001', from:
`    choices: [
      { text: "Order the breakfast plate", sub: "Costs a few dollars. You start the day fed.", type: "safe", next: "sw_002", deltas: { wallet: -9, gut: +1 } },
      { text: "Just the coffee and go", sub: "Safe — saves the money. You'll be hungry by Needles.", type: "neutral", next: "sw_002", deltas: { wallet: -3, gut: -1 } },`, to:
`    // ?setup=short: what's in front of you. The menu and the waitress come after you order.
    brief: (s) => {
      const b = burnMod();
      return [
        "The coffee is bad but it's cheap and the AC works.",
        "The card in your wallet stopped being a card somewhere around Bakersfield. What's in the wallet is what there is.",
        b >= 1.07 ? "The bank across the street has a clock that does the temperature too. It already says 104, and it is not yet nine."
          : b <= 0.93 ? "There's cloud over the pass this morning."
          : "Heat already coming off the asphalt and it's not even nine."
      ];
    },
    choices: [
      { text: "Order the breakfast plate", sub: "Costs a few dollars. You start the day fed.", type: "safe", next: "sw_002", deltas: { wallet: -9, gut: +1 },
        after: () => ["Eggs, toast, hash browns, choice of meat. Your wallet had other opinions. Your stomach won.", "Your waitress refills your cup twice without asking. That's either hospitality or pity. Hard to tell out here."].concat(SW_ONRAMP()) },
      { text: "Just the coffee and go", sub: "Safe — saves the money. You'll be hungry by Needles.", type: "neutral", next: "sw_002", deltas: { wallet: -3, gut: -1 },
        after: () => ["Your waitress refills your cup twice without asking. That's either hospitality or pity. Hard to tell out here."].concat(SW_ONRAMP()) },` },

  // ── sw_002 the shoulder ─────────────────────────────────────────────────
  { name: 'sw_002', from:
`    choices: [
      { text: "Pull over", sub: "Gut check — something feels off but they look harmless enough", type: "neutral", next: "sw_002a", deltas: { gut: +1 }, road: +2 },
      { text: "Keep driving", sub: "Safe — none of your business what they're doing out here", type: "safe", next: "sw_003_drove", deltas: { nerve: +1 }, road: -1 },
      { text: "Slow down, get a look, decide", sub: "Costs Nerve — what you see doesn't make it easier", type: "risky", next: "sw_002b", deltas: { nerve: -1 } }`, to:
`    brief: [
      "Someone is standing on the shoulder. Hand out, no sign.",
      "You have maybe four seconds before you're past them."
    ],
    choices: [
      { text: "Pull over", sub: "Gut check — something feels off but they look harmless enough", type: "neutral", next: "sw_002a", deltas: { gut: +1 }, road: +2, after: SW_RIDE },
      { text: "Keep driving", sub: "Safe — none of your business what they're doing out here", type: "safe", next: "sw_003_drove", deltas: { nerve: +1 }, road: -1, after: SW_FLAT },
      { text: "Slow down, get a look, decide", sub: "Costs Nerve — what you see doesn't make it easier", type: "risky", next: "sw_002b", deltas: { nerve: -1 },
        after: ["You ease off the gas.", "They turn toward you as you slow. You get a better look than you wanted.", "Empty-handed. No hat. Just a person in the middle of the Mojave acting like this is a reasonable place to be.", "There is nothing wrong with their face. That's what stays with you. You were braced for something — desperation, vacancy, anger. Instead just a face. Waiting. Patient in a way that has nothing to do with hope."] }` },

  // ── sw_002a the ride ends ───────────────────────────────────────────────
  { name: 'sw_002a', from:
`    choices: [
      { text: "Sit with that for a minute",`, to:
`    brief: [
      "Needles comes up faster than you expected. They say 'here' and you pull off without thinking.",
      "They lean back through the open window.",
      "'He'll catch up.'",
      "They're gone before you can ask who they meant."
    ],
    choices: [
      { text: "Sit with that for a minute",` },

  // ── sw_002b the look ────────────────────────────────────────────────────
  { name: 'sw_002b', from:
`    choices: [
      { text: "Stop the car", sub: "You've come this far", type: "neutral", next: "sw_002a", road: +2 },
      { text: "Accelerate", sub: "Safe — you've seen enough", type: "safe", next: "sw_003_drove", road: -1 }`, to:
`    brief: [
      "Four seconds becomes eight. Becomes twelve.",
      "The highway behind you is empty in both directions."
    ],
    choices: [
      { text: "Stop the car", sub: "You've come this far", type: "neutral", next: "sw_002a", road: +2, after: SW_RIDE },
      { text: "Accelerate", sub: "Safe — you've seen enough", type: "safe", next: "sw_003_drove", road: -1, after: SW_FLAT }` },

  // ── sw_003_needles ──────────────────────────────────────────────────────
  { name: 'sw_003_needles', from:
`    choices: [
      { text: "Top off while you're stopped", sub: (s) => pumpSub(s, { rate: 0.26 }, "Cheaper than the interstate. You'd know that if you lived here."), type: "safe", requires: pumpOpen, lockText: pumpClosed, pump: { rate: 0.26 }, next: "sw_004" },`, to:
`    brief: [
      "Needles is two blocks and a courthouse, and a pump with its prices painted on plywood.",
      "The passenger seat still has their shape in it."
    ],
    after: ["The window is down on that side. You don't remember putting it down."],
    choices: [
      { text: "Top off while you're stopped", sub: (s) => pumpSub(s, { rate: 0.26 }, "Cheaper than the interstate. You'd know that if you lived here."), type: "safe", requires: pumpOpen, lockText: pumpClosed, pump: { rate: 0.26 }, next: "sw_004",
        after: ["It's the first shade you've been under since Barstow."] },` },

  // ── sw_003_alone ────────────────────────────────────────────────────────
  { name: 'sw_003_alone', from:
`    choices: [
      { text: "Make time while the road is empty", sub: "Costs Fuel — nobody out here to care how fast you go.", type: "risky", next: "sw_004", deltas: { tank: -12, nerve: +1 } },`, to:
`    brief: [
      "No town comes. How far to the next pump. How much is left. Whether those two numbers like each other.",
      "They don't, particularly."
    ],
    after: ["The mirror has been empty for an hour. You keep checking it anyway."],
    choices: [
      { text: "Make time while the road is empty", sub: "Costs Fuel — nobody out here to care how fast you go.", type: "risky", next: "sw_004", deltas: { tank: -12, nerve: +1 },
        after: ["The exits out here are numbered for roads that don't have names. The roads don't have anything on them either."] },` },

  // ── sw_004 Rattlesnake Flats ────────────────────────────────────────────
  { name: 'sw_004', from:
`    choices: [
      { text: "Pay and go", sub: (s) => pumpSub(s, { rate: 0.32 }, "Middle of nowhere, and he prices it that way."), type: "neutral", requires: pumpOpen, lockText: pumpClosed, pump: { rate: 0.32 }, next: "sw_004a" },`, to:
`    brief: (s) => {
      const b = [
        "The sign comes up fast.",
        SW_SIGN.paint(['RATTLESNAKE FLATS', 'GAS &middot; COLD DRINKS', 'LAST STOP 47 MI']),
        "'Card machine's down,' the attendant says through the sliding window. 'Cash only today.'",
        "At the far pump an El Camino idles like it's been there a while. The driver hasn't moved."
      ];
      if (s.flags.elcamino_context_unlocked) b.push("He'll catch up, they said. Maybe this is what that meant.");
      return b;
    },
    choices: [
      { text: "Pay and go", sub: (s) => pumpSub(s, { rate: 0.32 }, "Middle of nowhere, and he prices it that way."), type: "neutral", requires: pumpOpen, lockText: pumpClosed, pump: { rate: 0.32 }, next: "sw_004a",
        after: ["Two pumps. A cinderblock building painted the color of old bone. A hand-painted thermometer on the wall reads 107. Somebody has drawn a face on the sun at the top.", "You start pumping. The numbers climb slow. You watch them the way you watch things you can't control."] },` },

  // ── sw_005 the pull-off ─────────────────────────────────────────────────
  { name: 'sw_005', from:
`    choices: [
      { text: "\\"What's in it for you?\\""`, to:
`    brief: (s) => {
      const b = ["A pull-off with no name. The same El Camino is already there, the driver leaning against the front quarter panel with his arms crossed."];
      if (s.flags.elcamino_context_unlocked) b.push("He'll catch up. You decide not to do the math.");
      if (s.flags.elcamino_witnessed_bluff) b.push("'Nice thing you did back there. With the card.'");
      b.push("'Road's long from here. I know a way that saves you nearly an hour and a bad decision.'", "'Up to you.'");
      return b;
    },
    choices: [
      { text: "\\"What's in it for you?\\""` },

  // ── sw_005e the tailgate ────────────────────────────────────────────────
  { name: 'sw_005e', from:
`    choices: [
      { text: "Keep driving", sub: "You were told. You don't need to know why.",`, to:
`    brief: [
      "Don't stop at the fruit stand.",
      "At an unmarked pull-off, a pickup is parked with its tailgate down. Somebody is sitting on it.",
      "You're close enough now that not deciding is also a decision."
    ],
    after: ["There's no fruit out here. There's creosote and rail line and the long pale nothing between them. Nothing grows here that anybody would sell."],
    choices: [
      { text: "Keep driving", sub: "You were told. You don't need to know why.",` },

  // ── sw_005f the dust ────────────────────────────────────────────────────
  { name: 'sw_005f', from:
`    choices: [
      { text: "Stop and wash your hands",`, to:
`    brief: [
      "Twenty miles on, there's a fine red dust worked into the creases of both palms. It's on the steering wheel now, in two faint prints.",
      "A rest area comes up on the right. Restrooms. Water. A sink."
    ],
    after: ["You don't remember the weight of what you carried. You remember that it was heavier at one end."],
    choices: [
      { text: "Stop and wash your hands",` },

  // ── sw_006 the handwritten detour ───────────────────────────────────────
  { name: 'sw_006', from:
`    choices: [
      { text: "Take the detour", sub: "Costs time and miles — but something about the sign feels deliberate",`, to:
`    brief: [
      "The sign is handwritten. That's the first thing wrong with it.",
      SW_SIGN.detour('DETOUR', ['ROAD WORK AHEAD', 'TAKE EXIT 131']),
      "The highway ahead looks fine. No cones. No trucks. Nothing.",
      "The exit is coming up."
    ],
    choices: [
      { text: "Take the detour", sub: "Costs time and miles — but something about the sign feels deliberate",` },

  // ── sw_006a2 the mailboxes ──────────────────────────────────────────────
  { name: 'sw_006a2', from:
`    choices: [
      { text: "Stay on the county road", sub: "Safe — it's going the right direction. Probably.", type: "safe", next: "sw_007", deltas: {} },`, to:
`    brief: [
      "The detour is a real road. Two lanes, no shoulder, no line down the middle.",
      "Eleven mailboxes on one long post, all leaning the same direction. There are no houses."
    ],
    choices: [
      { text: "Stay on the county road", sub: "Safe — it's going the right direction. Probably.", type: "safe", next: "sw_007", deltas: {},
        after: ["You pass them. A few miles later you think about them again."] },` },

  // ── sw_006b2 the lane closure ───────────────────────────────────────────
  { name: 'sw_006b2', from:
`    choices: [
      { text: "Wait it out", sub: "Costs Fuel — idling burns it whether you're moving or not.", type: "safe", next: "sw_007", deltas: { tank: -10 } },`, to:
`    brief: [
      "It isn't a slowdown. It's a stop.",
      "The trucker beside you has his elbow out the window and the patience of a man paid by the hour."
    ],
    choices: [
      { text: "Wait it out", sub: "Costs Fuel — idling burns it whether you're moving or not.", type: "safe", next: "sw_007", deltas: { tank: -10 },
        after: ["You move four car lengths and then you don't move for six minutes. The AC is the only thing working and it's working against you."] },` },

  // ── sw_007 toward Kingman ───────────────────────────────────────────────
  { name: 'sw_007', from:
`    choices: [
      { text: "Push straight through to Kingman",`, to:
`    brief: (s) => [
      s.flags.detour_lost ? "The section road cost you most of an hour and the light shows it." : "Late afternoon light now. Sandstone going amber.",
      "Kingman is ahead. Gas, and a motel strip on the main drag.",
      "Your tank is where it is. Your wallet is where it is."
    ],
    after: (s) => s.flags.detour_lost
      ? ["The shadows reach across both lanes. The light isn't getting better any more. It's just going."]
      : ["The light keeps getting better. The desert doesn't care what you're worried about."],
    choices: [
      { text: "Push straight through to Kingman",` },

  // ── sw_007_kingman ──────────────────────────────────────────────────────
  { name: 'sw_007_kingman', from:
`    choices: [
      { text: "Take a room at the Desert Wind", sub: "$30 for a bed, AC and a lock on the door. Doesn't put anything in the tank.", type: "safe", requires: {"walletMin":30}, next: "sw_008", deltas: { wallet: -30, nerve: +1 }, flags: {"stayed_roys":true,"stayed_desert_wind":true} },`, to:
`    brief: [
      "Kingman comes up in pieces. Motel vacancy signs humming against the dark.",
      "The clerk at the Desert Wind tells you the price without looking away from the little TV behind the counter."
    ],
    choices: [
      { text: "Take a room at the Desert Wind", sub: "$30 for a bed, AC and a lock on the door. Doesn't put anything in the tank.", type: "safe", requires: {"walletMin":30}, next: "sw_008", deltas: { wallet: -30, nerve: +1 }, flags: {"stayed_roys":true,"stayed_desert_wind":true},
        after: ["You take it because the sign says cheap, and cheap is a relative word when you are tired enough."] },` },

  // ── sw_007a Roy's ───────────────────────────────────────────────────────
  { name: 'sw_007a', from:
`    choices: [
      { text: "Take a room at Roy's", sub: "$24 — a key and four walls. The pump will still be there in the morning, and it will still be expensive.", type: "safe", requires: {"walletMin":24}, next: "sw_008", deltas: { wallet: -24, nerve: +1 }, flags: {"stayed_roys":true} },`, to:
`    brief: [
      "Roy's, a few miles short of Kingman. Gas, taxidermy, and rooms out back, cash a night. The sign makes this seem normal.",
      "The sun is almost gone."
    ],
    choices: [
      { text: "Take a room at Roy's", sub: "$24 — a key and four walls. The pump will still be there in the morning, and it will still be expensive.", type: "safe", requires: {"walletMin":24}, next: "sw_008", deltas: { wallet: -24, nerve: +1 }, flags: {"stayed_roys":true},
        after: ["The man behind the counter doesn't look up. Kingman can wait until morning."] },` }
]);
