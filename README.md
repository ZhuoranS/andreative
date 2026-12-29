# Andreative / Andrew Su

- andreative/ — andreative.com (stealth Red Room)
- andrewsu/ — andrewsu.andreative.com (5/15/30/∞ rationing)
- travel/ — andreative.com/travel (Night Side: travel, in the order the light goes)

Deployed via Cloudflare Pages direct upload.

Each site is one self-contained `index.html`: no build step, no dependencies, with type, images and shaders embedded.

---

# Night Side: where it goes next

> **Status: proposal.** Nothing below is built unless it says *exists*. To add a journey to today's site, follow the `ADDING A TRIP` comment in `travel/index.html`.

**What exists.** A live WebGL earth framed at dusk, and one journey, *Thirteen Hours*: eleven hotels around the Pearl River Delta, in the order the light goes. The writing already leads with place. The interface is more openly filmic than it should be: reels, scene numbers, sprocket holes, a 25 fps timecode.

**What's next.** More places, a quieter interface, and a second layer for readers who know their films.

**Contents:** [Concept](#1-concept) · [Globe](#2-the-globe) · [Navigation](#3-navigation) · [Editorial system](#4-editorial-system) · [Launch slate](#5-launch-slate) · [Tech](#6-tech) · [Risks](#7-risks) · [Roadmap](#8-roadmap)

## 1. Concept

### Recommended: Night Side

**Travel, in the order the light goes.** A magazine of places, hotels and journeys, arranged by the hour you'd want to be there, and entered through a live earth where evening is always arriving somewhere.

- **Point of view:** when matters as much as where. A street at 9:25 PM is a different place from the same street at noon.
- **Mood:** dusk, lamplight, dark water, then clean morning. Dry, first person, unhurried.
- **References:** Monocle for usefulness, Kinfolk for restraint, a good hotel at 6 PM for everything else.
- **It is not** a booking site, a hotel ranking or a film-locations guide.

### Principle: cinema as undertone, not theme

Someone who never thinks about film should love this as a travel magazine. A cinephile should slowly realise it was made by one of their own. Film lives in the framing, the pacing and the light, in an occasional footnote, and in the reason a place feels familiar.

| Do | Don't |
|---|---|
| Lead with the place, the hour and the reason to go | Open with a film title, unless the story is one of the few film-led ones |
| Put the film in a footnote, a caption or the last paragraph | Put it in the headline, the navigation or a badge |
| Compose, pace and cut like a film | Decorate with film: sprockets, clapperboards, tickets, scene numbers |
| Name a film once and trust the reader | Explain the reference, or congratulate them for getting it |
| Leave film out when it adds nothing | Force a pairing onto every page |

**The test:** remove every film reference. If the page is no longer worth reading, it isn't ready.

### Alternates

- **Blue Hour.** *One place, one hour.* Shorter, more photographic, almost a daily. Lovely, but no room for journeys.
- **Stand-In.** *Places that played somewhere else.* Openly for cinephiles, so too narrow to lead. It survives as an occasional story.

## 2. The globe

**First load.** Black. One line: *It's always getting dark somewhere.* The earth comes up already at dusk, city lights switching on along the edge. A second line is computed live: *Right now, the sun is setting in Lisbon.* No spinner, logo animation or "click to explore". *(Lines and live dusk exist.)*

**Interaction**

| Input | Result |
|---|---|
| Nothing | The planet turns under fixed light, so the frame always holds somewhere at dusk *(exists)* |
| Drag | Turns with weight, then settles *(exists)* |
| Scroll | Moves on to the journeys. Never hijacked for zoom *(exists)* |
| Pinch or +/− | Three stops: **earth → region → city** |
| Search | One line that takes a place, hotel or story. It also understands film titles, without saying so |

**Pins.** Small points of light for places, hotels and stories; brighter means more to read. At earth distance show about a dozen editor-picked pins, clustering the rest by city. All pins look alike: none is marked as a "film" pin.

**Clicking a pin** takes two beats:

1. The globe turns to the place, and the light moves to **the hour we'd go**. A small card appears: place, hour, one sentence on why, and the hotel or story behind it.
2. **Go** eases from the globe into the story's first picture. Escape or Back returns to the same view.

**The quiet layer.** Where it applies, the card ends with one small line: *shot here*, *set here* or *standing in for Shanghai*, with the film and year. Opening a *standing in for* line draws a faint arc to the place it played. It is the only arc on the map, and nothing announces it.

**Light and atmosphere.** Real sun position, a warm terminator, thin blue air, slow cloud and a little grain *(all exist)*. Live time at the door, story time inside a journey. No lens flare, starfield or neon.

**Fallbacks**

| Situation | What happens |
|---|---|
| No WebGL, software rendering, data saver | Pre-rendered stills *(exists)* |
| Slow frames | Lower resolution first, then stills *(exists)* |
| Reduced motion | Cuts instead of moves *(exists)* |
| Phone | Smaller textures *(exists)*; the card becomes a bottom sheet |
| Keyboard, screen reader, search engines | The same pins as a real list of links, grouped by city |

Budget: type and first still under 300 KB, readable within 2 seconds on 4G, with the live globe streaming in behind. Today everything ships in one file of about 2 MB.

## 3. Navigation

**The entry**

1. **The light goes.** The globe at dusk, with the title across it.
2. **One line of invitation.** *Vienna, 6:41 PM. The lamps are just coming on.* It changes as evening moves west.
3. **In.** Follow the line, pick a pin or scroll. Two seconds at most, skippable, and never replayed on a return visit. Deep links go straight to the story.

This is the site's **one signature cinematic gesture**: the lights go down, and something begins. It works because nobody says so.

**The bar.** Keep the fixed bottom bar *(exists)*, with four plain words:

| Label | What it is | Replaces |
|---|---|---|
| **Tonight** | The globe, and wherever evening is now | Now Showing |
| **Journeys** | Every story, newest first | Programme, reels |
| **Places** | Cities, hotels and streets, A to Z | Index |
| **Notes** | Who makes this, how it's checked, credits, corrections, and every film mentioned | Booth |

*Tonight* carries the only faint echo. The list of films at the bottom of *Notes* is there for whoever goes looking.

The timecode becomes the local time of the story: *Macau, 9:25 PM*. "Reel" becomes *journey*, "scene" becomes *stop*, and "play" becomes *go*.

**Browse by time.** Borrow the question from `andrewsu/`: *How long do you have?* **An evening**, **a weekend**, **a week**. It filters journeys better than any tag cloud.

**Globe ↔ editorial**

- Every story has coordinates, an hour and a date. Those three fields drive its pin, its light and its place in the list.
- Inside a journey, the earth shrinks to a thumbnail in the bar and follows the stops. Tap it to pull back to the map at that point.
- Every place name in a story is a way back to the globe.
- Stories end on two exits: **nearby** and **the same hour, elsewhere**.

## 4. Editorial system

**Typography.** Keep the four voices in `travel/`, but rebalance them: a light display serif for titles, a text serif for reading, an italic for asides, and the camera face only for the clock. Jean-Luc stays with the parent sites; Night Side should be a sibling, not a copy.

**Grid.** Twelve columns, one idea per screen. Keep the existing layouts (full, half, strip, tall, small, plate, type) and add **essay**, a plain 65-character column for 2,000 words and up. Long reading never happens over a moving picture.

**Photography**

- **Original pictures of real places carry the magazine:** available light, the right hour, people only as they happen to be.
- **Cinema shows in the eye, not the subject:** patient wide frames, windows and doorways, a sequence that cuts well.
- **Film stills are rare.** Film-led stories only: cleared, small, uncropped and fully captioned. Never a cover.
- No AI-generated places, ever.

**Departments**

| Department | The idea |
|---|---|
| **First Night** | One hotel, from arrival to morning |
| **The Hour** | One place at the time it's best |
| **On Foot** | One neighbourhood, one walk, somewhere to sit down |
| **Crossings** | Ferries, night trains, borders: the journey as the point |
| **Long Weekend** | A plan that works, with the timings checked |
| **Seen Before** | *The film-led one.* Why a place feels familiar: doubles, festivals, a great old cinema |

Any story may end with **Before you go**: one thing to read, hear or watch. Sometimes it's a film.

**Balance.** In each issue, no more than one story in five is film-led. Up to half may carry a film note, and the rest carry none.

**Issues and evergreen.** Four issues a year, each a season with a theme, one essay and five or six journeys. Stories stay on the globe permanently with a *last checked* date.

**House rules, kept from *Thirteen Hours*.** Say whether you've been (*a wish, not a stay*). Say what each picture really shows. Show how facts were checked, and publish corrections. Nobody pays to be here.

## 5. Launch slate

*Issue One: After Dark.* It joins *Thirteen Hours*, which stays as the opening journey. These are pitches: every fact needs two sources, or a visit, before publication.

| # | Story | Department | The undertone |
|---|---|---|---|
| 1 | **Happiness Street, After Dinner.** One lane in old Macau, walked twice, before the casinos | On Foot | It stood in for Shanghai in *Indiana Jones and the Temple of Doom* |
| 2 | **Vienna, After the Concert.** Late supper, wet cobbles, the last tram | The Hour | Before you go: *The Third Man* |
| 3 | **Waiting for Sunset in Saint-Jean-de-Luz.** A Basque harbour town with nothing to do but look west | Long Weekend | Rohmer's *The Green Ray* waited here too |
| 4 | **Kamakura by Local Train.** Temples, the sea, lunch, home by dark | On Foot | Ozu's grave, given one sentence |
| 5 | **Rooms That Face West.** Hotels chosen by where the sun goes down | First Night | None |
| 6 | **The Last Boat.** Three harbour cities seen from their final ferry | Crossings | None |
| 7 | **Four Waters.** Shichahai, Lake Michigan, the East River, the Bay: an essay on living beside water, from the bio in `andrewsu/` | Essay | None |
| 8 | **Where It Never Gets Dark.** Lapland in June, the one place this magazine's premise fails | The Hour | Sodankylä's Midnight Sun Film Festival, 16–20 June 2027 |
| 9 | **The Hong Kong That Was Bangkok.** Two cities, and the one *In the Mood for Love* made from them | Seen Before | Film-led |
| 10 | **Bologna in the Afternoon.** Porticoes, a long lunch, and old films at Il Cinema Ritrovato, 19–27 June 2027 | Seen Before | Film-led |

Two are film-led, five carry a note and three have none.

## 6. Tech

Sized for two or three people: an editor, a designer-developer and a part-time photographer and picture researcher.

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

- `Place`: name, coordinates, town, kind (hotel, street, crossing…), access, last checked
- `Stop`: place + hour + text + pictures + sources
- `Story`: ordered stops, department, issue, time needed
- `FilmNote` *(optional, attached to a place)*: film, director, year, **shot / set / standing in for**, sources

`Place` and its best hour are the asset worth owning. A story must publish cleanly with no `FilmNote` at all. Existing attributes (`data-at`, `data-time`, `data-date`) map onto this directly.

## 7. Risks

| Risk | Answer |
|---|---|
| **The undertone becomes the theme** | Apply the principle in section 1 at every edit, and count film-led stories per issue |
| **So subtle that nobody notices** | Film notes stay specific and correct. One exact detail beats ten references |
| **Just another beautiful travel site** | The hour is the angle. No story runs without a reason for its time of day |
| **The globe eats the magazine** | Every story must work with the globe switched off. Fund writing before shaders |
| **Wrong facts, stale hotels** | Two sources or a visit, a visible *last checked* date, corrections in Notes |
| **Picture rights** | Commission first. A credit is not a licence, least of all for film stills |
| **The same ten cities** | No more than half of any issue from Europe and North America; commission local writers |
| **Harming fragile places** | No exact pins for private homes or sensitive sites; say when not to go |

**Clichés to ban:** flight-path arcs, "hidden gems", infinity pools at golden hour, backs of women in hats, clapperboards, popcorn, countdown leaders, "straight out of a Wes Anderson film".

**Premium vs tech demo.** A demo asks you to admire the globe. A magazine uses it to say something, then gets out of the way. The test: *would someone send this story to a friend without mentioning the website?* Premium here means original photography, a real opinion, exact captions, fast pages, and silence unless the reader asks for sound.

## 8. Roadmap

| Phase | Work | Done when |
|---|---|---|
| **0. Prove the balance** | In today's single file: add *Happiness Street* as the second journey, switch to the new labels, retire the sprockets and scene numbers | Readers who don't care about film finish it and want to go; a cinephile spots the undertone unprompted |
| **1. Foundation** | Move to Astro, define the schema, split assets, build Places and the essay layout | *Thirteen Hours* is ported with its old links working |
| **2. Issue One** | Six of the ten launch pieces, live invitation line, two-beat pins, new bar | Every picture cleared, every fact sourced, speed budget met |
| **3. Rhythm** | Remaining pieces, newsletter, *How long do you have?*, stand-in arc | Issue Two ships on time |
| **4. Only if earned** | Memberships, a print annual, evenings with hotels we'd recommend anyway | Readers ask for it |

**Next steps**

- [ ] Pick two travel-first pieces from the slate to report
- [ ] Price original photography for one journey; it decides how many an issue can hold
- [ ] Sketch the pin card with and without its film note, and check that it stands up without
- [ ] List every filmic label and ornament in `travel/index.html`: keep, soften or drop

**Open question**

- Does Night Side stay at andreative.com/travel or get its own domain?
