// 2027-01-01 — ?setup=short for Route 3 (Pacific Coast). Text only; the original text is what
// plays without the flag. On this road the choices are which sights to stop for, so each sight
// keeps a phrase in the brief and its detail moves onto the choice that stops to look.
// pc_k10o / pc_k10w (the lighthouse, the visitors' book) are left as written: they only come
// after choosing the lighthouse, and their choices are only which way home.
const brief = require('./_brief.js');

const WELL = ["People call it Thor's Well. It has a bottom. You cannot see it from anywhere it is safe to stand."];
const GLASS = ["Green and brown and white and, once in a while, blue. The pebbles click when the water goes back out."];
const METINI = ["Another sign gives the name of the place before the fort: Metini. The Kashaya Pomo had been here a very long time when the Russians came, and they are still here. The name on your map is the newest one."];

if (process.argv[2] !== 'bait') brief('routes/pacific-coast.js', [
  { id: 'pc_001', brief: [
      "Astoria, on a hill that goes straight into a river four miles wide. This morning the far side of the river is a rumour.",
      "You are pointed south. A gas station, a case of pastries, and up on the hill a column with a staircase inside it."
    ],
    choices: { 'South on 101': ["The bridge to Washington starts at the end of the street and climbs into the fog and does not come out of it. It goes the other way."] } },

  { id: 'pc_001a', brief: [
      "A hundred and sixty-four steps up the inside of the column, in the dark.",
      "At the top, the entire mouth of the Columbia River is white. Somewhere under the fog a ship sounds its horn, twice, with a long gap.",
      "In the car park a machine on a post will flatten a penny for you. It takes quarters."
    ],
    choices: { 'Back down to 101': ["On the way down you read the history of the state painted around the outside of the column. Most of the history is boats."] } },

  { id: 'pc_002', brief: [
      "Cannon Beach. A rock two hundred and thirty-five feet tall stands in the surf a hundred yards out. The sand is hard and wide.",
      "At the pump on the way out, a man is filling a truck and a jerry can, and looking at your plates."
    ],
    choices: {
      'Top up, at Cannon Beach prices': ["Everything in this town costs about a third more than it would ten miles inland. Nobody is hiding this. It is the arrangement."],
      'Walk down to the rock': ["There are birds all over the top of it that are too far away to be birds yet."]
    } },

  { id: 'pc_003', brief: { fn: `(s) => {
      const b = ["Tillamook is cows. Not as scenery — as the economy.", "South of town the road offers you a decision in the form of a brown sign.",
        PC_SIGN.brown([['Cape Meares'], ['Cape Lookout'], ['Cape Kiwanda']], 'Three Capes Scenic Loop'),
        "The other way is 101, inland through the trees, twenty minutes to Cloverdale."];
      if (s.flags.warned_pumps) b.push("There is nothing between Netarts and the highway, the man at Cannon Beach said.");
      else if (s.flags.heard_road_closed) b.push("A woman on the radio was annoyed about a road out by the water, closed for years. You are paying attention now.");
      b.push("The pump is on the corner, before the sign.");
      return b;
    }` },
    choices: {
      'Ice cream, at nine in the morning': ["The cheese factory has a car park the size of a supermarket's and a queue for ice cream at nine in the morning, and the queue is not short."],
      'Take the Capes loop': ["Brown means recreation. It is the colour they use for the things you are not required to do."]
    } },

  { id: 'pc_c1', brief: { fn: `(s) => {
      const b = ["The loop road climbs into trees. At Cape Meares the road to the lighthouse is shut: concrete barriers, and a county sign with moss on its bottom edge."];
      if (s.flags.heard_road_closed) b.push("This is the one the woman on the radio meant.");
      b.push("You can walk it. People do. The lighthouse is a mile and a bit down there.");
      return b;
    }` },
    choices: { 'Walk around the barriers': ["Past the barriers there is a seam across both lanes where one side of the road has gone down about eighteen inches, and further on it does it again, and the yellow line follows it down both times.", "The hill is moving. It has been moving the whole time, the way hills do."] } },

  { id: 'pc_c2', brief: { fn: `(s) => {
      const b = [];
      if (s.flags.walked_meares) b.push("Your shoes are wet through from a road nobody maintains.");
      else if (s.flags.walked_beach) b.push("Your shoes have not been properly dry since Cannon Beach.");
      b.push("Cape Lookout: a headland two miles long, four hundred feet of it straight down. Eleven cars in the car park, one with a surfboard on the roof.",
        "The map says Cloverdale is not far. The needle says what the needle says.");
      return b;
    }` },
    choices: { 'Walk out along the spine, twenty minutes of it': ["The air is salt and cedar and something turned over. You can hear the ocean from four hundred feet above it, and it does not sound like it does on television. It sounds like a road."] } },

  { id: 'pc_c3', brief: [
      "Pacific City has no harbour. The boats go out through the surf under power and come back in at fifteen knots and let the beach stop them.",
      "A man is winching one up the sand with the tide still in the trailer wheels.",
      "The shop at the top of the ramp has free tide tables by the door."
    ],
    choices: { 'Coffee, and watch the next one go out': ["It is the most alarming thing you have seen all morning, and it is somebody's Tuesday."] } },

  { id: 'pc_004', brief: { fn: `(s) => {
      const b = [];
      if (s.flags.took_capes) {
        b.push("The loop road comes back to 101 at Cloverdale, at an angle, with a stop sign. The highway did it in twenty-two miles while you were out at the capes.");
        if (s.flags.checked_range) b.push("The arithmetic from Cape Lookout is still fine. It is less fine than it was.");
      } else b.push("Twenty-two miles through the trees to Cloverdale, and you did not see the ocean once.");
      b.push("The gas station has a hand-lettered card taped inside the door.",
        PC_SIGN.card(['NEXT GAS<br>LINCOLN CITY 22 MI', 'NOTHING ON THE<br>BEACH ROADS'], 'WE ARE NOT KIDDING'),
        "Somebody wrote the last line later. The pen is different.");
      if (s.flags.read_closure_sign) b.push("You have now read both of today's signs all the way through.");
      return b;
    }` } },

  { id: 'pc_005', brief: { fn: `(s) => {
      const b = ["Lincoln City is seven miles of 101. Outlet mall, casino, kite shop, chowder, motel, motel, chowder. Gas on every other corner."];
      if (s.flags.asked_card) b.push("Nothing on the beach roads, she wrote. This is the opposite of a beach road.");
      b.push("Halfway through town the highway crosses a river so short there is a sign about it.");
      return b;
    }` },
    after: ["Kites over the beach. A great many of them. One of them is a whale."],
    choices: { 'Walk the whole length of the D River': ["The sign says it is one of the shortest rivers in the world. Another town somewhere has disagreed about this, and the sign is what is left of the argument."] } },

  { id: 'pc_006', brief: { fn: `[
      "Depoe Bay faces the water like an audience. The way into its harbour is a gap in the rock about fifty feet wide.",
      "Across 101 there is a booth with a chalkboard.",
      PC_SIGN.chalk('WHALES', ['grays all summer', '1 hr &nbsp;·&nbsp; next boat 11:30'], '$25 cash')
    ]` },
    choices: {
      'Watch from the wall for nothing': ["Along the wall, when the swell lines up, the ocean comes up through holes in the rock and goes thirty feet into the air. A man in a raincoat is standing exactly where the sign says not to stand, and he is getting exactly what the sign said he would."],
      'Buy a seat on the 11:30': ["Boats come through the gap under power, and while they are coming through it nobody on the wall says anything at all."]
    } },

  { id: 'pc_007', brief: { fn: `(s) => {
      const b = ["Newport. Under the public docks there are sea lions, dozens of them, barking at nothing at a volume you would have to hear to believe."];
      if (s.flags.saw_whale) b.push("You saw a whale this morning. These are louder about it.");
      else if (s.flags.took_boat) b.push("Twenty-five dollars and no whale, and here are forty sea lions for free, shouting.");
      b.push("At the end of the dock one man is trying to get a stack of crab pots off his boat by himself. He is not managing. He is not asking anybody either.");
      if (s.flags.had_icecream) b.push("You had ice cream in Tillamook before ten. Nobody is keeping score of this except you.");
      return b;
    }` },
    choices: { 'Back over the bridge and south': ["The Yaquina Bay Bridge is green and arched and built in the thirties by people who believed a bridge should look like it meant it."] } },

  { id: 'pc_007b', brief: { fn: `(s) => {
      const b = [];
      if (s.flags.worked_pots) b.push("Your hands smell of bait and there is money in your pocket you did not have this morning.");
      b.push("South of the bridge a boy in a reflective vest stands between the pumps. In Oregon somebody pumps it for you.",
        "Twenty-three miles along the edge of everything to Yachats and Cape Perpetua.");
      return b;
    }` },
    choices: { 'Let him fill it': ["He comes to the window and asks how much, and does it, and takes the money, and it is the most human contact most people in this state have with a gas station."] } },

  { id: 'pc_008', brief: { fn: `(s) => {
      const b = ["Cape Perpetua. Below the road, on a shelf of black rock, a hole the sea fills from below until it pours off in white sheets. Then it drains, out of sight.",
        "A sign at the top of the trail: SNEAKER WAVES — NEVER TURN YOUR BACK ON THE OCEAN."];
      if (s.flags.asked_dory) b.push("Coming in you've got no choice left, the man at Pacific City said.");
      b.push("Up the hill, a narrow road climbs to a stone shelter at the top of the cape.");
      return b;
    }` },
    choices: { 'Watch it from the end of the trail': WELL, 'Go out on the shelf for a proper look': WELL } },

  { id: 'pc_009', brief: { fn: `(s) => {
      const b = [];
      if (s.flags.soaked) b.push("Your jeans are still wet from the shelf at Cape Perpetua.");
      else if (s.flags.saw_well_close) b.push("You keep seeing it when you blink: the white going over, and then the dark where the bottom should be.");
      if (s.flags.saw_from_top) b.push("From the shelter on Cape Perpetua this headland was one of the pale ones further down.");
      b.push("A lighthouse below the road, white, on a shelf of rock, and a pullout above it full of people taking the same photograph.",
        "A mile on: SEA LION CAVES. An elevator goes two hundred feet down inside the cliff. The price is on the board.");
      return b;
    }` } },

  { id: 'pc_010', brief: { fn: `(s) => {
      const b = ["Florence. A green bridge that opens in the middle, and an Old Town where a machine in a window pulls saltwater taffy all day, for nobody in particular."];
      if (s.flags.worked_pots) b.push("Your hands still smell of the dock at Newport.");
      if (s.flags.went_down) b.push("You can still hear the cave if you think about it.");
      b.push("South of the bridge, dunes as high as the trees, for forty miles.");
      return b;
    }` } },

  { id: 'pc_011', brief: { fn: `(s) => {
      const b = ["A wooden platform over the edge of the dunes. Sand in ridges three hundred feet high, going west to the sea.",
        "On the highway: DUNE TOURS · 30 MIN · $40. Past them, a sign nailed to a post, BEACH ACCESS, and a road with sand already blown across it."];
      if (s.flags.asked_card) b.push("Nothing on the beach roads. She wrote it down twice.");
      return b;
    }` },
    choices: { 'Walk out from the platform': ["It does not look like Oregon. It looks like somewhere that has never heard of Oregon."] } },

  { id: 'pc_011s', brief: [
      "The back wheels are in to the hubs.",
      "A pickup comes up from the beach, slowly, and stops. There is a tow strap on his tailgate.",
      "'Twenty,' he says. 'Or you can dig. People dig.'"
    ] },

  { id: 'pc_012', brief: { fn: `(s) => {
      const b = [];
      if (s.flags.stuck_sand) b.push("There is sand in the wheel arches and sand, somehow, in the cupholder.");
      else if (s.flags.rode_buggy) b.push("You are still finding sand.");
      else if (s.flags.read_sand) b.push("Back on the beach road the pickup with the tow strap is waiting for somebody else.");
      if (s.flags.pulled_free) b.push("He would not take the money.");
      else if (s.flags.dug_out) b.push("The air pump is at the station by the river, where he said it would be.");
      b.push("Reedsport, on the flat beside the Umpqua, built low and a bit damp, like it is expecting the river to come and visit.",
        "A brown sign on the edge of town points east, up Route 38. ELK VIEWING AREA 3.");
      return b;
    }` },
    choices: { 'South to Coos Bay': ["Down at the mouth, at Winchester Bay, a lighthouse turns its red and white light in daylight for nobody."] } },

  { id: 'pc_013', brief: { fn: `(s) => {
      const b = ["Coos Bay does not look like a postcard of anything. It looks like work. Log ships, and piles of wood chips by the water the size of hills."];
      if (s.flags.saw_elk) b.push("You saw sixty elk for nothing an hour ago. This town has never once been free for anybody.");
      b.push(PC_SIGN.brown([['Charleston', 9], ['Shore Acres', 13], ['Cape Arago', 14]]),
        "The road ends at Cape Arago. You can tell from the way the sign is laid out.");
      return b;
    }` },
    choices: { 'South on 101': ["A main street with an old cinema on it, Egyptians painted on the front, and then the town is behind you."] } },

  { id: 'pc_a1', brief: [
      "Past Charleston the road finds a different coast. Rock, in layers tipped up on end, with the sea breaking into the cracks.",
      "Sunset Bay is a cove like a held breath. Further on, a gate and a machine: SHORE ACRES STATE PARK · DAY USE · $10. Behind it, a garden on a cliff."
    ],
    choices: { 'Pay the machine and walk the garden': ["The garden belonged to a house that is not there any more. A lumber man built it so he could look at the sea, and it burned, and the state kept the garden."] } },

  { id: 'pc_a2', brief: { fn: `(s) => {
      const b = ["The road ends in a loop at the top of the cape. You hear the reef before you see it: flat rocks and a low island covered in sea lions and seals and things larger than either.",
        "At the railing a woman with a scope presses a clicker every few seconds."];
      if (s.flags.paid_shore) b.push("The gardener's radio was playing the same station.");
      return b;
    }` },
    choices: { 'Stand at the rail and listen to it': ["Some of the large ones are elephant seals. They lie on the rock like dropped luggage, and every so often one rears up and roars at another one, and the other one ignores it."] } },

  { id: 'pc_014', brief: { fn: `(s) => {
      const b = [];
      if (s.flags.took_arago) b.push("The cape cost you twenty-eight miles. The green sign said so the whole time, and you went to the end anyway.");
      if (s.flags.counted_seals) b.push("So somebody knows, if it changes.");
      b.push("Bandon. Cranberry bogs, an Old Town by a harbour, and the light going long and gold across it.",
        "Below the bluff, rocks stand up out of the sand like the furniture of a house that has been taken away. One of them has a face, people say.",
        "It is half past seven. There are three hundred miles of the day still on the sign.");
      return b;
    }` },
    after: ["The day has been very long and very good and nothing at all has gone wrong in it."] },

  { id: 'pc_015', brief: { fn: `(s) => {
      const b = ["Port Orford has no harbour. There is a dock built out into open water, and a crane at the end of it, and at the end of the day they lift the boats out of the sea, crew and all."];
      if (s.flags.saw_face) b.push("You are still carrying the stone face a little.");
      if (s.flags.asked_dory) b.push("Coming in you've got no choice left, the man at Pacific City said. Here they don't even come in. They get lifted.");
      b.push("Past the town, Humbug Mountain comes right down to the road.");
      return b;
    }` } },

  { id: 'pc_016', brief: [
      "The Rogue meets the sea at Gold Beach under another long arched bridge.",
      "On the north bank, jet boats and a board: RIVER RUN · 64 MILES · UP TO AGNESS AND BACK · $55. The last boat of the day is out. The first one tomorrow is at eight."
    ],
    choices: {
      "Buy a seat on tomorrow's eight o'clock": ["They have carried the mail up this river by boat for over a hundred years, the board says, because for most of that time there was no road. There is one now. They still carry the mail."],
      'South while there is light': ["The sun is low and red and flat on the water, and the town is lighting up behind you a window at a time."]
    } },

  { id: 'pc_017', brief: { fn: `(s) => {
      const b = [];
      if (s.flags.bought_jetboat) b.push("The jet boat ticket is in the visor. Eight sharp.");
      b.push("South of Gold Beach the road runs along the cliffs past a turnout every half mile: Arch Rock, Natural Bridges, Secret Beach, Whaleshead. Every one of them is free.",
        "Halfway along, a bridge so high the trees at the bottom of the gorge look like moss.");
      return b;
    }` },
    choices: { 'Drive it without stopping': ["Oregon is giving away its best twelve miles on the way out of the door, and it is nearly too dark to see them."] } },

  { id: 'pc_018', brief: { fn: `(s) => [
      ...(s.flags.saw_bridges ? ["The headland on its legs is behind you in the dark now. You are glad you stopped."] : []),
      "Brookings. A girl in a reflective vest comes to the window and looks at your plates.",
      "'California? Fill it here. It's about a third more over the line, and you pump it yourself.'"
    ]` },
    after: ["Six miles south there is a state line. After that there is nobody to come to the window."] },

  { id: 'pc_019', brief: { fn: `(s) => {
      const b = ["WELCOME TO CALIFORNIA. At the inspection station the last booth has its light on. The woman in it waves you through, and behind you the light goes off."];
      if (s.flags.took_stone) b.push("There is a stone from a beach in Oregon in your cupholder. Nobody asked.");
      b.push("In Smith River, a gas station. Nobody comes to the window. The price is not the price you have been paying all day.");
      return b;
    }` },
    after: ["The fields on both sides are planted in rows. In the daytime you would see they are lilies, nearly all the Easter lilies in the country. At night they are just rows."] },

  { id: 'pc_020', brief: { fn: `(s) => {
      const b = ["Crescent City. It is ten o'clock, and there are three hundred and fifty-six miles left on the sign."];
      if (s.flags.took_tidetable) b.push("The tide table from Pacific City says low water here is at five-forty tomorrow, and there is a lighthouse off the point you can only walk to at low water.");
      b.push("A motel with VACANCY lit. A car park facing the harbour. South of town, fifty miles of dark redwoods, with elk.");
      return b;
    }` },
    choices: {
      'Sleep in the car at the harbour': ["Sea lions are barking out on the breakwater. There is a sign at the entrance about overnight parking that is too far away to read in the dark."],
      'Take a room': ["The town has been knocked down by the sea twice in living memory and put itself back up both times."]
    } },

  { id: 'pc_021', brief: { fn: `(s) => {
      const b = [];
      if (s.flags.slept_room) b.push("You wake in the motel, and for a second you do not know which state you are in.");
      else if (s.flags.got_ticket) b.push("You wake in the car with your neck at an angle and an envelope from the harbour district.");
      else if (s.flags.slept_harbour) b.push("You wake in the car at the harbour with the windows fogged solid and the sea lions still at it.");
      b.push("Fog, everywhere. Off the point there is a small island with a lighthouse on it.");
      b.push(s.flags.took_tidetable
        ? "Low water was at five-forty. It is ten past six. The path of wet rock to the island is out of the water. It will not be for long."
        : "This morning there is a causeway of wet rock to it. You do not know how long that lasts.");
      b.push("A diner with its lights on, and a pump where nobody comes to the window.");
      return b;
    }` } },

  { id: 'pc_021b', brief: { fn: `(s) => {
      const b = [];
      if (s.flags.saw_elk_night) b.push("You wake under trees so tall the morning has not reached the ground yet. You keep seeing the elk in the headlights.");
      else if (s.flags.elk_scare) b.push("You wake under the trees, stiff, your hands still remembering the wheel.");
      b.push("The trunks are the width of the car. They go up into the fog and you cannot see where they stop.", "It is completely quiet.");
      return b;
    }` },
    choices: { 'Walk into the trees before you go': ["The light that comes down between them is green, and comes down slowly, as if it were tired."] } },

  { id: 'pc_022', brief: { fn: `(s) => {
      const b = [];
      if (s.flags.wet_battery) b.push("Your jeans are wet to the thigh from the path to the lighthouse.");
      else if (s.flags.walked_battery) b.push("You walked to a lighthouse and back with dry shoes this morning, because of a tide table. You are still a little pleased about it.");
      b.push("Past the golden bears on the Klamath bridge, a blue man forty-nine feet tall stands in a car park with an axe and an ox. He talks.",
        "Behind him, a gondola into the canopy. Across the road, a gas station: LAST GAS FOR A WHILE.");
      return b;
    }` },
    choices: { 'Past the giant and south': ["As you pull out he turns his head, slowly, on a motor, and says hello to a family by the colours of their jackets. Somebody in the gift shop has a microphone and a window."] } },

  { id: 'pc_023', brief: { fn: `(s) => {
      const b = [];
      if (s.flags.rode_gondola) b.push("You have seen the tops of these trees from above the fog this morning.");
      b.push("Before the new road goes around the park, an exit: NEWTON B. DRURY SCENIC PARKWAY. The old highway, ten miles through the oldest trees.",
        "There are elk in there, a sign says. Do not approach the elk, another sign says.");
      return b;
    }` } },

  { id: 'pc_023p', brief: [
      "In a meadow off the old road, twenty elk lie folded in the grass like furniture. A bull stands watching the road.",
      "A man has got out of his car with his phone held up and is walking into the grass.",
      "It knows."
    ],
    choices: { 'Drive on slowly': ["The trees come right to the asphalt on both sides, and the light is green and moves when the wind moves the tops, three hundred feet above you."] } },

  { id: 'pc_024', brief: { fn: `(s) => {
      const b = [];
      if (s.flags.bull_charge) b.push("You are still listening for something behind you.");
      else if (s.flags.took_parkway) b.push("The old road comes back out onto the new one like walking out of a building into a car park.");
      b.push("Orick. Chainsaw carvings of bears and eagles and several Bigfoots, with their prices chalked on their chests.",
        "Outside one shop a woman has got one end of a redwood burl table onto her tailgate on her own. The other end is still on the ground.");
      return b;
    }` } },

  { id: 'pc_025', brief: { fn: `(s) => {
      const b = [];
      if (s.flags.carried_table) b.push("Your back knows exactly what you did in Orick.");
      if (s.flags.bunyan_warned) b.push("The trees did not sell any. He was right about that, the man inside the giant.");
      b.push("Trinidad. A pier, and on the bluff above it a small white lighthouse built for the people the sea kept.",
        "A gas station, the first since Klamath. Nobody comes to the window. After Eureka the road leaves the coast.");
      return b;
    }` } },

  { id: 'pc_026', brief: { fn: `(s) => {
      const b = ["Eureka. An Old Town of painted Victorians, and one green house with more turrets than a house strictly needs, built of redwood to show what redwood could do."];
      if (s.flags.wet_battery || s.flags.walked_battery) b.push("You think about the lighthouse keeper with the tide table on the kitchen wall.");
      b.push("South of town the highway leaves the coast. It has to.");
      return b;
    }` },
    choices: { 'South, inland': ["Below Cape Mendocino the shore goes up into mountains that come straight down into the sea, and the road goes round the back of them and does not see the ocean again for a hundred miles."] } },

  { id: 'pc_027', brief: [
      "An exit with a brown sign over it that has been photographed more than most people: AVENUE OF THE GIANTS.",
      "The old highway, through the biggest stand of old redwood left on earth. From the freeway you can see the trees. From the Avenue you are underneath them."
    ] },

  { id: 'pc_027a', brief: [
      "Under the trees the light changes, as if somebody had shut a door. Every car is doing twenty-five.",
      "At Myers Flat, a DRIVE-THRU TREE, ten dollars at a kiosk. A few miles on, a free grove with a loop trail."
    ],
    choices: {
      'Walk the grove': ["The tallest trees anybody has ever measured are in here somewhere, and the sign does not say exactly where, on purpose."],
      'Drive the rest of it without stopping': ["The road goes between the trunks in curves that were not designed so much as found."]
    } },

  { id: 'pc_028', brief: { fn: `(s) => {
      const b = [];
      if (s.flags.drove_thru_tree) b.push("There is still a smell of cut redwood in the car, or you think there is.");
      else if (s.flags.took_avenue) b.push("The Avenue comes back out onto the freeway, and the light opens up again, and you blink.");
      b.push("West of Redway a county road climbs into the mountains.", PC_SIGN.brown([['Shelter Cove', 21]]),
        "Twenty-one miles down to the only town on the Lost Coast. The road goes there and stops. The way back is the way there.");
      if (s.flags.asked_card) b.push("Nothing on the beach roads, a woman wrote in Cloverdale, five hundred miles ago.");
      b.push("Gas at the turn. Leggett is twenty-six miles south.");
      return b;
    }` } },

  { id: 'pc_sc', brief: [
      "The road tips over the top and goes down in switchbacks so steep you can smell the brakes, and the sea comes up at you all at once.",
      "Shelter Cove. A store, a boat launch, an airstrip with one small plane tied down. On the point, a small iron lighthouse, and a bench, and a man sitting on the bench.",
      "Three pickups and a van and your car in the car park. That is all."
    ],
    choices: { 'Walk over to the lighthouse': ["The lighthouse stood on a cliff at Cape Mendocino for a hundred years until the cliff began falling into the sea, and they lifted it off with a helicopter and brought it here."] } },

  { id: 'pc_scl', brief: [
      "He is sitting at one end of the bench with his arms crossed, looking out over the water. Boots with the dust of somewhere else on them.",
      "He does not look surprised when you sit down at the other end."
    ] },

  { id: 'pc_scs', brief: [
      "A general store: bait, milk, firewood, postcards. The woman behind the counter is doing a crossword with the radio on very quietly. It is the same station.",
      "Through the window: the point, the lighthouse, the bench."
    ] },

  { id: 'pc_scx', brief: { fn: `(s) => {
      const b = [];
      if (s.flags.cord_said_redway) b.push("Redway, he said. Not here. You'll make it.");
      else if (s.flags.cord_said_here) b.push("Here, he said. You won't make the top.");
      else if (s.flags.heard_cord_name) b.push("Cord. Never seen what he drives.");
      b.push("One pump, with a price someone had to bring down twenty-one miles of switchbacks in a tanker to justify.",
        "Twenty-one miles back up to Redway, where pumps cost what pumps cost.", "On the bench he is still sitting.");
      return b;
    }` } },

  { id: 'pc_028b', brief: { fn: `(s) => {
      const b = ["Twenty-one miles later the road puts you back at the stop sign in Redway, an hour and a half after it took you."];
      if (s.flags.met_cord_cove) b.push((s.flags.knows_cord_name ? "Cord, the woman in the store said. " : "") + "There was a man on a bench at the bottom with no car, and as far as you know he is still sitting there.");
      else if (s.flags.knows_cord_name) b.push("Cord, she said. You did not walk over to the bench.");
      b.push(s.flags.filled_cove ? "The gas at the turn costs a good deal less than the gas at the bottom." : "The gas station at the turn has the same price it had.");
      return b;
    }` } },

  { id: 'pc_029', brief: { fn: `(s) => {
      const b = [];
      if (s.flags.took_cove) b.push("Shelter Cove cost you forty-two miles, and there was somebody there.");
      if (s.flags.bought_postcard) b.push("The postcard is on the dash with the blank side up.");
      b.push("At Leggett, CA-1 turns off to the west, over the hill to the coast and then all the way down it to San Francisco, slowly.",
        "101 goes on inland, faster. Both of them end at the same bridge.", "It is three in the afternoon.");
      return b;
    }` },
    choices: { 'CA-1, over the hill to the coast': ["You have not been able to see the ocean from the road since Eureka. It has been twenty miles to your right the whole time, behind mountains nobody could build a road along. This is where they managed it."] } },

  { id: 'pc_i01', brief: [
      "101 south of Leggett is a corridor of trees at sixty.",
      "At Willits the highway goes round the town on a new bypass. If you take the exit, there is an arch over the main street."
    ],
    choices: {
      'Take the exit and drive under the arch': ["The arch used to stand over the main street in Reno and say THE BIGGEST LITTLE CITY IN THE WORLD. Reno got a new one and gave this one away, and somebody here reworked the letters to say WILLITS, GATEWAY TO THE REDWOODS."],
      'Stay on the bypass': ["The ocean is thirty miles west, over the mountains, and you would not know it."]
    } },

  { id: 'pc_i02', brief: { fn: `(s) => [
      ...(s.flags.saw_arch ? ["A second-hand arch from Reno, over a town the highway goes round. You keep coming back to it."] : []),
      "South of Willits, vineyards in rows so straight they look ruled. Ukiah. There is nothing wrong with any of it.",
      "You are making very good time."
    ]` },
    after: ["The light is getting long and gold and coming in low across the vines."] },

  { id: 'pc_i03', brief: ["By Santa Rosa the highway is six lanes, and the signs say San Francisco by name, with a smaller number under it than any you have seen in two days."],
    after: ["Off to the west the low hills go gold. Somewhere over there CA-1 is going along the cliffs in the last of the light, with whoever took it.", "You do not think about it for long. The traffic needs you."] },

  { id: 'pc_k02', brief: [
      "North of Fort Bragg there is a beach made of glass: fifty years of the town's rubbish, turned to pebbles by the surf.",
      "A sign asks you to leave the glass on the beach. Under it somebody has written: THERE IS LESS EVERY YEAR.",
      "A child at the waterline has a hand full of green. She is not putting it back."
    ],
    choices: { 'Walk down and leave it where it is': GLASS, 'Pocket a piece of glass': GLASS } },

  { id: 'pc_k03', brief: { fn: `(s) => [
      ...(s.flags.took_glass ? ["The glass is in your pocket. It is very small."] : []),
      "South of town a path climbs a staircase of old beaches, each step about a hundred thousand years older than the one below it.",
      "Fort Bragg is three miles away. It is the newest thing you can see from here."
    ]` },
    choices: { 'Read the board and go': ["On the first step there is grass and wind. On the second, redwoods. On the third the soil has been there so long it has nothing left in it, and the cypresses and pines are a hundred years old and come up to your waist."] } },

  { id: 'pc_k05', brief: [
      "Thirty miles of bluffs with the sea on the right, and the road does not hurry, and you cannot make it.",
      "Point Arena. It is seven o'clock. The sun has turned the sea to metal. Point Reyes is ninety miles.",
      "One pump working at the edge of town."
    ] },

  { id: 'pc_k06', brief: { fn: `(s) => {
      const b = ["On a terrace above a cove, a wooden stockade. Russians built it in 1812, out of redwood. The hours on the sign are over.", "The sun goes into the sea while you are reading."];
      if (!s.flags.met_cord_cove) b.push("There is one other person there, at the edge of the bluff with his arms crossed, looking at the water. Neither car in the pull-out is his, you somehow know.");
      return b;
    }` },
    choices: { 'On towards Jenner in the dark': METINI, 'Walk down to the cove in the dusk': METINI } },

  { id: 'pc_k07', brief: { fn: `(s) => {
      const b = [];
      if (s.flags.cord_said_stay) b.push("Stay the night, he said. It'll be calm.");
      else if (s.flags.cord_said_wind) b.push("Not tomorrow, he said. Wind.");
      b.push("Bodega Bay. Under the headland, a house with its porch light on, and along the porch rail, side by side, abalone shells the size of dinner plates.",
        "A man sits on the steps under the light with a mug.");
      return b;
    }` },
    choices: { 'On to Point Reyes Station': ["In the porch light the inside of each shell is every colour that oil makes on water."] } },

  { id: 'pc_k08', brief: { fn: `(s) => {
      const b = [];
      if (s.flags.got_shell) b.push("The shell is on the passenger seat.");
      else if (s.flags.passed_shells) b.push("You keep seeing the porch rail, and the light on the shells.");
      b.push("Point Reyes Station. A bakery, a feed barn, a saloon with its lights on, at the head of a bay that is the San Andreas Fault with the sea let into it.",
        "It is ten o'clock. San Francisco is thirty-eight miles. Out west, a lighthouse at the bottom of three hundred steps opens in the morning, if the wind allows.",
        "Rooms above the saloon. A quiet place to park by the green.");
      if (s.flags.cord_said_stay) b.push("Stay the night, he said. Go down in the morning.");
      else if (s.flags.cord_said_wind) b.push("Not tomorrow, he said.");
      return b;
    }` },
    after: ["Everything west of the bay is on a different plate of the earth, moving north. In 1906 it moved twenty-four feet in an afternoon."] },

  { id: 'pc_k09', brief: { fn: `(s) => [
      s.flags.stayed_prs_room ? "You wake over the saloon to the smell of the bakery across the street." : "You wake in the car by the green with the windows white, and across the street the bakery is opening.",
      "Fog in the valley, the hilltops in sun. The lighthouse opens at ten, if the wind allows.",
      "The city is thirty-eight miles. Or you could go out to the end of the land first."
    ]` } }
]);

// Second pass, same day: the pots outcome already ends on the smell of bait.
if (process.argv[2] === 'bait') require('./_apply.js')('routes/pacific-coast.js', [
  { name: 'pc_007b brief: money, not bait', from: `b.push("Your hands smell of bait and there is money in your pocket you did not have this morning.");`,
    to: `b.push("Your hands are cold, and there is money in your pocket you did not have this morning.");` }
]);
