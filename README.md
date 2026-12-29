# Andreative / Andrew Su

- andreative/ — andreative.com (stealth Red Room)
- andrewsu/ — andrewsu.andreative.com (5/15/30/∞ rationing)
- travel/ — andreative.com/travel (Night Side: travel, one reel at a time)

Deployed via Cloudflare Pages direct upload.

Each site is one self-contained `index.html`: no build step, no dependencies, with type, images and shaders embedded.

---

# Night Side: where it goes next

> **Status: proposal.** Nothing below is built unless it says *exists*. To add a reel to today's site, follow the `ADDING A TRIP` comment in `travel/index.html`.

**What exists.** A live WebGL earth framed at dusk, a shelf of 35mm strips, a 25 fps timecode bar, and one reel, *Thirteen Hours*: eleven hotels around the Pearl River Delta, in the order the light goes. It borrows the grammar of film.

**What's missing.** The films. The proposal is to keep the instrument and point it at cinema.

**Contents:** [Concept](#1-concept) · [Globe](#2-the-globe) · [Navigation](#3-navigation) · [Editorial system](#4-editorial-system) · [Launch slate](#5-launch-slate) · [Tech](#6-tech) · [Risks](#7-risks) · [Roadmap](#8-roadmap)

## 1. Concept

### Recommended: Night Side

**The world, in the order the lights go down.** A film journal you travel by, entered through a live earth where night is always falling somewhere.

Keep the name. Dusk on the planet and house lights in a cinema are the same event, so the line between day and night becomes the projector beam: places it has just crossed are *now showing*.

- **Point of view:** a place is never only itself on film. Every location is labelled **shot here**, **set here** or **standing in for**, and the gap between the three is where the stories are.
- **Mood:** black, tungsten, sodium orange, then one hard cut to daylight. Dry, first person, unhurried.
- **Film references:** *Night on Earth* (five cities, one night), *Sans Soleil* (travel as an essay), *The Green Ray* (a whole film waiting for a sunset).
- **Magazine references:** Cahiers for conviction, Monocle for usefulness, Kinfolk for restraint. Take the attitude, not the layouts.
- **It is not** a booking site, a location database or a "top 10 places from the movies" blog.

### Alternates

- **Stand-In.** *Places that played somewhere else.* Sharper and funnier, all about doubles and fakes. Too narrow for a magazine, so it becomes a department here.
- **Last Row.** *Travel by cinema seat.* A guide to the world's great picture houses and festivals. Very useful, but the globe becomes a store locator. Also a department.

## 2. The globe

**First load.** Black. One subtitle: *It's always getting dark somewhere.* The earth comes up already at dusk, city lights switching on along the edge. The second subtitle is computed live: *Right now, the sun is setting in Lisbon.* No spinner, logo animation or "click to explore". *(Subtitles and live dusk exist.)*

**Interaction**

| Input | Result |
|---|---|
| Nothing | The planet turns under fixed light, so the frame always holds somewhere at dusk *(exists)* |
| Drag | Turns with weight, then settles *(exists)* |
| Scroll | Moves on to the programme. Never hijacked for zoom *(exists)* |
| Pinch or +/− | Three stops, like changing lenses: **earth → region → city** |
| Search | One line that takes a film, director or place |

**Pins.** Small points of light, not map markers. Brighter means more films; a hollow ring means *standing in for*. At earth distance show about a dozen editor-picked pins, clustering the rest by city.

**Clicking a pin** takes two beats, so it feels like a cut rather than a link:

1. The globe turns to the place, and the light moves to **the hour of the scene**. A lobby card appears: film, director, year, the shot / set / standing-in label, and one sentence of argument.
2. **Play** match-cuts from the globe into the first frame of the reel. Escape or Back returns to the same view.

For a stand-in, the globe draws a single arc from the real place to the one it played. This is the signature move, and the only arc allowed on the map.

**Light and atmosphere.** Real sun position, a warm terminator, thin blue air, slow cloud and a little grain *(all exist)*. Live time at the door, story time inside a reel. No lens flare, starfield or neon.

**Fallbacks**

| Situation | What happens |
|---|---|
| No WebGL, software rendering, data saver | Pre-rendered stills *(exists)* |
| Slow frames | Lower resolution first, then stills *(exists)* |
| Reduced motion | Cuts instead of moves *(exists)* |
| Phone | Smaller textures *(exists)*; the lobby card becomes a bottom sheet |
| Keyboard, screen reader, search engines | The same pins as a real list of links, grouped by city |

Budget: type and first still under 300 KB, readable within 2 seconds on 4G, with the live globe streaming in behind. Today everything ships in one file of about 2 MB.

## 3. Navigation

**The entry**

1. **House lights down.** The globe at dusk, with the title across it.
2. **The marquee.** One line under the earth: *Now showing: Vienna, 6:41 PM, The Third Man.* It changes as night moves west.
3. **The feature.** Press Play, pick a pin or scroll to the programme. Two seconds at most, skippable, and never replayed on a return visit. Deep links go straight to the story.

**The bar.** Keep today's fixed bottom bar with its timecode, and give it four words in place of a top nav:

| Label | What it is |
|---|---|
| **Now Showing** | The globe, and whatever is at dusk |
| **Programme** | The current issue and every reel |
| **Index** | Films, directors and places, A to Z. Plain, fast, no theatre |
| **Booth** | Who makes this, corrections, credits, contact |

Theatre at the entrance, clarity afterwards: each label carries a plain-language description for first-time visitors and assistive tech.

**Browse by running time.** Borrow the question from `andrewsu/`: *How long do you have?* **5 minutes** (a short), **30** (a feature), **a weekend** (an itinerary). It filters the programme better than any tag cloud.

**Globe ↔ editorial**

- Every story has coordinates, an hour and a date. Those three fields drive its pin, its light and its place in the programme.
- Inside a reel, the earth shrinks to a thumbnail in the bar and follows the scenes. Tap it to pull back to the map at that point.
- Every place name in an article is a way back to the globe.
- Reels end on two exits: **same director, another city** and **same city, another film**.

## 4. Editorial system

**Typography.** Four voices, as `travel/` already has: a light display serif for titles, a text serif for reading, an italic for asides, and a camera face for timecode and subtitles only. Jean-Luc stays with the parent sites; Night Side should be a sibling, not a copy.

**Grid.** Twelve columns, one idea per screen. Keep the existing layouts (full, half, strip, tall, small, plate, type) and add two: **diptych** (film frame beside the place today) and **essay** (a plain 65-character column for 2,000 words and up). Long reading never happens over a moving picture.

**Photography vs film stills**

- **Our photography is the default.** Same place, same hour, same lens height as the shot, with no actors and no recreated poses.
- **Stills are evidence.** Use few, small, uncropped, in their original aspect ratio, captioned with film, director, cinematographer and year. Never as wallpaper, never on a cover.
- **No still cleared?** Describe the shot in words on a black frame. It is often better.
- No AI-generated places or frames, ever.

**Departments**

| Department | The idea |
|---|---|
| **Watch This Before You Go** | One place, one film, one reason; then what to watch on the flight home |
| **Stand-In** | A place that played another place |
| **Director's City** | A city walked through one filmmaker's eyes |
| **Same Time, Same Place** | One shot, revisited at its exact hour |
| **Last Row** | One cinema worth a journey, and which seat |
| **Festival Desk** | How to do a festival as a traveller: tickets, beds, where people go afterwards |
| **Continuity Errors** | Corrections, published with pride |

**Issues and evergreen.** Four **programmes** a year, each a season with a theme, one essay and five or six reels. Reels stay on the globe permanently with a *last checked* date. Only Festival Desk expires.

**House rules, kept from reel one.** Say whether you've been (*a wish, not a stay*). Say what each picture really shows. Show how facts were checked. Nobody pays to be here.

## 5. Launch slate

*Programme One: Standing In.* These are pitches: every location needs two sources, or a visit, before publication.

1. **Happiness Street.** Macau's Rua da Felicidade played Shanghai in *Indiana Jones and the Temple of Doom*. It is already a scene in *Thirteen Hours*, so it's the natural bridge from reel one. *(Stand-In)*
2. **The Hong Kong That Was Bangkok.** *In the Mood for Love* went to Thailand to find 1960s Hong Kong. A two-city reel. *(Stand-In)*
3. **Vienna, From Below.** *The Third Man* by night: the wheel, the doorways, the sewers. *(Watch This Before You Go)*
4. **Waiting for the Green Ray.** Saint-Jean-de-Luz at sunset with Rohmer, and the argument over whether his flash was real. *(Same Time, Same Place)*
5. **Six and a Half Minutes in Vera.** The long take near the end of Antonioni's *The Passenger*, and what stands there now. *(Same Time, Same Place)*
6. **Ozu's Trains.** Tokyo, Kamakura and Onomichi, at the height of a tatami mat. *(Director's City)*
7. **Jia Zhangke's Disappearing Towns.** Fenyang, and the Three Gorges of *Still Life*: travelling to places demolished on camera. *(Essay)*
8. **Vertigo Without the Tower.** A San Francisco loop ending at San Juan Bautista, where the famous bell tower isn't. *(Director's City)*
9. **The Festival Where It Never Gets Dark.** Sodankylä's Midnight Sun festival, 16–20 June 2027: the one place this magazine's premise fails. *(Festival Desk)*
10. **Bologna in the Afternoon.** Il Cinema Ritrovato, 19–27 June 2027: old films, new prints, and lunch. Pair it with FESPACO in Ouagadougou, 20–27 March 2027. *(Festival Desk, Last Row)*

## 6. Tech

Sized for two or three people: an editor, a designer-developer and a part-time photo and rights researcher.

**Globe**

| Option | For | Against |
|---|---|---|
| **Keep the current WebGL2 shader** *(recommended)* | Exists, looks right, tiny, no fees or keys | Custom code to maintain; close-ups need imagery prepared per region |
| Three.js / React Three Fiber | Easier hiring, ready-made effects | A rewrite and more weight for the same picture |
| CesiumJS + Google Photorealistic 3D Tiles | Real cities in 3D | Usage fees, mandatory on-screen attribution, no offline caching, heavy on phones; looks like Google |

Use a flat **MapLibre** map with a custom dark style for street-level directions, loaded only when opened. The globe is for wonder; the map is for finding the door.

**Site and content**

| Layer | Pick | Trade-off |
|---|---|---|
| Framework | **Astro**, static output | Adds a build step, but real URLs per story, split assets and almost no JavaScript on reading pages |
| Content | **Markdown + typed schema in Git** | Free and versioned, but not friendly to outside editors. Move to Sanity when a non-developer edits weekly |
| Motion | **CSS + the existing scroll code** | Less convenient than GSAP. Add GSAP only if a sequence really needs it |
| Hosting | **Cloudflare Pages**, as now | 25 MiB per-file limit, so video lives elsewhere |

**Data model**

- `Film`: title, director, cinematographer, year, aspect ratio
- `Place`: name, coordinates, town, access, last checked
- `Scene`: film + place + hour + **shot / set / standing in for** + sources
- `Story`: ordered scenes, department, programme, running time

`Scene` is the asset worth owning: globe, index and stories all read from it. Existing reel attributes (`data-at`, `data-time`, `data-date`) map onto it directly.

## 7. Risks

| Risk | Answer |
|---|---|
| **Film-still rights** | Clear each one or go without; a credit is not a licence. TMDB also needs a written agreement for commercial use |
| **Wrong locations** | Fan sites copy each other. Two sources or a visit, then Continuity Errors |
| **The globe eats the magazine** | Every story must work with the globe switched off. Fund writing before shaders |
| **Metaphor overload** | One film device per screen. If a label needs explaining, use the plain word |
| **A Western canon with palm trees** | No more than half of any programme from Europe and North America; commission local writers |
| **Harming fragile places** | No exact pins for private homes or sensitive sites; say when not to go |

**Clichés to ban:** clapperboards, popcorn, red velvet curtains, countdown leaders, spinning reels, flight-path arcs, "hidden gems", "straight out of a Wes Anderson film", fans re-enacting scenes.

**Premium vs tech demo.** A demo asks you to admire the globe. A magazine uses it to say something, then gets out of the way. The test: *would someone send this story to a friend without mentioning the website?* Premium here means original photography, a real opinion, exact captions, fast pages, and silence unless the reader asks for sound.

## 8. Roadmap

| Phase | Work | Done when |
|---|---|---|
| **0. Prove the idea** | Write *Happiness Street* as reel two in today's single file, with a lobby card and one stand-in arc | Five cinephiles finish it, and talk about the story before the globe |
| **1. Foundation** | Move to Astro, define the schema, split assets, build the Index and essay layout | *Thirteen Hours* is ported with its old links working |
| **2. Programme One** | Six of the ten launch pieces, marquee, two-beat pins, new bar | Every still cleared, every location sourced, speed budget met |
| **3. Rhythm** | Remaining pieces, Festival Desk, newsletter, *How long do you have?* | Programme Two ships on time |
| **4. Only if earned** | Memberships, a print annual, screenings with independent cinemas | Readers ask for it |

**Next steps**

- [ ] Agree the concept, and that films lead rather than hotels
- [ ] Pick two pieces from the slate to report first
- [ ] Get one real quote for clearing a film still; it decides how picture-led this can be
- [ ] Sketch the lobby card and stand-in arc on paper before touching the shader

**Open questions**

- Does Night Side stay at andreative.com/travel or get its own domain?
- Is *Thirteen Hours* kept as a prologue, or re-cut around films shot in the Delta?
