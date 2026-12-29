# Night Side (andreative.com/travel/): feedback log

Newest first. Add an entry whenever feedback comes in or a design decision changes.
Each entry: what was said, what changed, what is still open.

## 29 December 2026: navigation, places, globe

### Feedback received (the brief)

1. Look at the repo first; keep its conventions; don't break the current site.
2. Dark, filmic, cinema-literate; places presented as scenes; clear navigation between globe, stories, index and about.
3. A photorealistic globe at the centre: real textures, night lights, atmosphere, smooth turning, destination selection, a graceful fallback.
4. Its own design language, not a reskin of the main site.
5. Keep this log.
6. Must work at andreative.com/travel/.

### Changes made in response

| Brief | Change |
| --- | --- |
| 2 | The bar at the bottom now carries Globe, Reels, Places and About, and marks where you are. Inside a reel it has All reels and Map. |
| 2 | **Places** (`#places`): an index by town, in the order they lose the sun, with a live countdown to sunset. Built from the posts, so there is no second list to maintain. |
| 2 | **About** (`#about`): what it is, what you're looking at, what it isn't. Uses only claims the page already made. |
| 3 | Turning the globe on the opening shot makes the title step aside and shows the rings, so a reel can be picked there. |
| 3 | In Places the globe comes in close and each town is a ring. A row lights its ring, and a ring lights its row; a ring opens the first scene there. |
| 3 | The dark limb has faint airglow, and night clouds are just visible. Before, the night edge vanished into the background. |
| 4 | The main site is linked from the top left. Nothing visual is shared. |
| 6 | `scripts/package.sh` puts the front page and `/travel/` in one folder and checks it. |

### Bugs fixed

- Opening `/travel/#delta` directly skipped the map and landed on the essay below it.
- In Chromium at phone width, the top of the globe on the reels shelf was painted over in black. Cause: an opaque background on the scrolling film strip.
- Jumping to a scene did not move keyboard focus to it.
- Shenzhen's and Shekou's labels overlapped on phones.
- Five list items had a stray closing tag.

### Decisions

- **Refined, not rebuilt.** The existing page already had the concept, the globe and one finished reel.
- **Still one self-contained file.** It matches the other two sites, and nothing can break under `/travel/`. The cost is a 2.1 MB page that can't be cached in parts.
- **No invented destinations.** There is one reel, so there is one ring on the whole earth. The rest of the globe says so.
- **The globe does not spin by itself.** It is framed on where the sun is setting now. It turns by hand, with momentum.
- **Sunsets in Places are countdowns, not clock times**, so they need no time zone or daylight-saving data.

### Open questions

1. **Blocks deploy.** The live front page (260,874 bytes) is newer than `andreative/index.html` in this repo (231,139).
   Where is its source? Packaging stops until it is here, because an upload replaces both pages.
2. How is the upload done now, and what is the Cloudflare Pages project called? See the README.
3. Which journey is reel two?
4. Should the front page link to `/travel/`? It is deliberately silent, so it was left alone.
5. Should shared links have a preview picture? There is none at present.
6. Is 2.1 MB in one file acceptable on phones, or should textures become separate files?
