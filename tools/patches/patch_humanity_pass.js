// Ray, 2026-11-28: "I'd like to move away from the cream background. Feedback I've gotten says it
// looks Claude-designed. Maybe switch the main background to #F2F2F2." And: the copy on the
// home screen and around the game "reads robotic". He named "Opens after you have arrived on
// two other roads." and "Four roads. One tank. What you can carry."
//
// This pass changes the words the game uses about itself: the roads screen, the traveller
// screen, the paywall, the arrival screen, the record line, lock reasons, pump prices, and
// Route 1's older choice hints, which read like summary cards ("Nerve down. Questions up.").
// Scene prose is not touched. Routes 2-4 hints were already in the game's voice.
const apply = require('./_apply.js');
const fs = require('fs'), path = require('path');

// ── colour ────────────────────────────────────────────────────────────────────
const colour = [
  { name: 'ground: plain light grey instead of cream',
    from: `  --ground: #e8e4da; --text: #111;`,
    to: `  --ground: #f2f2f2; --text: #111;` },
  // White signs and cards were #f2f2f2, the same as the new ground. Real regulatory signs are white.
  { name: 'white signs are white',
    from: `--white: #f2f2f2; --brown: #603913;`,
    to: `--white: #ffffff; --brown: #603913;` },
  // The snow ground was a cool white close to the new grey; make it whiter so Route 4 still reads as snow.
  { name: 'snow stays whiter than the ground',
    from: `body[data-ground="snow"] { --ground: #eef1f4;`,
    to: `body[data-ground="snow"] { --ground: #fafbfd;` },
];

// ── the roads screen ───────────────────────────────────────────────────────────
const roads = [
  { name: 'tagline',
    from: `<div class="rt-tag">Four roads. One tank. What you can carry.</div>`,
    to: `<div class="rt-tag">Pick a road and see how far you get.</div>` },
  { name: 'Route 4 lock',
    from: `why: more === 1 ? 'Opens after one more arrival on another road.' : 'Opens after you have arrived on two other roads.' };`,
    to: `why: more === 1 ? 'Finish one more road to open this one.' : 'Finish two other roads to open this one.' };` },
  { name: 'tally',
    from: `  if (!rec.runs) return 'Not driven yet.';
  if (!rec.wins) return rec.runs === 1 ? 'One run. No arrival yet.' : rec.runs + ' runs. No arrival yet.';
  const e = Object.keys(rec.endings).length, k = Object.keys(rec.kept).length;
  return (rec.wins === 1 ? 'One arrival' : rec.wins + ' arrivals') + ' · ' + e + ' of ' + r.endings + ' endings seen · ' + k + ' of ' + r.keepsakes + ' things brought back';`,
    to: `  if (!rec.runs) return "You haven't driven this one yet.";
  if (!rec.wins) return rec.runs === 1 ? "You've tried it once. You haven't made it yet." : "You've tried it " + rec.runs + " times. You haven't made it yet.";
  const e = Object.keys(rec.endings).length, k = Object.keys(rec.kept).length;
  return (rec.wins === 1 ? 'Made it once' : 'Made it ' + rec.wins + ' times') + ' · ' + e + ' of ' + r.endings + ' endings · ' + k + ' of ' + r.keepsakes + ' keepsakes';` },
  { name: 'beta footer',
    from: `'<span>Beta build — nothing to pay</span>'`,
    to: `'<span>Beta: everything is free while we test</span>'` },
  { name: 'after buying',
    from: `renderRoads(ok ? 'Every road is open.' : 'Nothing was charged.');`,
    to: `renderRoads(ok ? 'All four roads are open.' : "You weren't charged.");` },
  { name: 'restore notes',
    from: `renderRoads(n < 0 ? 'Could not reach the store. Try again in a minute.' : n === 0 ? 'Nothing to restore on this account.' : 'Restored.');`,
    to: `renderRoads(n < 0 ? "Couldn't reach the store. Try again in a minute." : n === 0 ? 'No purchases found for this account.' : 'Your purchase is restored.');` },
  { name: 'continue',
    from: `slot.innerHTML = \`<button class="start-btn" onclick="resumeGame()">Continue — \${road}, mile \${mile + (s.extra || 0)}<span class="start-btn-sub">\${s.playerName && s.playerName !== arch.name ? s.playerName + " · " : ""}\${arch.name}</span></button>\`;`,
    to: `slot.innerHTML = \`<button class="start-btn" onclick="resumeGame()">Pick up where you left off<span class="start-btn-sub">\${road}, mile \${mile + (s.extra || 0)} · \${s.playerName && s.playerName !== arch.name ? s.playerName + " (" + arch.name + ")" : arch.name}</span></button>\`;` },
];

// ── who's driving ──────────────────────────────────────────────────────────────
const travellers = [
  { name: 'title', from: `<div class="cs-title">Who are you?</div>`, to: `<div class="cs-title">Who's driving?</div>` },
  { name: 'subtitle',
    from: `<div class="cs-sub">Your archetype shapes how the road reads you.</div>`,
    to: `<div class="cs-sub">Each one starts with a different tank and wallet, and some stops only open up for one of them.</div>` },
  { name: 'drifter tag', from: `<span class="cs-archetype">Instinct • Improvisation</span>`, to: `<span class="cs-archetype">Wings it</span>` },
  { name: 'drifter',
    from: `<span class="cs-flavor">No plan, no problem. Reads people fast and talks his way out of most things.</span>`,
    to: `<span class="cs-flavor">No plan and not much money. Good at reading people and talking a way out of things.</span>` },
  { name: 'planner tag', from: `<span class="cs-archetype">Preparation • Resources</span>`, to: `<span class="cs-archetype">Plans ahead</span>` },
  { name: 'planner',
    from: `<span class="cs-flavor">AAA card, a gas card with something left on it, full tank, printed directions. Boring until things go sideways.</span>`,
    to: `<span class="cs-flavor">Full tank, a gas card with something left on it, and the directions printed out. Not much good when things go sideways.</span>` },
  { name: 'broke tag', from: `<span class="cs-archetype">Desperation • Charm</span>`, to: `<span class="cs-archetype">The hard way</span>` },
  { name: 'broke',
    from: `<span class="cs-flavor">Almost empty tank, almost empty wallet. Somehow always finds a way. Hard mode.</span>`,
    to: `<span class="cs-flavor">A few dollars and not much gas. People tend to help, which is lucky, because they'll need to.</span>` },
  { name: 'name label',
    from: `What do they call you?`,
    to: `Your name (you can skip this)` },
  { name: 'name placeholder',
    from: `placeholder="A name or a nickname…"`,
    to: `placeholder="Anything you like"` },
  { name: 'Route 4 card end',
    from: `blurb: 'Fargo → Nowhere — no distance posted',`,
    to: `blurb: 'Fargo, west on US 2 — no distance posted',` },
  { name: 'Route 4 to',
    from: `    from: 'Fargo, ND',
    to: 'Nowhere',`,
    to: `    from: 'Fargo, ND',
    to: 'west on US 2',` },
];

// ── the record line under "Who's driving?" ─────────────────────────────────────
const record = [
  { name: 'record: no arrival',
    from: `      : r.runs === 1 ? 'One run. It did not end in ' + dest + '.'
                     : r.runs + ' runs. None of them ended in ' + dest + ' yet.');`,
    to: `      : r.runs === 1 ? "You've tried this road once and haven't made it to " + dest + ' yet.'
                     : "You've tried this road " + r.runs + " times and haven't made it to " + dest + ' yet.');` },
  { name: 'record: arrivals',
    from: `    parts.push(n(r.runs, 'One run', 'runs') + ', ' + n(r.wins, 'one arrival', 'arrivals') + '.');`,
    to: `    parts.push("You've tried this road " + (r.runs === 1 ? 'once' : r.runs + ' times') + ' and made it ' + (r.wins === 1 ? 'once' : r.wins + ' times') + '.');` },
  { name: 'record: endings',
    from: `      ? (endings === 1 ? 'You have seen the only way it ends.' : 'You have seen all ' + endings + ' of the ways it ends.')
      : 'You have seen ' + e + ' of the ' + endings + ' ways it ends.');`,
    to: `      ? (endings === 1 ? "You've seen how it ends." : "You've seen all " + endings + ' endings.')
      : "You've seen " + e + ' of its ' + endings + ' endings.');` },
  { name: 'record: keepsakes',
    from: `      ? (keepsakes === 1 ? 'You have brought back the one thing there is to bring back.' : 'You have brought back all ' + keepsakes + ' of the things there are to bring back.')
      : 'You have brought back ' + k + ' of the ' + keepsakes + ' things there are to bring back.');`,
    to: `      ? (keepsakes === 1 ? "You've found its keepsake." : "You've found all " + keepsakes + ' keepsakes.')
      : "You've found " + k + ' of its ' + keepsakes + ' keepsakes.');` },
  { name: 'record: Route 4 none',
    from: `recordNone: (runs) => runs === 1 ? 'One run. It did not reach the divide.' : runs + ' runs. None of them reached the divide yet.',`,
    to: `recordNone: (runs) => runs === 1 ? "You've tried this road once and haven't reached the Divide yet." : "You've tried this road " + runs + " times and haven't reached the Divide yet.",` },
];

// ── in the game ────────────────────────────────────────────────────────────────
const game = [
  { name: 'lock reasons',
    from: `  if (!req || typeof req === 'function') return 'CLOSED';
  if (req.walletMin !== undefined && (state.stats.wallet || 0) < req.walletMin) return \`CLOSED — need $\${req.walletMin}; you have $\${state.stats.wallet || 0}\`;
  if (req.tankMin   !== undefined && (state.stats.tank   || 0) < req.tankMin)   return \`CLOSED — need \${req.tankMin}% fuel\`;
  if (req.nerveMin  !== undefined && (state.stats.nerve  || 0) < req.nerveMin)  return \`CLOSED — nerve too low\`;
  if (req.gutMin    !== undefined && (state.stats.gut    || 0) < req.gutMin)    return \`CLOSED — gut too low\`;
  return 'CLOSED — requirement not met';`,
    to: `  if (!req || typeof req === 'function') return 'CLOSED';
  if (req.walletMin !== undefined && (state.stats.wallet || 0) < req.walletMin) return \`CLOSED — costs $\${req.walletMin}, and you have $\${state.stats.wallet || 0}\`;
  if (req.tankMin   !== undefined && (state.stats.tank   || 0) < req.tankMin)   return \`CLOSED — you'd need \${req.tankMin}% in the tank\`;
  if (req.nerveMin  !== undefined && (state.stats.nerve  || 0) < req.nerveMin)  return \`CLOSED — you don't have the Nerve for it right now\`;
  if (req.gutMin    !== undefined && (state.stats.gut    || 0) < req.gutMin)    return \`CLOSED — your Gut says no\`;
  return "CLOSED — not an option right now";` },
  { name: 'pump prices',
    from: `  const rate = Math.round(r * 100) + 'c a point';
  if (points <= 0) return 'The tank is full. ' + tail;
  if (have >= cost)  return \`$\${cost} to fill from here, at \${rate}. \` + tail;
  return \`$\${cost} to fill, at \${rate}. You have $\${have} — the pump stops at about \${Math.round(points * have / cost)}%. \` + tail;`,
    to: `  const rate = Math.round(r * 100) + '¢ a point';
  if (points <= 0) return "Tank's already full. " + tail;
  if (have >= cost)  return \`$\${cost} to fill up (\${rate}). \` + tail;
  return \`$\${cost} to fill up (\${rate}). You have $\${have}, so it'll stop around \${Math.round(points * have / cost)}%. \` + tail;` },
  { name: 'outcome continue',
    from: `<span class="choice-text">Continue</span><span class="choice-sub">Back on the road</span>`,
    to: `<span class="choice-text">Continue</span>` },
  { name: 'paywall',
    from: `      <div class="paywall-title">The road ahead is long.</div>
      <div class="paywall-divider"></div>
      <div class="paywall-body">You've made \${state.choices} choices.<br>The hard part is still out there.</div>
      <div class="paywall-details">One purchase opens every road: the rest of this one, the Delta, the coast and the Hi-Line.<br>One time, no subscription.</div>
      <button class="paywall-btn" id="pw-one" onclick="buyAtPaywall('all', '\${nextNode}')">
        Unlock every road — \${SHOP.price()}
        <span class="paywall-btn-sub">\${SHOP.beta() ? 'Beta — nothing to pay yet. Keep driving.' : 'All four roads, start to finish.'}</span>`,
    to: `      <div class="paywall-title">That's the free part.</div>
      <div class="paywall-divider"></div>
      <div class="paywall-body">You made it to Kingman.<br>The rest of the way to Albuquerque, and the other three roads, come with one purchase.</div>
      <div class="paywall-details">Pay once. No subscription, no ads.</div>
      <button class="paywall-btn" id="pw-one" onclick="buyAtPaywall('all', '\${nextNode}')">
        Unlock every road — \${SHOP.price()}
        <span class="paywall-btn-sub">\${SHOP.beta() ? "It's free during the beta. Keep driving." : 'All four roads, all the way.'}</span>` },
  { name: 'paywall notes',
    from: `  if (note) note.textContent = 'Nothing was charged.';`,
    to: `  if (note) note.textContent = "You weren't charged.";` },
  { name: 'paywall restore notes',
    from: `  if (note) note.textContent = n < 0 ? 'Could not reach the store. Try again in a minute.' : 'Nothing to restore for this road.';`,
    to: `  if (note) note.textContent = n < 0 ? "Couldn't reach the store. Try again in a minute." : 'No purchases found for this account.';` },
  { name: 'arrival kept',
    from: `\${kept ? \`<div class="victory-kept">Kept · \${kept.label}</div>\` : ''}`,
    to: `\${kept ? \`<div class="victory-kept">You kept: \${kept.label}</div>\` : ''}` },
  { name: 'arrival button',
    from: `<span class="start-btn-sub">\${R().id === 'hiline' ? 'Every road is still there. Drive one again, differently.' : 'There are four. This was one of them.'}</span>`,
    to: `<span class="start-btn-sub">\${R().id === 'hiline' ? "That's the last road. The others are still there if you want to go again." : 'Try another road, or this one again with someone else driving.'}</span>` },
  { name: 'end of run (Routes 1-3)',
    from: `      { text: "Try the route again", sub: "Same traveler. New run.", type: "safe", action: "retrySame" },
      { text: "Choose a different traveler", sub: "Back to character select.", type: "neutral", action: "newTraveler" }`,
    to: `      { text: "Try this road again", sub: "Same driver, from the start.", type: "safe", action: "retrySame" },
      { text: "Pick a different driver", sub: "Same road, someone else behind the wheel.", type: "neutral", action: "newTraveler" }` },
  { name: 'build stamp', from: `const BUILD = '2026-11-24.2';`, to: `const BUILD = '2026-11-28.1';` },
];

// ── Route 1's hints that read like summary cards ──────────────────────────────
const hints = {
  'Costs Wallet — starts with full Gut': 'Costs a few dollars. You start the day fed.',
  'Safe — keeps Wallet intact, Gut starts low': "Safe — saves the money. You'll be hungry by Needles.",
  'Risky — costs time, Wallet gain if it lands': 'Risky — it could mean a few dollars, or an hour gone.',
  "Full tank. A face you'll remember.": "A full tank, and a face you'll remember.",
  'Wallet down. Tank short. Something else too.': 'Less money, still short on gas.',
  "Fuel gained. Wallet intact. Don't push it.": "You got the gas and kept the money. Don't push it.",
  'Wallet down. Nerve down. Tank still short.': "You're out some money and still short on gas.",
  'Time saved. One warning you intend to keep.': "You saved some time, and you've got a warning to remember.",
  'No shortcut. No answers. Just road.': 'No shortcut, and no answers either.',
  'More fuel than you had. Something missing. Keep moving.': "More gas than you had. Don't think about the rest.",
  'Your call. Your road.': "You said no. That's allowed.",
  'One bar — Gut check on whether the map knows something': 'Gut check — you have one bar. Maybe the map knows something.',
  'Miles up. Someone was looking out for you. Maybe.': 'Extra miles, but maybe someone was looking out for you.',
  "Tank down. Sun lower. Should've taken the detour.": "Less gas, less daylight. Should've taken the detour.",
  'Information earned. Detour taken.': 'Now you know why the sign was there.',
  'Missed the exit. Heading into construction.': 'You missed the exit. Construction ahead.',
  'Tank is what it is. Road is clear.': "The road's clear. The tank is what it is.",
  'Safer on the tank. Something is out there.': "Easier on the tank. Something's out there, though.",
  'Late. Rattled. But moving.': 'Late and rattled, but moving.',
  '$30 — bed, AC, lock on the door. Nothing in the tank.': "$30 for a bed, AC and a lock on the door. Doesn't put anything in the tank.",
  'No room. No lock. But still your car.': "Free. The only lock is the car's.",
  'Risky — saves money, spends everything else.': 'Risky — saves the room money and costs you the sleep.',
  'Wallet safe. Morning is coming.': "Your money's safe. Morning's coming.",
  'Eyes open. Sky going gray. Nobody slept well tonight.': "Nobody's sleeping now. The sky is starting to go gray.",
  "Morning. Road. Questions you won't get answers to.": "It's morning. You won't get answers, so you may as well drive.",
  'Nerve down. Questions up.': "You're shaken, and you've got more questions than you did.",
  'Safe — not worth the hour. Road is waiting.': "Safe — it's not worth the hour.",
  'Late start. Something recovered. Questions unanswered.': 'A late start, but you got something back.',
  'Nothing recovered. Late start.': 'A late start, and nothing to show for it.',
  "Lighter than you came in. Road's the same.": "You're lighter than you came in. The road isn't.",
  'Note in pocket. Road ahead.': 'The note goes in your pocket.',
  "You know what you're doing now. For now.": "You know what you're doing now. Mostly.",
  'No name. No answers.': "You didn't get a name.",
  'Safe — costs time, fuel, and nerve. Keeps the car alive.': 'Safe — costs time, gas and some nerve, but the car lives.',
  "You lost time. You're keeping the car.": 'You lost time, but you kept the car.',
  'A little worse off. Still moving.': 'A little worse off, but moving.',
  'Requires $35 — expensive, humiliating, survivable.': "Requires $35 — it'll cost you, but it works.",
  'Your gut was right. Keep moving.': 'Your gut was right.',
  'Tank is what it is. The city is close.': "The city's close. The tank is what it is.",
};
// A quoted sub appears once in the file; a sub in the file twice is changed in both places.
const src = fs.readFileSync(path.join(__dirname, '..', '..', 'mile-marker-v2.html'), 'utf8');
const hintEdits = [];
for (const [from, to] of Object.entries(hints)) {
  const q = s => JSON.stringify(s);
  const n = src.split(q(from)).length - 1;
  if (n === 0) { console.error('HINT NOT FOUND: ' + from); process.exit(1); }
  // Usually written as sub: "..."; a few live inside a function, so fall back to the quoted text.
  const asSub = src.split('sub: ' + q(from)).length - 1;
  hintEdits.push(asSub
    ? { name: 'hint: ' + from.slice(0, 40), from: 'sub: ' + q(from), to: 'sub: ' + q(to), times: asSub }
    : { name: 'hint: ' + from.slice(0, 40), from: q(from), to: q(to), times: n });
}
const once = hintEdits.filter(e => e.times === 1);
const many = hintEdits.filter(e => e.times > 1);

apply('mile-marker-v2.html', [...colour, ...roads, ...travellers, ...record, ...game, ...once]);
// Repeated hints, one at a time (each run changes one occurrence; repeat until none are left).
for (const e of many) {
  for (let i = 0; i < e.times; i++) {
    const cur = fs.readFileSync(path.join(__dirname, '..', '..', 'mile-marker-v2.html'), 'utf8');
    const idx = cur.indexOf(e.from);
    if (idx < 0) break;
    fs.writeFileSync(path.join(__dirname, '..', '..', 'mile-marker-v2.html'), cur.slice(0, idx) + e.to + cur.slice(idx + e.from.length));
  }
  console.log('  ok  ' + e.name + ' (x' + e.times + ')');
}

// Route 4 has its own copy of the end-of-run choices.
apply('routes/src-hi-line/00-head.js', [
  { name: 'end of run (Route 4)',
    from: `      { text: "Try the route again", sub: "Same traveler. New run.", type: "safe", action: "retrySame" },
      { text: "Choose a different traveler", sub: "Back to character select.", type: "neutral", action: "newTraveler" }`,
    to: `      { text: "Try this road again", sub: "Same driver, from the start.", type: "safe", action: "retrySame" },
      { text: "Pick a different driver", sub: "Same road, someone else behind the wheel.", type: "neutral", action: "newTraveler" }` }
]);
