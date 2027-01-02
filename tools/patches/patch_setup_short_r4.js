// 2027-01-01 — ?setup=short for Route 4 (Hi-Line). Text only; the original text is what plays
// without the flag. Edits routes/src-hi-line/*; run `node tools/build_hi_line.js` after.
// This road is built on staying put (a fill, a look, a word with somebody), so most of what
// moved goes on the choice that leaves, or on the look it belongs to, never on the scene's own
// `after`, which would show under every fill as well. Scenes whose choices all move on can use it.
// Left as written: hl_020a (Bear Paw, only if you drive down to it), hl_070 and hl_071 (the pass
// and the man at the top: the end of four roads, and everybody gets there).
const brief = require('./_brief.js');
const F = (n) => 'routes/src-hi-line/' + n + '.js';

// The gates (hl_006, hl_016, hl_026): what is past the arm goes on the choice that goes past it.
const AROUND_006 = ["It is eight feet deep and moving at fifty miles an hour, like a river you could drown in standing up."];
const AROUND_016 = ["There is a hawk in the blue above the wall. Underneath it, fifty feet deep, the snow of the whole county is travelling east."];

brief(F('00-head'), [
  { id: 'hl_strand_1', brief: { fn: `(s) => {
      const b = ["The engine does not announce it. It just stops pulling. You get it onto the shoulder, and then there is the wind, which is the only thing running now."];
      b.push(s.flags.winter_kit
        ? "The candle in the coffee can is in the trunk with the blanket. You get both. One candle in a closed car is an astonishing thing."
        : "You put on everything you own. It is not a great deal.");
      b.push("A grain truck goes by eastbound and its brake lights come on. Out here they stop. It is not kindness, exactly. It is arithmetic: next time it is them.",
        "He backs up a quarter of a mile with a can strapped behind the cab. 'Thirty,' he says, through two inches of window. 'It's a long way to more.'");
      return b;
    }` } }
]);

brief(F('10-fargo-minot'), [
  { id: 'hl_001', brief: { fn: `(s) => {
      const b = ["The bank across the frontage road does the time and then the temperature.",
        HL_SIGN.led('6:41', '&minus;22&deg;F'),
        "Every car in the lot is plugged into a post by an orange cord. At this temperature a car that was not plugged in overnight is a piece of furniture.",
        "You unplug yours. It turns over like it is thinking about the question, then catches."];
      if (s.flags.winter_kit) b.push("The winter kit is in the trunk where you put it in October. You checked it last night.");
      b.push("North first, up the interstate. Then west. The map does not put a number on west.");
      return b;
    }` },
    choices: { 'North on 29': { fn: `(s) => {
      const b = ["You do not turn it off again. Nobody up here does, unless they have to."], rides = hlRides(s);
      if (rides.length) {
        b.push("You take stock of the car while it warms, because it takes eleven minutes to warm.");
        rides.forEach(r => b.push(r));
        b.push(rides.length >= 3
          ? "Three roads' worth. You did not set out to collect anything. It is just what was in your hands each time you stopped."
          : "You did not set out to collect anything. It is just what was in your hands when you stopped.");
      } else b.push("The car is clean. Nothing on the dash, nothing in the door pockets. You notice that, this morning, for some reason.");
      b.push("The exhaust from forty idling cars stands straight up in the dark behind you and does not move.");
      return b;
    }` } } },

  { id: 'hl_002', brief: [
      "The interstate goes up the middle of the flattest ground on the continent like a line ruled on a table. Snow is moving across the road at ankle height, in ropes, from the left.",
      "Ahead on the right there is a pickup in the ditch, nose down, lights on, and a man beside it in coveralls with his hands in his armpits."
    ],
    after: ["Sun dogs, either side of the sun. The light comes up pink over forty miles of nothing, and for about six minutes it is the most beautiful place you have ever been cold."],
    choices: { 'Keep your speed': [
      "The valley is not a valley. It is the bottom of a lake that drained ten thousand years ago. The river is a mile east, under ice, in a line of bare trees, and it runs north: everything that falls here goes to Hudson Bay."
    ] } },

  { id: 'hl_003', brief: { fn: `(s) => {
      const b = [];
      if (s.flags.stopped_ditch) b.push("Your left hand is still cold from two inches of open window forty miles ago. You hold it over the vent.");
      b.push("Grand Forks. At the top of the ramp the sign for the road west has one town on it.",
        HL_SIGN.green([['Devils Lake']], 'WEST 2'),
        "No number after it. Every green sign you have ever driven under has had a number, and this one has a strip of bare aluminium where the number would go.");
      if (hlBeen(s, 'coast')) b.push("The last road told you how far every single time. You had not thought you would miss that.");
      return b;
    }` },
    choices: { 'West on 2': [
      "On the way out of town there is a marker on a pole for the year the river came over its dikes and took downtown. The marker is over your head.",
      "West of town there is an air base, and then there is not anything, and the road goes into the not anything without changing width."
    ] } },

  { id: 'hl_004', brief: [
      "Lakota: an elevator, a water tower, and a cafe on the highway with nine pickups nosed up to it, all running, all empty.",
      "Inside the door there is a board of nails hung with caps and scarves and mitts that people have left behind over a number of winters. Your gloves are the kind you buy at a gas station in a place where gloves are a formality."
    ],
    after: ["Every town out here comes up like that: the elevator first, fifteen miles off, standing up out of the flat like a tooth. You are going to spend this whole road arriving."] },

  { id: 'hl_005', brief: { fn: `(s) => {
      const b = [];
      if (s.flags.got_mitts) b.push("The mitts are on the dash over the defrost vent. You have had them on twice already, to see.");
      b.push("The road comes into Devils Lake on a causeway, with ice on both sides. Beside it the old road, ten feet lower, goes down into the ice like a boat ramp.",
        "Out past a silo standing in the lake there is a town: a hundred little houses on runners, set out in streets on the ice, with smoke coming out of the stovepipes. There is a road ploughed out to it from the landing.");
      return b;
    }` },
    choices: (() => {
      const lake = ["The lake has no outlet. Whatever falls in this basin comes here and stays, and for thirty years more has come than has left. It has taken farms. It has taken a church. They have raised this road three times."];
      return { 'Drive out on the ice': lake, 'West, to the edge of town': lake };
    })() },

  { id: 'hl_005a', brief: [
      "The road across the ice is ploughed as wide as a county road. Under it is forty feet of water and, further down, somebody's farm.",
      "Outside the fourth fish house a man is drilling a line of holes with a power auger, and there are a lot more holes marked out in spray paint than one man would want to drill. He lets the auger wind down and looks at your car, on his lake, with those plates."
    ],
    choices: { 'Turn around and go back to the road': ["The fish houses have names painted on them and numbers, like a street. Some have satellite dishes. One has a wreath."] } },

  { id: 'hl_006', brief: { fn: `(s) => {
      const shut = hlStorm() === 0, b = [];
      if (s.flags.worked_ice) b.push("Your forearms are still buzzing from the auger and you smell of perch.");
      else if (s.flags.turned_at_ice) b.push("You can still hear the sound the ice made. It was a perfectly safe sound. Everybody says so.");
      b.push("At the west edge of town there is a steel gate beside the highway: a long red-and-white arm, like a railroad crossing's, as long as the road is wide. Every town on this highway has one at each end. You had taken them for something to do with trains.");
      if (shut) b.push("This one is down.",
        HL_SIGN.closed('NO TRAVEL &middot; GROUND BLIZZARD'),
        "Past it the highway goes two hundred yards and then into white. The sky overhead is blue. It is not snowing. It is the snow already on the ground, picked up and carried sideways.",
        s.flags.storm_told ? "He told you. Be on the right side of it or be in town. You are in town."
          : "Nobody told you. Somebody would have, if you had stopped anywhere long enough to be told.",
        "Four cars are waiting at the arm. Behind you there is a cafe with a full lot. On the far side a county plow sits with its blade up and its lights going.");
      else b.push("This one is up, bolted back against the post.",
        s.flags.storm_told ? "Not here, then. It is going to blow somewhere further on." : "You drive under where it would be.");
      return b;
    }` },
    choices: {
      'Go around the gate': AROUND_006,
      'West': ["It is a clear cold afternoon with the wind at your left shoulder."]
    } },

  { id: 'hl_007', brief: { fn: `(s) => {
      const b = [];
      if (s.flags.ditched_blizzard) b.push("You went around the gate, and the road took the car away from you for a while and then gave it back. Your hands have not finished shaking.");
      else if (s.flags.lost_plow) b.push("You keep checking the mirror for tail lights. There is nothing to follow now, and you keep checking.");
      else if (s.flags.followed_plow) b.push("For an hour your whole world was two red lights and a strobe. You keep looking for something to follow.");
      else if (s.flags.waited_gate) b.push("The afternoon is three hours shorter than it was meant to be, and the sun is already low and orange in the windscreen.");
      b.push("At Rugby, in the car park of a Mexican restaurant, there is a stone cairn about fifteen feet high with a sign on it.",
        HL_SIGN.white(['GEOGRAPHICAL CENTER', 'OF NORTH AMERICA', 'RUGBY, N.D.']),
        "Across the highway there is a brick depot with a light on.");
      return b;
    }` },
    choices: {
      'Get out and stand at the centre': [
        "This is the middle. Halfway between the oceans, halfway between the Arctic and the Gulf.",
        "A smaller sign beside it, put up later by somebody conscientious, explains that the actual centre is some miles from here, or a hundred and something, by the newer figures. The cairn was moved once, to widen the road.",
        "So this is where they agreed to put the middle: a pile of fieldstone in a parking lot, at twenty below, with nobody else looking at it."
      ],
      'West': { fn: `(s) => s.flags.stood_centre ? [] : ["This is the middle, the sign says. As far as you can get on this continent from anywhere the water goes. Nobody else is looking at it."]` }
    } },

  { id: 'hl_008', brief: { fn: `(s) => {
      const b = ["The sun goes down in the windscreen. Out here it does not set so much as land.",
        "In the last of it you start to see them. A square of chain-link in a stubble field, a quarter mile off the highway, with a concrete slab inside it, a couple of white poles and a light. Then another one, eight miles on.",
        "The gravel road to the next one comes down to the highway at a cattle guard, a hundred yards ahead."];
      if (s.flags.took_timetable) b.push("The timetable on the seat says the train went through here at twenty to six this morning. Everybody on it was asleep.");
      return b;
    }` },
    choices: { 'Keep driving': ["There is no sign on the highway. Everybody out here knows what is under the slab and has known since they were children, and they farm around it. The wheat goes right up to the wire."] } }
]);

brief(F('20-minot-glasgow'), [
  { id: 'hl_009', brief: { fn: `(s) => {
      const b = ["Minot is a strip of motels and pickup dealers with the river valley falling away behind it.",
        HL_SIGN.led('7:12', '&minus;27&deg;F'),
        "It has dropped five degrees since Fargo and the wind has not stopped once."];
      if (s.flags.was_watched) b.push("You look in the mirror as you pull in. There is no white pickup. You look again in the motel lot.");
      else if (s.flags.saw_silo) b.push("Somewhere back there in the dark, a fenced square with a light on a pole, and the wheat going right up to the wire.");
      b.push("Every motel lot has a row of posts with outlets. A room comes with a post. The car spends the night on a cord or it spends the night running. Those are the two ways.");
      return b;
    }` },
    choices: { 'Keep going, tonight, to Williston': ["On the way out there is a billboard that asks WHY NOT MINOT? Everybody in the state knows the rest of it. Freezin's the reason. They say it fondly."] } },

  { id: 'hl_010', brief: { fn: `(s) => {
      const b = [];
      if (s.flags.shovelled) b.push("You wake in a room you shovelled for, with your shoulders reminding you.");
      else if (s.flags.slept_room_minot) b.push("You wake under four blankets with the heater ticking. It takes a moment to work out what state this is.");
      else b.push("You wake in the driver's seat with your neck wrong and frost ferns on the inside of every window. The engine ran all night to keep a parking place warm.");
      b.push(s.flags.slept_room_minot
        ? "The car has frost on the hood everywhere except a dark patch over the engine the size of a dinner plate. That is the block heater. It starts on the first turn."
        : "Two of the pickups that were not plugged in last night have their hoods up, and a man is going from one to the other with a set of cables, patiently, like a doctor.");
      b.push(HL_SIGN.led('7:40', '&minus;31&deg;F'),
        "West of here the land stops being flat and starts to roll, and there is oil under it.");
      return b;
    }` } },

  { id: 'hl_011', brief: [
      "The first pump jack is a mile off the road, nodding. On the next rise there are four, and beside them a steel pipe twenty feet tall with a flame on top of it the size of a house.",
      "The road is full now: water trucks, sand trucks, crude tankers, nose to tail in both directions at seventy, and the asphalt under them broken into plates. Stanley has a station with a line at the pumps."
    ],
    choices: (() => {
      const gas = ["The flame burns in broad daylight. It burns all the time. It is the gas that comes up with the oil, which there is no pipe to carry and nobody will pay to truck, so they light it. From space this part of North Dakota is brighter than Minneapolis."];
      return { 'Wait in the line and fill up': gas, 'Stay in the traffic': gas };
    })() },

  { id: 'hl_012', brief: { fn: `(s) => {
      const b = [];
      if (s.flags.drove_night_nd) b.push("You slept four hours in a truck stop lot among two hundred idling diesels, and woke when the sun came through frost.");
      else if (s.flags.watched_flare) b.push("One side of your face is still warm from the flare. The other side has not forgiven you.");
      b.push("Williston looks like a town built in a hurry by people who were not planning to stay. Everything costs a third more than it did in Minot.");
      if (hlBeen(s, 'coast')) b.push("You have paid this tax before, on a coast, for the view. Here it is for the oil, and there is no view.");
      b.push("At the truck stop a man in a hi-vis coat is standing beside a flatbed loaded with boxes, with the particular face of somebody whose help did not show up.");
      return b;
    }` },
    choices: { 'West, to the state line': ["Williston was a farm town, and then for some years it was the fastest-growing place in the country.", "On the edge of town, where there were sugar beets, there are man camps: rows of white trailers behind chain-link, with a gate and a guard."] } },

  { id: 'hl_012n', brief: { fn: `(s) => {
      const b = [];
      if (s.flags.night_scare) b.push("Your hands are still doing something on their own, a small fast shake, from the doe.");
      b.push("At night the oil patch is on fire. Every rise for forty miles has a flame standing on it, and the underside of the cloud is orange, like the sky over a city, and there is no city.",
        "The one thing lit in Williston is a row of pumps under a canopy with no building behind them, just a card reader on a post.",
        HL_SIGN.white(['CARDTROL', '24 HR &middot; CARD ONLY', 'NO ATTENDANT']));
      return b;
    }` } },

  { id: 'hl_013', brief: { fn: `(s) => {
      const b = [];
      if (s.flags.worked_patch) b.push("Your back is letting you know about a hundred and ten boxes of valve fittings.");
      b.push("The sign for Montana is brown and wooden, and somebody shot it, twice, some time ago. It is an hour earlier here. You leave the clock wrong.",
        "And then, on the shoulder, on the right: a white steel cross on a red post, about three feet high. No name on it. Then nothing for six miles. Then two together.",
        "Montana marks the places. One cross for each person, where it happened.");
      return b;
    }` },
    after: { fn: `(s) => {
      const b = [];
      if (s.carried && s.carried.saw_turnout)
        b.push("You have stood at crosses before, at a turnout on a grade in Arizona. Those were somebody's own. These are the state's, kept up by the Legion since the fifties, and they are all the same size.");
      else if (s.carried && (s.carried.took_photograph || s.carried.took_other_photo))
        b.push("The photograph in your visor has a guardrail in it with three things wired to the rail. This is the official version of that.");
      b.push("You start counting them without deciding to. Everybody does.",
        "The oil stopped at the line as if it had been told. The road is empty again, two lanes and the railroad, and the river somewhere to the south under ice. That is the Missouri. You are going to be beside it for two hundred miles, driving up it while it goes down.");
      if (hlBeen(s, 'south')) b.push("It goes to Memphis. You have stood beside this same water, a long way down it, when it was brown and a mile wide and warm.");
      return b;
    }` } },

  { id: 'hl_014', brief: { fn: `(s) => {
      const b = [];
      if (s.flags.stopped_crosses) b.push("Eleven, since the line. You have not been trying to keep count and you know the number exactly.");
      b.push("The reservation starts without a gate: a sign with the names of the two nations on it, Assiniboine and Sioux, and the same highway.",
        "Poplar has a gas station with two pumps and an index card taped inside the glass of the door.",
        HL_SIGN.card(['NEXT GAS<br>WOLF POINT 22 MI', 'AFTER 6 PM<br>CARDS ONLY'], 'WE MEAN IT'));
      if (s.carried && s.carried.asked_card)
        b.push("You have read this card before. Not this one. One in Oregon, in a different hand, with a last line added later in a different pen.");
      else if (hlBeen(s, 'coast'))
        b.push("There was a card like this in a door in Oregon. You drove past that one without asking.");
      else b.push("Somebody added the last line afterwards. The pen is different.");
      return b;
    }` } },

  { id: 'hl_015', brief: [
      "Wolf Point is full today. Every street near the high school is parked solid, engines running, and there is a banner on the gym: the district tournament.",
      "You can hear the crowd from the highway with the windows up, a noise that goes up, hangs, and comes down all at once. Admission is at a card table inside the door."
    ],
    choices: { 'Pay and go in for a quarter': ["Eight teams, boys and girls, games from nine in the morning until they are done."] } },

  { id: 'hl_016', brief: { fn: `(s) => {
      const shut = hlStorm() === 1, b = [];
      if (s.flags.saw_game) b.push("Your ears are still ringing from the gym. Out here there is only the wind, and it sounds thin after that.");
      b.push("The gate at the west end of Wolf Point stands beside the highway, where the last house is.");
      if (shut) b.push("It is down.",
        HL_SIGN.closed('NO TRAVEL &middot; GROUND BLIZZARD'),
        "Past it the road runs a quarter of a mile along the bench and goes into a white wall as flat-fronted as the side of a building. Above the wall the sky is blue.",
        s.flags.storm_told ? "You were told. That does not open it." : "Nobody told you. You did not stop anywhere long enough to be told.",
        "A stock truck and two cars are waiting. On the far side of the arm a state plow is parked with its wing up. Back in town the gym is still going.");
      else b.push("It is up, and past it the road goes out along the bench above the river as clear as a ruled line.",
        s.flags.storm_told ? "Not this one. Not today." : "You drive through the place where it would be.");
      return b;
    }` },
    choices: { 'Go around the gate': AROUND_016 } },

  { id: 'hl_017', brief: { fn: `(s) => {
      const b = [];
      if (s.flags.ditched_blizzard) b.push("You went round a gate into a ground blizzard and somebody had to come and get you out of the field. You are driving like a person carrying a full glass.");
      else if (s.flags.lost_plow) b.push("For an hour back there you were parked in a highway lane inside a cloud. You are holding the wheel too hard.");
      else if (hlStorm() === 1 && s.flags.followed_plow) b.push("You came through the white behind a plow, close enough to read its mud flaps.");
      b.push("A newspaper once worked out that this was the town in the lower forty-eight furthest from everything. The town thought about being offended, and then put it on the sign.",
        HL_SIGN.white(['WELCOME TO THE', 'MIDDLE OF NOWHERE', 'GLASGOW, MONTANA']),
        "You have been driving towards that word for two days. Here it is, and it says middle.",
        "An elevator with grain trucks at the scale. A bar on Front Street. A station on the highway.");
      return b;
    }` },
    choices: { 'West. It is only the middle.': ["Glasgow was named by a railroad man who spun a globe and put his finger on it. So were most of the towns on this line. Malta. Havre. Harlem. Zurich. Inverness. Kremlin. There is hardly a place between here and the mountains that is named for itself."] } }
]);

// hl_018, the buffalo stone: the history is for whoever stops at the fence.
const STONE = { fn: `(s) => {
      const b = ["It sat on a ridge above the river with others like it, and from a distance they looked like a herd resting. The people who lived here did not pass that ridge without stopping. In 1967 the highway department moved it. It has been here, in a shed, at a junction, since the eighties.",
        "The state asked the tribes what they thought of where it sits. They said, in different words, that it is not comfortable there. And that it is powerful anyway."];
      if (s.flags.stood_centre && s.carried && s.carried.took_cove)
        b.push("A lighthouse flown in by helicopter. The middle of a continent, shifted to widen a road. Now this. You have started to notice how many things on these roads are not standing where they stood.");
      else if (s.flags.stood_centre)
        b.push("The cairn at Rugby was moved to widen a road, too. Things out here get put where the highway can use them.");
      if (s.carried && s.carried.took_glass)
        b.push("There is a piece of blue glass in a coat pocket somewhere that a sign on a beach asked you to leave. There is no sign here. Nobody is asking anything. That turns out to be harder.");
      return b;
    }` };

brief(F('30-glasgow-cutbank'), [
  { id: 'hl_018', brief: { fn: `(s) => {
      const b = [];
      if (s.flags.got_scale_ticket) b.push("There is wheat dust in the seams of your coat. It will be there for the rest of the coat's life.");
      else if (s.flags.saw_matches) b.push("From here it is everything else that is a long way off. You keep turning that over.");
      b.push("At a junction with nothing at it there is an open-fronted shed, and under its roof a grey boulder the shape of a buffalo lying down. Somebody a very long time ago cut the ribs into it, and the horns, and the line of the back.",
        "On the stone and on the ground in front of it there is tobacco, and coins, and strips of coloured cloth tied to the fence.",
        "A mile down the side road there is steam coming up out of the snow: a hot spring, with a hand-painted price.");
      return b;
    }` },
    choices: {
      'Leave something': STONE,
      'Stand at the fence and leave nothing': STONE,
      'West': ["The road follows the Milk River now, which is the colour its name says in summer and is a strip of ice in a strip of willows today."]
    } },

  { id: 'hl_019', brief: { fn: `(s) => {
      const b = [];
      if (s.flags.soaked_spring) b.push("Your hair thaws in the car and runs down your neck. You do not mind at all.");
      else if (s.flags.left_offering) b.push("There is a coin of yours on the ground in a shed twenty-seven miles back. It was not much. It is not nothing.");
      b.push("Malta. Named off a globe, for an island in a warm sea. The tracks run through the middle of it beside the highway, as they have since Grand Forks.",
        "At the crossing in the middle of town the lights are going and the arms are down, and from the east something is coming that is not a freight.");
      return b;
    }` },
    choices: { 'Wait at the arms and watch it go through': ["You have stopped seeing the railroad. Freight trains two miles long have passed you all the way across, coal and grain and containers stacked two high, and you have stopped counting those as well."] } },

  { id: 'hl_020', brief: { fn: `(s) => {
      const b = [];
      if (s.flags.saw_train) b.push("Somewhere ahead of you now, already past Havre, a woman is finishing her dinner at sixty miles an hour.");
      b.push("Chinook is named for a warm wind off the mountains that comes in the dead of winter and takes the temperature up forty degrees in an afternoon. There is not one today.",
        "In the middle of town a brown sign points south, down a county road, towards a low blue line of mountains.",
        HL_SIGN.brown(['BEAR PAW BATTLEFIELD', '16 MILES']),
        "Havre is twenty-one miles west, and it will be dark before you get there either way.");
      return b;
    }` },
    choices: { 'West to Havre': ["People here talk about the chinook the way people elsewhere talk about a relative with money."] } },

  { id: 'hl_021', brief: { fn: `(s) => {
      const b = [];
      if (s.flags.walked_bearpaw) b.push("You drove back up from the coulee in the dark with the heater on high and did not turn the radio on.");
      else if (s.flags.went_bearpaw) b.push("Sixteen miles back to the highway in the dusk. Forty miles, they were short by. You did the sixteen in twenty minutes.");
      b.push("Havre. The rail yards run for two miles along the highway under sodium lights, with engines idling in rows.",
        HL_SIGN.led('6:55', '&minus;24&deg;F'),
        "The motel has the posts. Nine cars in the lot, nine orange cords.",
        "The ninth is at the far end under a foot of snow that has not been touched. It is long and low, and it is not quite a car: a car in front, and behind the cab an open bed with a drift in it.");
      if (hlBeen(s, 'southwest'))
        b.push("There is primer on the passenger door. There is a crack in the windshield that has been there long enough to stop spreading. You know the car before you have got as far as wondering.");
      else if (s.carried && (s.carried.knows_cord_name || s.carried.met_cord_cove))
        b.push("A woman in a store on the Lost Coast once told you she had never seen what he drives. You do not know why you think of that now.");
      else
        b.push("An El Camino, somebody would call it. Primer on the passenger door. A crack in the windshield. You look at it for longer than a parked car calls for.");
      b.push("Somebody has plugged it in. Where the plug goes into the outlet the snow has been brushed away, recently, by a hand.");
      return b;
    }` },
    choices: { 'Go down the stairs on First Street': ["They say Havre to rhyme with cadaver. The old downtown burned in 1904 and was rebuilt on top of itself, and there is still a street of shops underneath the street."] } },

  { id: 'hl_022', brief: { fn: `(s) => {
      const b = [];
      if (s.flags.slept_under_havre) b.push("You come up the stair onto First Street at seven with wood smoke in your coat.");
      else if (s.flags.slept_post_havre) b.push("You take the blanket back to the laundry room, folded. The car starts on the first turn, with every drop of fuel it had last night.");
      else if (s.flags.slept_room_havre) b.push("You wake to the heater ticking and go to the gap in the curtain before you have decided to.");
      else b.push("You wake stiff, with frost ferns on the glass, among the locomotives.");
      b.push("The motel lot has eight cars in it.",
        "By the ninth post there is a clean dark rectangle of pavement the size of a long low car, walled round with snow, like a mould that something has been lifted out of.",
        "No tracks. The cord is coiled and hung on the post, the way you would leave it for the next person.");
      if (s.flags.clerk_told) b.push("He'll want it to start when he comes back for it, the clerk said. It started.");
      b.push(HL_SIGN.led('7:05', '&minus;29&deg;F'));
      return b;
    }` },
    choices: { 'West': ["West of Havre the towns get smaller and further apart, and at some point today there will be mountains."] } },

  { id: 'hl_023', brief: { fn: `(s) => {
      const b = ["Kremlin. Gildford. Hingham. An elevator and a dozen houses every eight miles, because that is how far a farmer could haul a wagon of wheat and get home the same day. Rudyard has a sign of its own.",
        HL_SIGN.white(['RUDYARD', '596 NICE PEOPLE', '&amp; 1 OLD SORE HEAD']),
        "A mile past the sign there is a car on the shoulder with its hazards going. Somebody is in it. The windows are fogged."];
      if (s.flags.owes_the_road || (s.carried && s.carried.owes_the_road))
        b.push("Pay the next one. You were told that once on a shoulder, by a man who was already leaving.");
      return b;
    }` },
    after: ["To the north, standing up out of the plain by themselves, there are three blue buttes with snow on them: the first thing taller than a grain elevator you have seen in seven hundred miles."],
    choices: { 'Keep your speed': ["There are not five hundred and ninety-six people in Rudyard and there have not been for a long time. Nobody has changed the number. The sore head is an elected position. They hold a vote."] } },

  { id: 'hl_024', brief: { fn: `(s) => {
      const b = [];
      if (s.flags.helped_shoulder) b.push("Your knuckles are split from the battery clamps. You would do the same, she said. You have been thinking about who taught you that.");
      else if (s.flags.passed_shoulder) b.push("Somebody will have stopped by now. A grain truck was already slowing. You have told yourself that twice.");
      b.push("Shelby, where an interstate comes down from Canada and crosses your road and goes on south without stopping.",
        "In 1923 this town paid Jack Dempsey three hundred thousand dollars to fight here. Seven thousand people paid to watch. Four banks failed inside a month. There is a sign about it. They are rather proud.");
      if (hlBeen(s, 'south'))
        b.push("There is a weather report on the radio for Shelby. You once listened to one for Shelby County, Tennessee. You wait to hear which this is. He does not say.");
      return b;
    }` },
    choices: { 'West': ["The arena was built for forty thousand. The rest climbed the fence.", "West, the plain tilts up. Wind turbines, hundreds, all facing the way you are going."] } },

  { id: 'hl_025', brief: [
      "In front of a motel in Cut Bank there is a concrete penguin twenty-seven feet tall.",
      "<div class='rs-wrap'><div class='rs sign rs-white'><div class='rs-big'>WELCOME TO CUT BANK</div><div class='rs-small'>COLDEST SPOT</div><div class='rs-small'>IN THE NATION</div></div></div>",
      "Past the town, the mountains. An hour ago they were a line of white teeth along the bottom of the sky. Now they are a wall, with no foothills at all.",
      "Seven hundred and seventy miles of flat, and then that."
    ],
    choices: { 'West, at the wall': ["The penguin used to talk. The man who built it sold the motel and moved to Texas, and it has not said anything since."] } },

  { id: 'hl_026', brief: { fn: `(s) => {
      const shut = hlStorm() === 2;
      const b = ["The last gate on this road is at the west edge of Cut Bank, where the reservation begins and the land starts to climb."];
      if (shut) b.push("It is down.",
        HL_SIGN.closed('SEVERE CROSSWIND &middot; BLOWING SNOW'),
        "The wind comes off the mountain front as if somebody had opened a door, sixty and seventy miles an hour, carrying the snow off thirty miles of prairie in a sheet four feet deep. You can see the mountains over the top of it. You cannot see the road.",
        "A semi is parked at the arm with its trailer rocking. The driver is on the lee side of it, smoking.",
        s.flags.storm_told ? "You were told it would be here. Here it is." : "Nobody told you. Nobody had the chance.");
      else b.push("It is up. The wind is from the left and strong enough that you are steering against it, but the road is black and dry all the way to the mountains.",
        s.flags.storm_told ? "Not this one, either. The storm was somewhere behind you." : "You drive under where it would be.");
      return b;
    }` },
    choices: { 'Go when the trucker goes, tucked in behind his trailer': ["He has the look of a man who has put a trailer on its side once and learned from it."] } }
]);

brief(F('40-browning-divide'), [
  { id: 'hl_027', brief: { fn: `(s) => {
      const b = [];
      if (s.flags.ditched_blizzard) b.push("You went round the last gate and the wind took the car, and you were got out of it by people who did not ask why. You have not got much left to be frightened with.");
      else if (s.flags.lost_plow) b.push("Your forearms ache from thirty-four miles of holding the wheel a quarter turn into the wind.");
      b.push("Browning, the capital of the Blackfeet Nation. Every sign in town leans east.",
        "The station on the highway is the last pump. Past here the road goes up over the pass, and there is nothing on the pass at all.");
      if ((s.stats.tank || 0) < 30)
        b.push("The needle is a long way down. It is twenty-three miles to the top, climbing, into the wind. You could make it on what you have, with nothing to spare.");
      b.push("Across the lot a man on his own is trying to tarp a load of fence posts, and the wind takes the tarp every time he gets a corner down.");
      return b;
    }` },
    choices: {
      'Take the other end of the tarp': ["In January of 1916 it was forty-four degrees here at noon one day and fifty-six below at noon the next. There is no sign about it. It is just a thing that happened one Tuesday."],
      'West, up': ["The mountains behind the town are the Blackfeet's. The Backbone of the World, the name is, in translation. From here you can see why nobody felt the need for a second name."]
    } },

  { id: 'hl_028', brief: { fn: `(s) => {
      const b = [];
      if (s.flags.held_tarp) b.push("There's a lot of people sitting up there who thought they had enough. You look at the needle. " + ((s.stats.tank || 0) >= 45 ? "It is all right. You made sure of it." : "It is what it is now."));
      b.push("East Glacier is a summer town. Today every building on the main street has plywood over its windows, and the pumps at the one station have plastic bags tied over the handles.",
        "The depot across the road is a log building, dark, with a notice in the door.",
        HL_SIGN.white(['STATION CLOSED', 'TRAINS STOP AT BROWNING', 'UNTIL SPRING']));
      if (s.flags.took_timetable)
        b.push("The timetable has a small dagger printed beside this town's name, and at the bottom of the page, in very small type, what the dagger means.");
      b.push("Behind the depot, at the end of a lawn four feet under, there is the lodge: enormous, and empty until June. Above the town the road goes into the trees and starts up.");
      return b;
    }` },
    choices: {
      'Walk up the lawn and look in at the trees': ["The railroad built it in 1913 out of fir trees eight hundred years old, sixty of them, forty feet tall, with the bark still on, standing in rows in the lobby like a forest somebody brought indoors."],
      'Up': ["The road and the railroad go up the creek together towards a gap in the wall that from here does not look like a gap."]
    } }
]);
