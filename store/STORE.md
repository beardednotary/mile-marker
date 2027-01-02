# Mile Marker — shipping it

Everything needed to get the game from this repo into the App Store and Google Play.
Written 2026-11-13, updated 2026-11-24 (one $2.99 unlock; iOS built on Codemagic) against build `2026-11-24.1`, Capacitor 8.6, RevenueCat Capacitor 14.1.

---

## 1. What is here

| Path | What it is |
|---|---|
| `mile-marker-v2.html`, `routes/*.js` | The game. Still the only thing you edit to change the game. |
| `app/native-bridge.js` | The native side: saves copied to the phone's own storage, purchases through RevenueCat. Defines `window.MMNative`; the game looks for nothing else. |
| `app/store-config.json` | The two RevenueCat public SDK keys. **Empty until you paste them in.** |
| `tools/build_www.js` | Makes `www/` — the game with fonts bundled (works offline) and the bridge loaded. |
| `tools/make_icons.js` | Draws the stand-in icon and splash into `assets/`. |
| `assets/` | Icon and splash sources. The app icon is Ray's art, `assets/source/icon-mile-0.png`; replace that file and run `npm run assets` to change it. The splash (light and dark) is the same art as a rounded tile on the game's ground. |
| `android/`, `ios/` | The native projects. Committed; open them in Android Studio / Xcode. |
| `store/site/` | Privacy and support pages in the dahvio.com house format. **Not published yet.** |

Commands, from the repo root:

```
npm install            once, on any machine
npm run check          the headless suites (34 + 54) and a smoke test that plays every road
npm run sync           rebuild www/ and copy it into both native projects
npm run android        sync, then open Android Studio
npm run ios            sync, then open Xcode            (Mac only)
npm run icons          resize whatever is in assets/ into both projects
npm run assets         redraw the stand-in art, then resize it
```

After **any** change to the game: `npm run sync`, then build from the IDE.

The web beta is untouched by all of this. Without the bridge the game runs exactly as it
does today: every road open, the Route 1 paywall a pass-through.

---

## 2. How the store works in the game

**One purchase, $2.99, opens all four roads.** Roads added later may be sold separately, at
$0.99–$1.99 (Ray, 2026-11-28), so nothing promises "every road". (Decided by Ray 2026-11-24; replaces $2.99 per
road and $7.99 for all four.)

- **Route 1** is free to mile 300 (Kingman). The paywall there is the only one in the game.
  It offers the unlock, plus Restore.
- **Routes 2, 3, 4** say UNLOCK on the first screen until it is bought. Tapping any of them
  opens the same purchase, and a successful one goes straight to that road.
- **Unlock all four roads** is a blue card under the four routes, until it is bought.
- **Restore purchases** is in the footer of the first screen and on the paywall.
- **Route 4 is closed until two other roads have been finished**, whether or not the game
  has been bought. That is a story lock, not a price lock: the Hi-Line reads what you brought
  back. Someone who buys on day one owns it and cannot drive it yet.
  → *Your call to keep or drop.* It is one line: `needsArrivals: 2` in the Route 4
  registration. If it stays, the store description has to say so plainly (the draft below does).
- **For reviewers:** seven taps on the green MILE 0 post on the first screen lifts the
  Route 4 gate until the app is closed. It skips the two arrivals, never the price.
- The price shown is whatever the store returns for the buyer's country. `$2.99` is only
  the fallback when the store cannot be reached.
- Ownership is remembered on the device, so a bought game opens with no signal.
- **A build with no store key is the beta.** With `app/store-config.json` empty, the app
  behaves exactly like the web version: every road open, nothing to pay, and nothing written
  to storage, so a tester who later installs the store build does not keep a free unlock.
  That is what the first TestFlight builds are.

---

## 3. Products

One product, in **both** stores. One-time, non-consumable. (Play calls it a "one-time product".)

| Product ID | Name shown | Price |
|---|---|---|
| `com.dahvio.milemarker.allroutes` | All Four Roads | $2.99 |

Description for the purchase sheet (Apple's limit is 55 characters):
`All four roads, start to finish. One time.`

**Created in App Store Connect 2026-11-28** (Apple ID 6840513476): non-consumable,
reference and display name "All Four Roads", description "All four roads, start to finish. One
time.", US $2.99 base price with Apple's matching prices elsewhere, 174 countries (not China
mainland). 2026-11-29: Ray turned Family Sharing on (permanent) and uploaded the review
screenshot (the Kingman paywall, 1290x2796). Availability had not saved the first time; it is
saved now. A sandbox purchase on TestFlight 1.0 (6) went through and Route 1 carried on past
Kingman. The first purchase has to be submitted together with app version 1.0.

### RevenueCat

One project, two apps: iOS, bundle `com.dahvio.MileMarker` (capital Ms, as registered at Apple);
Android, package `com.dahvio.milemarker`.

1. **Entitlement** — create one: `all_roads`.
2. **Product** — import `com.dahvio.milemarker.allroutes` from each store and attach it to `all_roads`.
3. On the Android product, set the type to **non-consumable**. If Play ever consumes it
   anyway, the entitlement still holds, which is why the app reads the entitlement first.
4. Copy the two **public SDK keys** (`appl_…`, `goog_…`) into `app/store-config.json`, then
   commit. The next Codemagic build sells the unlock; until then builds are the free beta.

No offering or paywall template is needed. The app fetches the product by ID.

**iOS done 2026-11-29.** Project "Mile Marker" (a4856145), app "Mile Marker (App Store)"
(app01134025de). It reuses the account's existing keys, both shown as valid: in-app purchase key
U4X769GM3N and App Store Connect API key FHL7C6QKGN (issuer f3f0baab-…, the same team as Mile
Marker). The product was imported from App Store Connect and attached to `all_roads`. The iOS
public key is in `app/store-config.json`. Android is not set up yet.

---

## 4. iOS from a PC — Codemagic

iOS apps can only be compiled on macOS, so the build runs on a Codemagic Mac, the same way
My Social Battery does. `codemagic.yaml` in the repo root is the whole recipe: install,
run the checks, build `www/`, `cap sync ios`, sign, number the build, build the .ipa,
upload to TestFlight.

**Once:**
1. **Apple Developer** → Certificates, Identifiers & Profiles → Identifiers → **+** →
   App IDs → App. Bundle ID (explicit): `com.dahvio.MileMarker`. **Done 2026-11-24**, with capital
   Ms; the iOS project and codemagic.yaml match it. Android keeps `com.dahvio.milemarker`.
   In-App Purchase is on by default; leave it.
2. **App Store Connect** → Apps → **+** → New App. iOS, name (see section 6; it can change
   until release), primary language English (U.S.), the bundle ID from step 1, SKU `milemarker`.
3. **Codemagic** → Add application → GitHub → `beardednotary/mile-marker` → codemagic.yaml.
4. In `codemagic.yaml`, set `integrations: app_store_connect:` to the name of your App Store
   Connect API key in Codemagic (Team settings → Team integrations → Developer Portal). It is
   `codemagic` (confirmed 2026-11-24).
5. Signing. Codemagic cannot create a provisioning profile; it has to exist at Apple first.
   - **Apple Developer → Profiles → +** → Distribution → **App Store Connect** → Continue →
     App ID `com.dahvio.MileMarker` → pick the **same distribution certificate Codemagic
     already has** (Codemagic → Team settings → codemagic.yaml settings → Code signing
     identities → iOS certificates shows which) → name it `Mile Marker App Store` → Generate.
   - **Codemagic → Code signing identities → iOS provisioning profiles → Fetch profiles** →
     tick the new one under App Store profiles → Reference name `mile_marker_app_store` →
     Download selected. A green check in its Certificate field means the certificate matches.
   - Without this the build stops with "No matching profiles found for bundle identifier
     com.dahvio.MileMarker and distribution type app_store".

**Each build:** Codemagic → Mile Marker → Start new build → `ios-testflight`. About 10–15
minutes, then Apple takes 5–30 minutes to process it. Internal testers (you) get it in the
TestFlight app on the iPhone without any further step.

**What the test build is:** the beta — every road open, nothing to pay — because there is no
RevenueCat key yet. It is for checking the game on a real iPhone: the splash, the notch and
home bar, saves surviving a force-quit, and the feel of it.

**Later, for the store build:**
- Create the in-app purchase `com.dahvio.milemarker.allroutes` (non-consumable, $2.99) in
  App Store Connect, with a review screenshot (the first screen showing the price is enough).
- RevenueCat (section 3), key into `app/store-config.json`, build again.
- Test with a **sandbox Apple ID**: buy at Kingman, delete the app, reinstall, Restore.
- Submit the in-app purchase **with** the build. They are reviewed together.

Already set in the project: bundle ID, portrait only, iPhone only, version 1.0, icon, splash,
`ITSAppUsesNonExemptEncryption = NO`, and a privacy manifest declaring the one
required-reason API the app uses (UserDefaults, for saves).

## 5. Android — builds on this PC

A debug build is confirmed building and running from this machine (see the end of this file).

1. `npm run android`, or from a shell with `JAVA_HOME` pointed at Android Studio's JBR:
   `cd android && gradlew.bat assembleDebug` → `android/app/build/outputs/apk/debug/app-debug.apk`.
2. For Play: Build → Generate Signed App Bundle. Create an upload keystore and **back it up
   somewhere that is not this laptop**. Lose it and the listing is orphaned.
3. Play Console → create the app → create the one-time product → upload the bundle to
   **Internal testing** first. Play Billing only answers for builds installed from a testing
   track, by accounts on the licence-tester list.
4. New personal developer accounts must run a closed test with 12 testers for 14 days before
   production. If your account predates that rule it does not apply.

---

## 1.0.4 (2027-01-02)

- **App:** short setups before each choice on all four roads, with the rest of the scene after you
  choose (commit 0d6c94a; prompted by the second r/interactivefiction comment). The DahVio Studios
  opening after the launch screen (1705863, 56a461a). The Needles fixes on Route 1 (b2bb18c,
  b291357). 1.0.3 was already approved, so a build numbered 1.0.3 was refused (ITMS 90062/90186).
- **Metadata:** none.
- **What's New (draft):**

```
Less reading before each choice. Scenes get to the decision sooner, and the rest of the scene comes after you've made it. Fixed a stop in Needles on the first road that could send you back into town after you'd left it. A new opening screen.
```

## 1.0.3 (2026-12-28)

- **App:** one-button screens and the Continue after a luck roll fold into the next decision
  (`flow=fold`, commit 6916b23). Scenes marked `beat: true` keep their own screen. Prompted by
  r/interactivefiction feedback that the game read more than it played. No other changes.
- **Metadata:** none. Screenshots, subtitle, keywords and description stay. Description mentions
  no other game by name (Guideline 2.3.7), so "Oregon Trail" stays out of the listing.
- **What's New:**

```
Less tapping, more deciding. When a scene had only one way forward, it now runs straight into your next choice instead of waiting for you to press Continue. The moments that need a pause still get one.
```

## 1.0.2 (2026-12-23)

- **App:** the notch fix (insets read from iOS, capacitor-plugin-safe-area 5.0.1; Codemagic's default
  moved to Xcode 27.2), the weathered signs, the instrument-cluster dashboard with changes under each
  gauge, paper choice rows with the cost on the right, scene names as headings, and the Dusk
  fuel-gauge icon and splash. Build 11.
- **Screenshots:** set 4 (`store/screenshots/shots.json`). App Store Connect now requires the 6.3"
  iPhone size (1206x2622) and uses it for every iPhone; the 6.9" (1290x2796) slot is optional. The
  uploaded set is `store/screenshots/out-6.3/` (the 1290 renders scaled 0.938 and trimmed 2px a side).
- **Header and search card:** regenerated with the new look and the Dusk icon (`store/creative/`).
- **What's New:**

```
A new dashboard, and every choice now shows what it costs. The signs along the road have weathered. Fixed the top of the screen sitting under the clock and camera on newer iPhones.
```

## 1.0.1 (2026-12-14)

- **App:** after a purchase goes through, the game asks once for a rating (the iOS rating sheet;
  Apple decides whether it shows). The roads screen footer has "Rate Mile Marker", which opens
  the App Store review page. Plugin: @capacitor-community/in-app-review 8.0.0.
- **Subtitle:** `Choose Your Own Adventure Game` (30)
- **Keywords** (95): `narrative,gamebook,games,based,roguelike,branching,decisions,americana,route,66,story,road,trip`
  (from Ray's Applyra pass: health 49 -> 52, targeting 35 -> 43; "offline games" and
  "survival games" dropped.)
- **Screenshots:** set 3, Ray's backgrounds with the sign headlines and real game screens
  (`store/screenshots/shots.json`, out/01-06.png). Set 2 stays in shots-v2.json.
- **What's New:**

```
You can now rate Mile Marker from the first screen. If you buy all four roads, the game also asks once whether you'd like to leave a rating.
```

## 6. Listing copy

### Name and subtitle

**Decided by Ray, 2026-11-24.** CYOA is the anchor keyword from the earlier research (lower
difficulty, higher traffic than "road trip game"; see the spec's ASO section).

| Name (30 max) | Subtitle (30 max) |
|---|---|
| `Mile Marker: CYOA Text RPG` (26) | `Road Trip Adventure Story` (25) |

The home-screen label stays **Mile Marker**; the store name is only on the listing.

Subtitle decided by Ray 2026-11-24. (The researched `Road Trip Text Adventure` would have
repeated "Text" from the name; Apple counts a word once across name, subtitle and keywords.)

### Keywords (iOS, 100 characters, no spaces, no word already in the name or subtitle)

From the research in the spec:

```
choose,path,survival,narrative,interactive,choices,route,roguelike,novel,gamebook,offline,games,66
```

(98 characters. Entered in App Store Connect 2026-11-28. Changed from the first version: "fiction"
out ("interactive fiction" has almost no traffic); "narrative", "games" and "66" in. Applyra, US,
2026-11-28: narrative games difficulty 26 / traffic 48, story games 52/43, adventure games 55/53,
offline games 67/85, route 66 52/45. "66" works with "route" to make "route 66".)

Note: App Store Connect shows the English subtitle as `Road Trip Adventure Story Game` (30), not
the 25-character one above. If "Game" stays in the subtitle, "games" in this field is probably
redundant (Apple usually matches simple plurals) and could go back to "fiction".

### Spanish (Mexico) listing (added 2026-11-28)

The US App Store also reads the Spanish (Mexico) listing, so it adds a second name, subtitle and
keyword field. Words are in English on purpose: the game is English-only. This listing is only
shown to people whose phone is set to Spanish.

| Field | Text |
|---|---|
| Name | `Mile Marker: Narrative Game` (27) |
| Subtitle | `Interactive Story & Choices` (27) |
| Keywords | `text,adventure,rpg,cyoa,based,decision,branching,stories,indie,americana,desert,highway,fiction` (95) |
| Promotional text, description, support URL | Same as English |

Screenshots for Spanish (Mexico) fall back to the English ones.

### Promotional text (170 max — editable without review)

```
Four real American highways, a car that's low on gas, and people at every stop who want something from you. See how far you get before the tank runs dry.
```

(153 characters. Rewritten 2026-11-28 in the plainer voice; the old one was a run of three-beat lines.)

### Description

```
Mile Marker is a text adventure about driving across America with not quite enough gas or money.

You pick a road and pick who's driving. From there it's you, whatever's in the tank and your wallet, and a few hundred miles of highway with people at every stop who want something from you or know something you don't.

There's no map and no fighting. You keep an eye on four things: Tank, Wallet, Nerve and Gut. Every choice changes at least one of them. Some choices are safe, some cost money, and some come down to luck, and the game always tells you which before you choose. Run out of gas in the wrong place and that run is over. The next one starts with you knowing where the pumps are.

THE FOUR ROADS
• Southwest Desert Run: Barstow to Albuquerque, through what's left of Route 66. The first 300 miles are free.
• Deep South Backroads: Memphis to Mobile, down Highway 61 and through the Delta in August.
• Pacific Coast Run: Astoria to San Francisco on US 101, where every scenic detour costs you gas.
• The Hi-Line: Fargo west on US 2 in January. It opens once you've finished two of the other roads, because it remembers what you brought back from them.

THREE DRIVERS
The Drifter is good with people. The Planner has a full tank and a gas card. The Broke Kid has neither and gets by anyway. The same stop plays out differently for each of them.

WHAT YOU BRING HOME
You can't buy your way out of a bad run. But finish a road and you might bring something back from it, and the last road knows what's in your car.

PRICE
The first 300 miles are free. One purchase opens all four roads. No subscription, no ads, no energy timers. It works offline, which helps, given where it's set.

And keep an eye out for the El Camino.
```

(1729 of 4,000 characters. Rewritten 2026-11-28: plainer, no slogan lines, says "all four roads".)

### What's New (1.0)

```
The first four roads.
```

### Google Play

- **Short description** (80 max): `A text adventure across four American highways, on not quite enough gas.`
- **Full description**: the description above.
- **Category**: Games → Adventure. Tags: Interactive story, Text-based, Offline.

### App Store categories

Primary **Games → Role Playing** (per the spec's ASO research). Secondary **Games → Adventure**.

### URLs

- Privacy: `https://dahvio.com/mile-marker-privacy`
- Support: `https://dahvio.com/mile-marker-support`

Both pages are live on dahvio.com (published 2026-11-28, dahvio 3b6cd24) and entered in App Store
Connect. Sources are in `store/site/`; to change them, edit there and copy the files to the dahvio
repo root. The app's footer links to the privacy page.

---

### Pricing and availability (set 2026-11-28, Ray)

- App price: **free** ($0.00, base country United States). The money is the in-app unlock.
- Availability: **174 countries or regions**, everywhere except **China mainland** (Apple now asks
  for a security assessment and an AI-generated-content declaration there). Hong Kong, Macau and
  Taiwan are included.
- App Privacy answers **published** 2026-11-28.

---

## 7. Questionnaires

### Age rating

Answer from what is actually in the text:

| Question | Answer |
|---|---|
| Profanity or crude humour | Infrequent / mild |
| Alcohol, tobacco or drug use or references | Infrequent / mild (bars, a lot of cigarettes) |
| Mature or suggestive themes | Infrequent / mild (being stranded; a death is implied on one road) |
| Horror or fear themes | Infrequent / mild |
| Cartoon, realistic or graphic violence | None |
| Guns or other weapons | Infrequent (a rifle case on Route 1, a bullet-holed sign, the Bear Paw battlefield on Route 4) |
| Sexual content, nudity | None |
| Gambling, simulated gambling | None. "Dice roll" is a mechanic, not a wager |
| Contests, unrestricted web access, user-generated content, chat | None |
| Medical, health or wellness | None |

**Entered in App Store Connect 2026-11-28. Result: 13+** (12+ in Brazil and Vietnam under their own systems). Korea shows "Add RCN", a local rating number that only some games need; not added.

### App Privacy (Apple) / Data safety (Google)

- **Purchases → Purchase history**: collected, **linked to the user's identity**, not used for
  tracking, purpose App Functionality. (This is RevenueCat.) Entered in App Store Connect
  2026-11-28, not yet published (needs the privacy policy URL). It is "linked" because RevenueCat
  ties purchases to an install ID and the App Store transaction, and Apple counts anything tied to
  a device or account as linked.
- Everything else: not collected. No analytics, no ads, no account.
- Google's form also asks: data encrypted in transit — yes. Deletion request mechanism —
  not applicable, nothing is held.

### Export compliance

No custom encryption. Already declared in `Info.plist`.

---

## 8. Review notes (paste into App Store Connect)

```
Mile Marker is a text adventure. No account or login is needed.

IN-APP PURCHASE
One non-consumable purchase ($2.99) unlocks all four roads.
- Quickest way to test it: on the first screen, tap the blue "Unlock all four roads" card, or tap Route 2 or Route 3 (both marked UNLOCK). All of them open the same purchase.
- Route 1 is free for its first 300 miles and then offers the same purchase. Getting there means playing the first part of the road, so the first screen is the faster way to test.
- "Restore purchases" is at the bottom of the first screen, and on the Route 1 paywall.

ROUTE 4
Route 4 (The Hi-Line) stays closed until the player has finished two other roads, because its story refers back to them. To open it without playing: tap the green "MILE 0" sign at the top of the first screen seven times. It stays open until the app is closed. This skips the story requirement only; the purchase is still needed.

The app works offline. Its only network requests are for the purchase: the App Store, and RevenueCat, which confirms what the player owns.
```

(Rewritten 2026-11-28. The old notes told the reviewer to keep choosing the first option to reach Kingman; the simulator says that strands you almost every time.)

---

## 9. Screenshots

Six, portrait, 6.9" iPhone (1320 × 2868). Play accepts the same images.

1. The first screen: four roads as highway signs.
2. A Route 1 scene with the HUD and three choices, one of each colour.
3. A drawn sign breaking up the text (the Highway 61 church marquee, or the Fargo bank clock).
4. Night: black ground, signs lit.
5. Route 4 in snow, the ROAD CLOSED gate.
6. An arrival card with the thing you kept.

Take them from the phone, not the simulator, so the status bar is real. Captions are
optional; if used, one short line each in Overpass 800, white on the green.

---

## 10. Only you can do these

- [ ] Read Route 4's ending (the summit with Cord). It is the largest thing written without you.
- [ ] Decide: keep Route 4's two-arrival lock, or sell it open.
- [x] Name and subtitle: Mile Marker: CYOA Text RPG / Road Trip Adventure Story (Ray, 2026-11-24).
- [ ] Replace `assets/*.png` with your MILE 0 icon if you want it over the stand-in, then `npm run icons`.
- [ ] Read and publish `store/site/mile-marker-privacy.html` and `mile-marker-support.html`.
- [ ] RevenueCat: project, the `all_roads` entitlement, keys into `app/store-config.json`.
- [ ] App Store Connect and Play Console: app records, the one product, tax and banking.
- [ ] Codemagic: bundle ID, app record, API key name in codemagic.yaml, provisioning profile (section 4).
- [ ] Sandbox purchase test on the iPhone, once there is a RevenueCat key.
- [ ] Android: upload keystore, backed up off this machine.
- [ ] Screenshots.

---

## 11. What was verified, and what was not

Verified on this machine:
- The roads screen, locks, resume, deep links and the Route 1 paywall, in a browser.
- The store path against a mock bridge: prices from the store, a successful purchase, a
  cancelled one, restore with nothing to restore, ownership surviving a reload.
- `www/` builds with no network font reference.
- The Android debug APK builds (9.4 MB) and runs on an API 35 emulator: splash, first screen
  with bundled fonts, a Route 1 scene, the save written to SharedPreferences, **Continue**
  offered after force-stopping the app, and "Nothing was charged." when a paid road is tapped
  with no store key. Screenshots: `store/android-first-screen.png`, `store/android-first-scene.png`.

Not verified, because it cannot be from here:
- A real purchase. No RevenueCat key exists yet, and StoreKit / Play Billing only answer
  on signed builds with real product records.
- Anything on iOS. The Xcode project is generated and configured but has never been opened.
- The app running on a physical phone. The emulator took about 20 seconds to cold-start under
  software rendering; a real phone should be near-instant, but look.
