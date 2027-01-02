// 2027-01-01 — ?setup=short for Route 2 (Deep South). Text only; the original text is what
// plays without the flag. Plus one fix in both versions: ds_fork named the third sign (63 SOUTH)
// for two of the four reasons its choice appears, so the radio line could never show.
const apply = require('./_apply.js');
const brief = require('./_brief.js');

// The HTML is left alone: the studio splash (patch_studio_splash.js, a separate piece of work)
// was being written to it at the same time and took build 2027-01-01.5. Route files only.
// The ds_fork fix landed on the first run of this script; the guard keeps a second run honest.
if (!require('fs').readFileSync(require('path').join(__dirname, '..', '..', 'routes', 'deep-south.js'), 'utf8')
      .includes('if (s.flags.loyce_spoke || s.flags.bude_warned || s.flags.loyce_kind || s.flags.heard_of_the_river)\n        base.push(s.flags.heard_of_the_river'))
apply('routes/deep-south.js', [
  { name: 'ds_fork: the third sign for every reason its choice shows', from:
`      if (s.flags.loyce_spoke || s.flags.bude_warned)
        base.push(s.flags.heard_of_the_river`, to:
`      if (s.flags.loyce_spoke || s.flags.bude_warned || s.flags.loyce_kind || s.flags.heard_of_the_river)
        base.push(s.flags.heard_of_the_river` }
]);

const PREACHER = ["The preacher is on the road. What it takes from a man. How far a man can go before he's gone anywhere.", "You've heard it. You can't place where."];
const RIVER = ["You ask him what he thinks it is. He takes long enough that you think he is not going to answer.", "'I think there was people here before us,' he says, 'and something happened to 'em, and they told it the way you'd tell it.' He reels in two turns. 'That's about as far as I go with it.'"];

if (process.argv[2] !== "dinner") brief("routes/deep-south.js", [
  { id: 'ds_001', brief: [
      "Memphis, before it's light. A pickup at the other pump with the driver's door standing open. Nobody has come back.",
      "The clerk pours you a coffee on the house and looks at the pickup while she does it."
    ],
    after: ["The radio behind the counter is on an AM station. A man reading something. Prices, or a schedule. You'd know the voice if you'd heard it before."],
    choices: { 'Take the coffee and go': ["Outside, the air is already something you could wring out."] } },

  { id: 'ds_002', brief: { fn: `[
      "Highway 61 south of the city goes flat. Cotton on both sides.",
      "A small white church comes up on the right, a sign out front with the changeable black letters.",
      DS_SIGN.marquee(['REVIVAL THIS WEEK', 'ALL WELCOME', 'EVEN YOU', ['TRAVELERS ESPECIALLY', 'small far']])
    ]` },
    after: ["The heat here is wet. It doesn't come off the road at you. It's already in the car."] },

  { id: 'ds_003', brief: { fn: `[
      "Clarksdale. Three guitars welded to a pole at the crossroads of 61 and 49.",
      DS_SIGN.cardboard(['MAPS', 'DIRECTIONS', 'LOCAL KNOWLEDGE']),
      "A man at a folding table in the lot is already looking at your plates. 'Mobile,' he says. 'You'll want to know about the bridge.'"
    ]` } },

  { id: 'ds_004', brief: [
      "Two roads out of Clarksdale go where you're going: 61, or 49 West past the state farm.",
      "And a county road east of both that nobody's put a number on."
    ] },

  { id: 'ds_004a', brief: [
      "Cotton to the edge of the pavement, high enough that you're driving in a trench.",
      "A town that isn't on your map. A post office, a store. The sign at the town limit has been painted over."
    ] },

  { id: 'ds_004a2', brief: [
      "The man behind the counter is doing a crossword. He doesn't look up. 'You came in from the west.'",
      "There's no window on that side."
    ],
    choices: { 'Buy gas': ["'Most people come in from the west,' he says, to the crossword."], 'Leave': ["'Most people come in from the west,' he says, to the crossword."] } },

  { id: 'ds_004a3', brief: { fn: `(s) => [
      s.flags.store_directions ? "The county road finds 61 again at a cotton gin, left at the gin, exactly where a man doing a crossword said it would."
        : (s.flags.crossroads_talked || s.flags.bought_map) ? "The county road finds 61 again at a cotton gin, near where a man at a card table drew it in ballpoint."
        : "The county road finds 61 again at a cotton gin. You didn't know it would. It just does.",
      "The mirror has cotton in it and nothing else."
    ]` } },

  { id: 'ds_004b', brief: { fn: `(s) => [
      "Forty-nine West runs down the Delta with the state penitentiary on the right for eleven miles.",
      DS_SIGN.white(['DO NOT PICK UP', 'HITCHHIKERS']),
      s.carried?.hitchhiker_picked_up ? "You weren't going to. Not again." : "You weren't going to."
    ]` },
    after: ["Parchman. You know the name from songs. From the road it's fields, and a fence a long way back, and men in the fields who don't look up because they've seen a car."] },

  { id: 'ds_004b2', brief: [
      "A car angled at a crossroads. A man in a vest beside it with a flashlight, in full day.",
      "'Road's out ahead,' he says. 'Bridge. Go around.'",
      "There's no water on the map for thirty miles."
    ] },

  { id: 'ds_004b3', brief: [
      "Forty-nine finds 61 at a town with a water tower and a Sonic.",
      "You did not save an hour. You're not sure anybody does."
    ] },

  { id: 'ds_005', brief: [
      "Greenville. A diner on the highway. When you go to pay, the waitress says it's been taken care of.",
      "She tips her head at the lot: a gray-haired man in a short-sleeved dress shirt and a tie, getting into a sedan.",
      "'He said you looked like you were going a long way.'"
    ] },

  { id: 'ds_005b', brief: [
      "The ground starts to rise, and Vicksburg is on top of it.",
      "A station at the bottom of the hill, two pumps. Past it the road climbs to the river."
    ],
    after: ["Sixty-one drops out of the Delta at Vicksburg like it's been let go of. Bluffs. Trees. The first hill in two hundred miles, and the river under it, wider than it has any business being."],
    choices: { 'Fill up here': ["A man is hosing the concrete for no reason you can see."] } },

  { id: 'ds_006', brief: { fn: `(s) => {
      const b = ["At the far end of the bridge, a pull-off with a historical marker and one car in it."];
      if (s.flags.took_his_road) b.push("There's red dust up the sills of your car that there wasn't in Clarksdale.");
      else if (s.flags.stayed_numbered) b.push("You came the numbered roads the whole way, and you would do it again.");
      b.push(s.carried?.knows_cord_name ? "You know the shape of him before you know the car." : "An El Camino. Dark. Dusty in a way that doesn't match the weather here.");
      b.push("He's sitting on the hood with his back to the river.");
      if (s.carried?.elcamino_debt) b.push("He lifts two fingers off his knee. It's more than he's given anybody.");
      b.push("He isn't going to wave you down.");
      return b;
    }` } },

  { id: 'ds_007', brief: [
      "Natchez, after dark. Both gas stations closed.",
      "A porch light comes on. A woman in a housecoat, seventy maybe. 'You're the one from Memphis,' she says, and says there's a room, the way you'd say the sky is blue."
    ],
    choices: { 'Go in': [
      "Natchez is where the money stopped in 1860 and stayed, in the form of houses. Hers is bigger inside than the street let on, and the room is made up. Turned-down bed, a glass of water on the nightstand, a fan going.",
      "Downstairs the table is set. Three places. Nobody comes for the third and she doesn't clear it.",
      "She talks about the river, about a flood in a year you don't know, about a son. She doesn't say where the son is. You don't ask."
    ] } },

  { id: 'ds_007a', brief: { fn: `(s) => {
      const b = ["After, she brings a shoebox of photographs. Roads, mostly. 'Pick one,' she says. 'Everybody who stays picks one.'",
        "One of them is a two-lane on a grade, at night. A guardrail with something wired to it. Three somethings."];
      if (s.carried?.saw_turnout) b.push("You've stood somewhere like that. Or you've stood there.");
      return b;
    }` } },

  { id: 'ds_008', brief: { fn: `(s) => {
      const b = ["Ninety-eight leaves Natchez going east, and the pines close over it.", "Two ways to Hattiesburg: 98, which is the road, and a county route the map draws thinner."];
      if (s.flags.cord_warned_pines) b.push("Don't cut it, he said.");
      else if (s.flags.crossroads_talked) b.push("The man at the card table didn't mention this part.");
      return b;
    }` } },

  { id: 'ds_008a', brief: [
      "The pines come to the edge of the pavement. No shoulder. Forty miles of this.",
      "Every few minutes a log truck comes the other way at sixty, chains slapping."
    ],
    choices: { 'Hold the line': ["The wind off each one moves your car a foot toward the trees, and then it's gone and the pines close behind it like water."] } },

  { id: 'ds_008a2', brief: [
      "Bude. One light, and a store with the gas price chalked on a board.",
      "A man on the bench out front with a dog. The dog looks at you. The man doesn't."
    ] },

  { id: 'ds_008b', brief: [
      "The county route is the better road. That's the first thing wrong with it.",
      "It goes south when Hattiesburg is east. Twenty miles, and it hasn't swung."
    ] },

  { id: 'ds_008b2', brief: { fn: `(s) => [
      "The road turns around a church. The lot is paved and lit for two hundred cars, and there's nobody.",
      "The sign out front says what the one on 61 said, three hundred miles ago.",
      s.flags.read_marquee ? "TRAVELERS ESPECIALLY. Then, under that: WE KNOW THE WAY." : "ALL WELCOME — EVEN YOU. Then, under that: WE KNOW THE WAY."
    ]` } },

  { id: 'ds_008c', brief: { fn: `(s) => {
      const b = ["The road goes down into trees, and forty yards of it is under water. Flat, brown, still.", "Four inches or four feet. It looks the same either way."];
      if (s.flags.turned_back_pines) b.push("You already turned around once today.");
      b.push("A man on a tractor in the yard off to the right has stopped to watch you decide.");
      return b;
    }` } },

  { id: 'ds_008a1', brief: { fn: `(s) => {
      const b = ["Smoke across both lanes. They've been burning the understory, and your headlights go solid thirty feet out."];
      if (s.flags.turned_back_pines) b.push("Second time tonight the road has told you it would rather you didn't.");
      b.push("A pickup is stopped on the pavement ahead, flashers going.", "The motel in Lumberton is eleven miles back.");
      return b;
    }` },
    choices: { 'Go through it': ["Green smoke, wet and resinous, the smell of something burning that did not want to."] } },

  { id: 'ds_009', brief: { fn: `(s) => {
      const b = ["Past Columbia, a tent in a field, lit from inside. Cars on the grass in rows. A lot of people singing who know the words.", "A boy at the gate with a flashlight is waving cars in."];
      if (s.flags.bude_warned) b.push("Don't stop, the man said. The dog agreed.");
      if (s.flags.cut_pines && s.flags.paid_the_tractor) b.push("The boy looks at the water line on your car, and waves you in anyway.");
      else if (s.flags.went_the_long_way) b.push("You came the long way round. Every car in that field got here before you did.");
      else if (s.flags.cut_pines) b.push("There is pine straw in your wipers.");
      else if (s.flags.lumberton_motel) b.push("You slept eleven miles back the wrong way and you're still early.");
      else if (s.flags.waited_the_burn) b.push("You can still taste the smoke. The singing is the first clean thing since the county line.");
      if (s.flags.drove_the_lot) b.push("It's the second church lot tonight, and this one has somebody glad to see you.");
      return b;
    }` },
    choices: { 'Drive past': ["It's a revival. That's all it is. There are a hundred of these a summer down here."] } },

  { id: 'ds_009a', brief: [
      "You go in. Three hundred people and a preacher and a woman at a piano, and nobody turns.",
      "A plate comes around. There's a bill on it, folded once. It wasn't there when the plate started down the row."
    ],
    choices: { 'Put something in': PREACHER, 'Pass it on': PREACHER, 'Take what\'s on it': PREACHER } },

  { id: 'ds_010', brief: { fn: `(s) => [
      "Six miles on, the car pulls left. Rear driver's side, down to the rim.",
      "A roofing nail. New. The head's still bright.",
      s.flags.revival_stopped ? "You know where you picked it up. The grass lot." : "There's nowhere in fifty miles you've been that had a nail in it."
    ]` },
    choices: { 'Put the spare on': ["The pines are quiet. Nothing goes by."] } },

  { id: 'ds_011', brief: { fn: `(s) => {
      const b = ["Hattiesburg. The first real city since Memphis. Gas on the strip."];
      if (s.flags.thanked_him) b.push("The man at the register is in a short-sleeved dress shirt and a tie. You shook this man's hand in Greenville.", "'Made it,' he says.");
      else if (s.flags.check_refused) b.push("The man at the register is in a short-sleeved dress shirt and a tie. You wouldn't let him buy your lunch in Greenville.");
      else b.push("The man at the register is in a short-sleeved dress shirt and a tie. He knows you. You are certain of that and of nothing else about him.");
      b.push("His name tag says LOYCE.");
      const r = s.road || 0;
      if (r >= 3) b.push("'Reader on three's bad,' he says. 'Just tell me what you put in.'");
      else if (r <= 0) b.push("'Card's declined,' he says, before you've handed it to him. 'Cash only on three.'", "There's nothing wrong with three.");
      else b.push("'Three's open,' he says.");
      return b;
    }` } },

  { id: 'ds_fork', brief: { fn: `(s) => {
      const b = [DS_SIGN.green('EAST 98', 'Mobile', 112), DS_SIGN.green('SOUTH 49', 'Gulfport'),
        "Every road down here ends in water. The map has no opinion about which one you take."];
      if (s.flags.loyce_spoke || s.flags.bude_warned || s.flags.loyce_kind || s.flags.heard_of_the_river)
        b.push(s.flags.heard_of_the_river && !(s.flags.loyce_spoke || s.flags.bude_warned || s.flags.loyce_kind)
          ? "There's a third. 63 SOUTH, lower down the post. A man on the radio said the name twice, hours ago, in a list of rivers."
          : "There's a third. 63 SOUTH, lower down the post. Somebody said the name to you out loud.");
      if (s.flags.stayed_natchez) b.push("The photocopied map in the door pocket has a biro line down it, and the line does not go to Mobile.");
      return b;
    }` },
    after: ["The light behind you changes for nobody."] },

  { id: 'ds_p1', brief: { fn: `(s) => {
      const b = ["Sixty-three. Then the smell of the mill at Moss Point: sulphur and wet cardboard and something sweet underneath.",
        "Further down, the sky over the trees goes a low sodium orange that doesn't move. That's the yard. They build ships there all night."];
      if (s.flags.loyce_spoke) b.push("Loyce said the name like it was a place and not a story.");
      return b;
    }` },
    after: ["People live in it. There are porches with people on them in it."] },

  { id: 'ds_p2', brief: [
      "Past the river bridge, a man is fishing off the bank with two rods and a radio turned down to almost nothing.",
      "'You hear that?' he says, without turning round. 'Singin' river. Summer evenings mostly. My daddy heard it.'"
    ],
    choices: { 'Stay until you hear it': RIVER, 'Say goodnight and drive the last of it': RIVER } },

  { id: 'ds_b1', brief: [
      "Forty-nine south, then the national forest: forty minutes of your own headlights on pine trunks.",
      "The biro line on the photocopied map doesn't go to Gulfport. It goes west along the coast, to one word in her hand. The Pass."
    ] },

  { id: 'ds_b2', brief: { fn: `(s) => {
      const b = ["The beach highway runs west with the Gulf on your left.",
        "On your right, concrete front steps go up from the road to landings with nothing standing on them. Then a gap. Then more steps."];
      if (s.flags.skipped_the_pass) b.push("You're twenty minutes later than you had to be, and glad of it.");
      return b;
    }` },
    choices: { 'Keep west until the road runs out': ["Nobody has put up a sign about it. Everybody who lives here knows what it is, and the road is not in the business of explaining itself to you."] } },

  { id: 'ds_012', brief: { fn: `(s) => {
      const b = ["The air turns to salt. Lucedale. A pump. A sign.", DS_SIGN.green(null, 'Mobile', 57)];
      if (s.flags.loyce_spoke) b.push("Fill it here, Loyce said.");
      else if (s.flags.loyce_kind) b.push("He rang it at about half and didn't look at the pump. He decided something about you and didn't say what.");
      else if (s.flags.loyce_cold) b.push("Cash only on three, he said, with the reader working fine.");
      b.push("Fifty-seven miles, and a bay at the end of it with a bridge across.");
      return b;
    }` } }
]);

// Second pass, same day: on the "Ask how she knew" path you go in without the dinner, so
// "After," had nothing to be after.
if (process.argv[2] === 'dinner') apply('routes/deep-south.js', [
  { name: 'ds_007a after dinner', from: `"After, she brings a shoebox of photographs.`, to: `"After dinner she brings a shoebox of photographs.` }
]);
