# Andreative / Andrew Su

- andreative/ — andreative.com (stealth Red Room)
- andrewsu/ — andrewsu.andreative.com (5/15/30/∞ rationing)
- travel/ — andreative.com/travel (Almost Familiar: a travel journal of places you feel you have been before)

Every push to `main` deploys through Cloudflare Pages.

There is no build step and there are no dependencies.

- `andreative/` and `andrewsu/` are each one self-contained `index.html`, with type, images and shaders embedded. `andreative/about/` is andreative.com/about/.
- `travel/index.html` is the front of Almost Familiar: the published stories, then the atlas of every place on the globe. Each story is a page in a folder beside it, such as `travel/thirteen-hours/`, and the notes at the top of each file say how to add one. Old `/travel/#alila` addresses are sent on to the story by a few lines in the head of the front page.
- `travel/assets/` holds what those pages and About share: one stylesheet, one script, the type, the pictures and the maps of the earth. Pictures are named by width (`harbour-800.webp`) and listed in `srcset`. Browsers keep these files for a year, so **never change one under the same name**: copy `journal-2.css` to `journal-3.css`, edit that, and point the pages at it. The old number can go once no open page needs it. The same goes for the script and the pictures.
- Three scripts, each with a number, see to the names on the globe. `journal-N.js` is the page, `names-N.js` a worker that looks ahead for the spots of the names up close, and `place-N.js` what both have in common: where a name may stand, and nothing of the page, the clock or the elements. The worker names its `place-N.js` and the page names the worker, so a new `place-N.js` means a new number for all three. A name gets its place in one of three ways:
  - **Anchored** (`Place.anchored`): it stands by its own dot. The spots are tried in order, and it takes the first that is clear, or the best where it must stand somewhere. So do the names of stories and regions, the place in hand, the places to come, ordinary names, names with a line, and drawings that are added afterwards.
  - **Shared out** (`Place.shared`): the places of a cluster are shared out to its left and right, all at once. Up to 7 places every way is tried; beyond that at most 64 ways, 18 names and 12 thousandths of a second. The page tells it the time, so the same question always has the same answer.
  - **Planned** (`Place.planned`): at the closest, the name goes where the worker has put it.

  In `chart()` in `journal-N.js` all of this is decided first, without touching the page; `show` then puts on the page what has changed.
- `tools/atlas.js` writes the atlas and the markers on the still globe into `travel/index.html`, so that they are there without any script. Run it after adding a story or a place.
- `tools/checks/` holds the globe's checks: the front page keeps its names, its finger-sized links and no dead space (`front.js`), names stay up all the way in, with or without WebGL (`zoom.js`), names, drawings and lines never touch (`labels.js`), every mark can be pressed (`taps.js`, `story.js`), nothing moves that should not (`still.js`, `pinch.js`), every region opens with all its names (`regions.js`), a crowd of places far denser than any there is holds up no frame (`fans.js`), the rules by which a name gets its place give the right answers without a browser (`place.js`), and what is known to fall short, on very wide and very narrow screens, is no worse and no better than it was (`known.js`, with its lists in `known.json`). `plans.js` looks at the spots worked out for the names up close. `python3 tools/checks/serve.py &`, then `node tools/checks/all.js`, runs them all at 1440, 390 and 320 wide (and the names at 1920), in ten minutes or so on four processors; each can also be run alone, here or against the public address. Run them after adding a place.
  - While working: `all.js --smoke` (under a minute) or `all.js --affected` (what the changes since `origin/main` can have touched, with the neighbours of a new place). `--failed` runs again what failed, `--resume` goes on with a run that was broken off, `--list` only names the checks. What happened is written down in `last.json`, and every failure prints the command that shows just that place again.
  - `labels.js`, `taps.js`, `known.js` and `regions.js` only look at how things come to rest, so they run on a clock of their own (`clock.js`; `--clock=real` for a reader's), and the spots for the names are worked out once and kept while nothing they depend on changes (`kept.js`; `--plans=fresh` to work them out again). `zoom.js`, `front.js`, `still.js` and `pinch.js` run on that clock too, fades and all, but for one of each (`WALL` in `lib.js`; of `front.js` the first painted page of each size, and wherever links are measured), which like `fans.js` and `story.js` run in real time. `labels.js`, `taps.js` and `known.js` are done in browsers that stay (`shared.js`), each on a page of its own; what fails there is run again by itself (`--apart` for all of them).
  - At GitHub: every push to a branch other than `main` that touches the site or the checks has all of them done by eight machines at once (`.github/workflows/checks.yml`), in about two and a half minutes. `manifest.js` shares them out, by the times in `manifest.json`; `tally.js` then holds what was done against that list, and is only content if every check was done, once, and passed. That is the full suite, and can stand for a run here. The browser is always the one of `browser.json`, with letters that are not fitted to the pixels: another rounds them, and finds names elsewhere. Whoever changes its version writes `known.json` anew and looks at what changed. After adding a check: `manifest.js --write`.
  - After changing the checks themselves: `broken.js` spoils the site, and the running of the checks, in some thirty ways and expects each to be noticed, `equal.js` compares what two runs measured (`--record`), and `prove.js --old=COMMIT` runs the older checks and these in turn and compares all they say. `same.js` compares two versions of the globe frame by frame, for a tidy-up that must not change anything; `all.js --against=http://localhost:8802` runs all of its scenes at three sizes, and crowds of 15 and 24, in about five minutes. With `--hurry=1` every look at the clock takes a thousandth of a second, so that what a crowd gives up for want of time is compared too.
  - They need Playwright with Chromium; the site itself does not.
- Beside each `index.html` sit the few files with an address of their own: `og.jpg` or `og-3.jpg` (the 1200 × 630 share card; a changed card needs a new name), `apple-touch-icon.png` and, at each root, `favicon.ico`, `robots.txt`, `sitemap.xml` and `404.html`.

A new story also needs an `<item>` in `travel/feed.xml`, with the day it was published. The field at the end of a story only writes an email in the reader's own mail app: there is no list on a server.

A new page needs two lines: its address in `PAGES` in `functions/[[path]].js`, and a `<loc>` with a `<lastmod>` in `andreative/sitemap.xml`. Change the `<lastmod>`, and `dateModified` in the page, when its content changes. The Cloudflare builds publish only the front `index.html` files, so the Function serves the rest and answers unknown addresses with the 404 page.

---

# Almost Familiar: where it goes next

> **Status: proposal.** Nothing below is built unless it says *exists*. To add a journey to today's site, follow the `STORIES` comment in `travel/index.html`.

**What exists.** A live WebGL earth framed at dusk, and one journey, *Thirteen Hours*: eleven hotels around the Pearl River Delta, in the order the light goes. Below the opening there is a short introduction and an index of previews. The globe also carries routes and places from one list (`PLACES AND ROUTES` in the same file): an upcoming Qatar Airways review, SFO–DOH–HKG, and the four places in the `andrewsu/` bio. The writing already leads with place. The interface is more openly filmic than it should be: reels, scene numbers, sprocket holes, a 25 fps timecode.

**What's next.** More places, a quieter interface, and a second layer for readers who know their films.

**Contents:** [Concept](#1-concept) · [Globe](#2-the-globe) · [Navigation](#3-navigation) · [Editorial system](#4-editorial-system) · [Launch slate](#5-launch-slate) · [Tech](#6-tech) · [Risks](#7-risks) · [Roadmap](#8-roadmap)

## 1. Concept

### The name: Almost Familiar

**A travel journal of places you feel you have been before.** Travel, in the order the light goes: a magazine of places, hotels and journeys, arranged by the hour you'd want to be there, and entered through a live earth where evening is always arriving somewhere.

- **Why the name:** a place can feel known before you arrive, from a film, a book, someone's story, or simply the light at that hour. Stories should earn the feeling, never announce it.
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

**Cinema should be detectable in the editor's taste before it is detectable in the subject matter.** The test: remove every film reference. If the page is no longer worth reading, it isn't ready.

### Former and alternate names

- **Night Side.** *The former name.* It matched the dusk globe, but suggested nightlife and left little room for daytime stories. The globe and the hours stay.
- **Local Time** or **Second Light.** *One place, one hour.* Quieter and more photographic, with little room for journeys. *Local Time* becomes a department.
- **Stand-In.** *Places that played somewhere else.* Openly for cinephiles, so too narrow to lead. It survives as an occasional story.

## 2. The globe

**First load.** A still photograph of the earth at dusk, composed like a magazine cover, with the title across it and the strapline as its subtitle. If the live globe never arrives, this is the finished page, not an error state. The live earth then takes over in the same position, city lights switching on along the edge. The globe names only places in the journal. No spinner, logo animation or "click to explore". The introduction follows, under *Somewhere the night never quite gets dark.* *(Live dusk and a plain fallback picture exist.)*

**Interaction**

| Input | Result |
|---|---|
| Nothing | The planet turns under fixed light, so the frame always holds somewhere at dusk *(exists)* |
| Drag | Turns with weight, then settles *(exists)* |
| Scroll | Moves on to the journeys. Never hijacked for zoom *(exists)* |
| Pinch or +/− | Three scales only: **earth → region → city**. Closer than that, a 2D map opens |
| Search | One line that takes a place, hotel or story. It also understands film titles, without saying so |

**Pins.** A pin means we have something to say. Launch with **12–18 places**, and never show more than **5–8 labels** at once. All pins look alike: none is marked as a "film" pin.

**Clicking a pin** takes two beats:

1. The globe turns to the place, and the light moves to **the hour we'd go**. A small card appears: place, hour, one sentence on why, and the hotel or story behind it.
2. **Go** eases from the globe into the story's first picture. Escape or Back returns to the exact orientation, zoom and light you left.

**The quiet layer.** Where it applies, the card ends with one small line: *shot here*, *set here* or *standing in for Shanghai*, with the film and year.

**Elsewhere.** Some places are close in ways a map can't show. A card may offer one link to a distant relative, with a sentence saying why: Macau → Lisbon by tile and custard, Kyoto → Copenhagen by wood and restraint, Hong Kong → Bangkok by Wong Kar Wai. The tie can be architecture, migration, food, literature, design, café culture or film. Following it draws one faint arc and turns the globe. A stand-in is simply one kind of Elsewhere. One arc at a time, never a network.

**Light and atmosphere.** Real sun position, a warm terminator, thin blue air and a little grain *(all exist)*. No borders, almost no stars, no lens flare or neon. Labels are HTML type, never drawn into the globe *(exists)*. The earth zooms: pinch, or scroll up over it. One line along its lower edge says so, and goes once somebody has tried *(exists)*. Nearby places gather into a numbered mark and part as you come closer. Cities without a story sit in `<ol id="saved">`: a dot and a name, never a link. Major cities only; suburbs belong to their city. A region that keeps one circle between its places has its own name and drawing beside it: the Côte d’Azur, Emilia-Romagna, Around Paris, the Basque Coast, Andalusia, Rhine-Main, Cologne with Düsseldorf, Tokyo with Yokohama, Shikoku and Sonoma County *(exists)*.

**Two lights.** **Live** is the real sun, and the default, because the opening line depends on it. **Composed** is lit by the editor for each issue, like a cover. A small toggle switches between them; inside a journey, the light follows the story's hour.

**Fallbacks**

| Situation | What happens |
|---|---|
| No WebGL, or a card too slow for it | The same globe, worked out on a plain canvas (`globe-soft-1.js`): it turns, zooms and finds every place *(exists)* |
| Data saver | The cover still, until the globe is touched *(exists)* |
| No script | The cover still *(a plain version exists)* |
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

| Label | What it is |
|---|---|
| **Tonight** | The globe, and wherever evening is now |
| **Journeys** | Every story, newest first |
| **Places** | Cities, hotels and streets, A to Z |
| **Notes** | Who makes this, how it's checked, credits, corrections, and every film mentioned |

*Tonight* carries the only faint echo. The list of films at the bottom of *Notes* is there for whoever goes looking. *(Alternative considered: Atlas / Journal / Index. Clearer, but it could belong to any magazine.)*

On today's page the timecode is now the local time of the stop you are reading, scene numbers are now *Hotel 2 of 11*, and the reels are called stories.

**Browse by time.** Borrow the question from `andrewsu/`: *How long do you have?* **An evening**, **a weekend**, **a week**. It filters journeys better than any tag cloud.

**Globe ↔ editorial**

- Every story has coordinates, an hour and a date. Those three fields drive its pin, its light and its place in the list.
- Inside a journey, the earth shrinks to a thumbnail in the bar and follows the stops. Tap it to pull back to the map at that point.
- Every place name in a story is a way back to the globe.
- Stories end on two exits: **nearby** (close on the map) and **elsewhere** (close in spirit).

## 4. Editorial system

**Typography.** Keep the four voices in `travel/`, but rebalance them: a light display serif for titles, a text serif for reading, an italic for asides, and the camera face only for the clock. Jean-Luc stays with the parent sites; Almost Familiar should be a sibling, not a copy.

**Grid.** Twelve columns, one idea per screen. Keep the existing layouts (full, half, strip, tall, small, plate, type) and add **essay**, a plain 65-character column for 2,000 words and up. Long reading never happens over a moving picture.

**Photography**

- **Original pictures of real places carry the magazine:** available light, the right hour, people only as they happen to be.
- **Cinema shows in the eye, not the subject:** patient wide frames, windows and doorways, a sequence that cuts well.
- **Film stills are rare.** Cleared, small, in their original aspect ratio, never casually cropped, never a cover.
- **Captions are writing.** Each one adds something the picture can't say, as well as what it really shows.
- **Rough mix:** 75–85% original photography, 5–10% film stills, the rest archive pictures and maps.
- No AI-generated places, ever.

**Departments**

| Department | The idea |
|---|---|
| **Local Time** | One place at a particular hour |
| **A Good Arrival** | Ferries, trains, harbours: the approach as the point |
| **Rooms** | One hotel, from check-in to morning |
| **On Foot** | One neighbourhood, one walk, somewhere to sit down |
| **Long Weekend** | A plan that works, with the timings checked |
| **Then & Now** | An archive picture and the same view today. Its quiet variant is the **reverse shot**: what was behind the original camera |
| **Seen Before** | *The film-led one.* Why a place feels familiar: doubles, festivals, a great old cinema |

Any story may end with **Before You Go**: one film, book or record for the plane.

**Balance.** About 85% travel-first and 15% openly film-led, measured over a year. Up to half of all stories may carry a film note; the rest carry none.

**Issues and evergreen.** Four issues a year, each a season with a theme, one essay and five or six journeys. Stories stay on the globe permanently with a *last checked* date.

**House rules, kept from *Thirteen Hours*.** Say whether you've been (*a wish, not a stay*). Say what each picture really shows. Show how facts were checked, and publish corrections. Nobody pays to be here.

**How sure we are.** Every location claim shows its level: **visited** (we stood there), **confirmed** (production records or the owner), **corroborated** (two independent sources) or **disputed** (we say who disagrees). Anything weaker isn't published.

## 5. Launch slate

*Issue One: After Dark.* It joins *Thirteen Hours*, which stays as the opening journey. These are pitches: every fact must reach one of the levels above before publication.

| # | Story | Department | The undertone |
|---|---|---|---|
| 1 | **Happiness Street, After Dinner.** One lane in old Macau, walked twice, before the casinos | On Foot | It stood in for Shanghai in *Indiana Jones and the Temple of Doom* |
| 2 | **Vienna, After the Concert.** Late supper, wet cobbles, the last tram | Local Time | Before You Go: *The Third Man* |
| 3 | **Waiting for Sunset in Saint-Jean-de-Luz.** A Basque harbour town with nothing to do but look west | Long Weekend | Rohmer's *The Green Ray* waited here too |
| 4 | **Kamakura by Local Train.** Temples, the sea, lunch, home by dark | On Foot | Ozu's grave, given one sentence |
| 5 | **Rooms That Face West.** Hotels chosen by where the sun goes down | Rooms | None |
| 6 | **The Last Boat.** Three harbour cities, approached on the final ferry | A Good Arrival | None |
| 7 | **Four Waters.** Shichahai, Lake Michigan, the East River, the Bay: an essay on living beside water, from the bio in `andrewsu/` | Essay | None |
| 8 | **Where It Never Gets Dark.** Lapland in June, the one place this magazine's premise fails | Local Time | Sodankylä's Midnight Sun Film Festival, 16–20 June 2027 |
| 9 | **The Hong Kong That Was Bangkok.** Two cities, and the one *In the Mood for Love* made from them | Seen Before | Film-led |
| 10 | **Bologna in the Afternoon.** Porticoes, a long lunch, and old films at Il Cinema Ritrovato, 19–27 June 2027 | Seen Before | Film-led |
| 11 | **Macau, by Way of Lisbon.** Tiles, custard and paving, followed home across the world | Elsewhere | None |

Two are film-led, five carry a note and four have none.

## 6. Tech

Sized for two or three people: an editor, a designer-developer and a part-time photographer and picture researcher.

**Globe**

| Option | For | Against |
|---|---|---|
| **Keep the current custom WebGL2 earth** *(recommended)* | Full art direction; exists, looks right, tiny, no fees or keys | Custom code to maintain; close-ups need imagery prepared per region |
| Three.js / React Three Fiber | Same art direction, easier hiring. The first choice if the shader is ever rebuilt | A rewrite and more weight for the same picture today |
| MapLibre globe | Quick, good labels and data | Looks like a map, not a photograph |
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
- `FilmNote` *(optional, attached to a place)*: film, director, year, **shot / set / standing in for**, level of certainty, sources
- `Elsewhere` *(optional)*: from place, to place, kind of tie, one-sentence reason
- `Picture`: caption, what it really shows, aspect ratio, rights holder, licence, expiry, clearance status

`Place` and its best hour are the asset worth owning. A story must publish cleanly with no `FilmNote` or `Elsewhere` at all, but not with an uncleared `Picture`: the build stops. Existing attributes (`data-at`, `data-time`, `data-date`) map onto this directly.

## 7. Risks

| Risk | Answer |
|---|---|
| **The undertone becomes the theme** | Apply the principle in section 1 at every edit, and count film-led stories per issue |
| **So subtle that nobody notices** | Film notes stay specific and correct. One exact detail beats ten references |
| **Just another beautiful travel site** | The hour is the angle. No story runs without a reason for its time of day |
| **The globe eats the magazine** | Every story must work with the globe switched off. Fund writing before shaders |
| **Wrong facts, stale hotels** | Visible certainty levels, a visible *last checked* date, corrections in Notes |
| **Picture rights** | Commission first. A credit is not a licence, least of all for film stills |
| **The same ten films** | Look past the familiar canon: if Wong Kar Wai appears, so does Ann Hui |
| **The same ten cities** | No more than half of any issue from Europe and North America; commission local writers |
| **Harming fragile places** | No exact pins for private homes or sensitive sites; say when not to go |

**Clichés to ban:** flight-path arcs, "hidden gems", infinity pools at golden hour, backs of women in hats, clapperboards, popcorn, countdown leaders, "straight out of a Wes Anderson film".

**Premium vs tech demo.** A demo asks you to admire the globe. A magazine uses it to say something, then gets out of the way. The test: *would someone send this story to a friend without mentioning the website?* Premium here means original photography, a real opinion, exact captions, fast pages, and silence unless the reader asks for sound.

## 8. Roadmap

| Phase | Work | Done when |
|---|---|---|
| **0. Prove the balance** | In today's single file: add *Happiness Street* as the second journey (the sprockets, scene numbers and film labels are already gone) | Readers who don't care about film finish it and want to go; a cinephile spots the undertone unprompted |
| **1. Foundation** | Move to Astro, define the schema, split assets, build Places and the essay layout | *Thirteen Hours* is ported with its old links working |
| **2. Issue One** | Six launch pieces, 12–18 places, cover still, live invitation line, two-beat pins, new bar | Every picture cleared, every fact sourced, speed budget met |
| **3. Rhythm** | Remaining pieces, newsletter, *How long do you have?*, Elsewhere, composed light | Issue Two ships on time |
| **4. Only if earned** | Memberships, a print annual, evenings with hotels we'd recommend anyway | Readers ask for it |

**Next steps**

- [ ] Pick two travel-first pieces from the slate to report
- [ ] Price original photography for one journey; it decides how many an issue can hold
- [ ] Sketch the pin card with and without its film note, and check that it stands up without
- [ ] List every filmic label and ornament in `travel/index.html`: keep, soften or drop

**Open question**

- Does Almost Familiar stay at andreative.com/travel or get its own domain?
