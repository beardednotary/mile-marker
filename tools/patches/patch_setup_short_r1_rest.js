// 2027-01-01 — ?setup=short for the rest of Route 1 (Kingman to Albuquerque) and the stranding
// scene Routes 1-3 share. Same rules as patch_setup_short_r1.js: text only, original untouched.
const apply = require('./_apply.js');
const brief = require('./_brief.js');

// The Kingman and Roy's rooms: the room description moves from the night scene to the choice.
apply('mile-marker-v2.html', [
  { name: 'BUILD', from: "const BUILD = '2027-01-01.3';", to: "const BUILD = '2027-01-01.4';" },
  { name: 'Desert Wind room', from:
`        after: ["You take it because the sign says cheap, and cheap is a relative word when you are tired enough."] },`, to:
`        after: ["You take it because the sign says cheap, and cheap is a relative word when you are tired enough.", "The motel has been called the Desert Wind since 1961, according to the sign. The room smells like the last ten people who stayed here but the AC works and the lock catches."] },` },
  { name: "Roy's room", from:
`        after: ["The man behind the counter doesn't look up. Kingman can wait until morning."] },`, to:
`        after: ["The man behind the counter doesn't look up. Kingman can wait until morning.", "Roy's room is exactly what it costs. A bed, a window unit that works, a TV with four channels. The taxidermy on the office wall doesn't follow you back here. You checked."] },` }
]);

const BACK_SEAT = ["The back seat is exactly as comfortable as it looks."];

brief('mile-marker-v2.html', [
  { id: 'sw_007_kingman', choices: { 'Sleep in the car': BACK_SEAT, 'Buy gas, sleep in the car': BACK_SEAT } },
  { id: 'sw_007a', choices: { 'Sleep in the car': BACK_SEAT, 'Buy gas, sleep in the car': BACK_SEAT } },

  { id: 'sw_008', brief: { fn: `(s) => s.flags.slept_car
      ? ["Something taps the driver's side glass. Two taps. Patient.", "The dashboard clock reads 2:03. Someone is standing just outside the cone of the parking lot light."]
      : ["Somewhere around two in the morning, a knock at the door.", "Two knocks. Measured. Patient. You can't see who's at the door from this angle."]` } },

  { id: 'sw_008d', brief: { fn: `(s) => s.flags.slept_car
      ? ["A man stands near the front of your car with his back to you. Denim jacket, faded, a patch on the left shoulder.", "You blink. He's gone. The jacket is folded under the passenger-side wiper.", "In the morning it's still there."]
      : ["A man at your door with his back to the window. Denim jacket, faded, a patch on the left shoulder.", "Five minutes later he's gone. The jacket is folded over your door handle.", "In the morning it's still there."]` } },

  { id: 'sw_009', brief: { fn: `(s) => {
      const b = ["Morning. You put your bag in the back seat.", "Something is wrong."];
      if (s.flags.took_jacket) b.push("The jacket is gone from the back seat. You remember putting it there.");
      else if (s.flags.lost_in_the_night) {
        const took = s.taken || 0;
        b.push(took === 0 ? "Your wallet is on the gravel under the driver's door, open. There was nothing in it to take. Somebody checked anyway."
          : took >= 12 ? "Your wallet is on the gravel under the driver's door, open, twelve dollars lighter. Everything else is still in it."
          : "Your wallet is on the gravel under the driver's door, open and empty. Everything else is still in it.");
      }
      else b.push("Something small is missing. Something was taken in the night.");
      b.push("The office isn't open yet.");
      return b;
    }` } },

  { id: 'sw_0095_tire', brief: { fn: `(s) => {
      const b = ["Fifty miles out the car starts pulling right.", "Front passenger side, down to the rim. No nail. No glass. It's just flat."];
      if (s.flags.hitchhiker_picked_up) b.push("The valve cap is on the roof of the car. You don't remember checking the pressure in Needles.");
      return b;
    }` } },

  { id: 'sw_0095_cap', brief: { fn: `(s) => {
      const b = ["You can smell gas. The filler door is open and the cap is gone. The tether is still there, unbroken, with nothing on the end of it."];
      if (s.flags.hitchhiker_picked_up) b.push("You think about Needles. You can picture putting it back so clearly that you stop trusting the picture.");
      b.push("A hundred and ten miles of nothing to the rest area.");
      return b;
    }` } },

  { id: 'sw_0095_stop', brief: { fn: `(s) => {
      const b = ["Lights behind you. No siren. You were doing sixty-two.", "A county car. He takes your license back to his car and keeps it eleven minutes."];
      if (s.flags.elcamino_context_unlocked || s.flags.elcamino_approached) b.push("In the side mirror he's on the radio, holding your license up to the light.");
      b.push("Then he hands it through. 'You're fine.' He doesn't say what you're fine from.");
      return b;
    }` } },

  { id: 'sw_010', brief: { fn: `(s) => {
      const b = ["A rest stop. The El Camino is there. Of course it is.", "He's at a concrete picnic table with a paper map, folded wrong."];
      if (s.flags.elcamino_trusted && s.flags.stopped_on_cords_road) b.push("He looks up, and then past you, back down the road you came in on. He doesn't ask about it.");
      else if (s.flags.elcamino_trusted) b.push("He looks up like he was expecting you again.");
      else if (s.flags.elcamino_debt) b.push(s.flags.washed_hands ? "His eyes go to your hands first. They're clean. He looks a moment longer anyway." : "His eyes go to your hands first. Then your face. Like he's checking something.");
      else if (s.flags.took_jacket) b.push("He looks at you long enough that you become aware of what you're wearing.");
      else if (s.flags.found_note) b.push("His eyes go to your shirt pocket. Where the note is. Just for a second.");
      b.push("'You made it this far,' he says. It's not a question.");
      return b;
    }` } },

  { id: 'sw_0105', brief: { fn: `(s) => {
      const b = [];
      if (s.flags.drove_through_night) b.push("You don't remember deciding to keep driving. You remember yellow lines.");
      b.push("The road climbs into pines. Then the temperature gauge starts moving the wrong way. Not the fuel gauge. The other one.");
      if (s.flags.trucker_help) b.push("The trucker told you this grade eats cooling systems. Knowing doesn't help as much as it usually does.");
      if (s.flags.on_donut) b.push("The donut was rated for fifty. You have not been doing fifty.");
      b.push("There's a pullout ahead, traffic behind you, and a long grade still climbing.");
      return b;
    }` } },

  { id: 'sw_0105b', brief: [
      "The gauge rises, holds, then drops just enough to let you breathe.",
      "Flagstaff. A station at the bottom of the ramp with every light on and a price that reads like a misprint."
    ] },

  { id: 'sw_0105c', brief: [
      "On the frontage road the gauge settles.",
      "A station with the canopy lights on and nothing else. CASH INSIDE, says the pump, and inside is dark. The card reader has a green light on it."
    ] },

  { id: 'sw_0105_fail', brief: [
      "The gauge climbs into the red and stays there. Then a sound you have never heard before and immediately understand.",
      "Steam from under the hood. Semis shaking the car every few seconds."
    ] },

  { id: 'sw_0105d', brief: { fn: `(s) => {
      const b = s.flags.killed_ac
        ? ["You shut the AC off. The engine starts sounding better. You start sounding worse.", "At a turnout you get out, and the cold puts a hand flat on your chest."]
        : ["You get out while it cools. The cold puts a hand flat on your chest."];
      b.push("Then you notice the quiet.");
      if (s.flags.on_donut) b.push("The donut looks smaller than it did at three in the afternoon.");
      b.push("Three crosses are wired to the guardrail. The wire isn't rusted.");
      return b;
    }` },
    choices: {
      'Sit on the guardrail until it passes': ["Not silence. Silence has a sound to it. This has none at all, and your ears keep going out looking and coming back with nothing, over and over, the way your tongue goes to a missing tooth."],
      'Walk out past the end of the turnout': ["Not silence. Silence has a sound to it. This has none at all, and your ears keep going out looking and coming back with nothing, over and over, the way your tongue goes to a missing tooth."]
    } },

  { id: 'sw_0107', brief: { fn: `(s) => {
      const b = ["The land opens out flat and enormous, and at night you can't see any of it."];
      if (s.flags.on_donut) b.push("The donut hums at a different pitch than the other three.");
      b.push(SW_SIGN.paint(['TRADING POST', 'MOCCASINS &middot; ICE', '42 MILES'], { arrow: true }),
        "Twenty-two.",
        SW_SIGN.paint(['TRADING POST', 'MOCCASINS &middot; ICE', '22 MILES'], { arrow: true, worn: true }),
        "Then the exit, and the building. Dark. The pumps are gone. Not closed, gone.",
        "There is a light on around the back.");
      return b;
    }` } },

  { id: 'sw_011', brief: { fn: `(s) => {
      const b = ["New Mexico. Not dramatically different from Arizona. Just enough.", "Albuquerque is still a stretch. A couple of gas stations between here and the city limits."];
      if (s.flags.knows_cord_name) b.push("Watch the second one. That's what he said.");
      return b;
    }` },
    after: ["The air through the window has something in it that wasn't there before."] },

  { id: 'sw_011a', brief: { fn: `(s) => {
      const b = ["The first station is expensive but fine."];
      if (s.flags.owes_the_road) b.push("At the next pump a kid is feeding bills in one at a time. He stops at six because that's what there was.", "Pay the next one, the man said.");
      b.push("Albuquerque is close.");
      return b;
    }` } },

  { id: 'sw_011b', brief: { fn: `(s) => {
      const b = ["The second station is cheaper."];
      b.push(s.flags.knows_cord_name ? "The sign says one price. The pump charges a lower one. Posted wrong, like he said. Cord knew it." : "Your gut knew it. Sometimes that's enough.");
      if (s.flags.owes_the_road) b.push("At the next island a woman with two kids asleep in the back runs her card and it comes back declined.", "Pay the next one, the man said.");
      b.push("Albuquerque is close.");
      return b;
    }` } },

  { id: 'sw_011c', brief: [
      "The second station is closed off: a sheriff's car across the entrance, a deputy waving you past.",
      "In the mirror, two people stand well back from something on the concrete.",
      "A mile on you do the math. It's close. Very close."
    ] },

  { id: 'strand_1', brief: [
      "The engine doesn't announce it. It just stops pulling.",
      "You wait on the shoulder until a truck pulls over. The driver has a can in the back.",
      "'Twenty-five,' he says. 'For the can and the trouble.'"
    ] }
]);
