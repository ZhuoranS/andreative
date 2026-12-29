# Andreative / Andrew Su

- andreative/ — andreative.com (stealth Red Room)
- travel/ — andreative.com/travel/ (Night Side; travel, one reel at a time)
- andrewsu/ — andrewsu.andreative.com (5/15/30/∞ rationing)

Deployed via Cloudflare Pages direct upload.

## Preview and deploy

No build step: each site is one self-contained `index.html`. `travel/` lives at a path on andreative.com, and a direct
upload replaces the whole site, so upload the two together:

```bash
scripts/package.sh
python3 -m http.server 8000 -d dist/andreative
```

Then open http://localhost:8000/travel/. To publish, upload `dist/andreative` to the Pages project that serves
andreative.com, from the dashboard or with:

```bash
npx wrangler pages deploy dist/andreative --project-name <project> --branch <production branch>
```

Adding `?globe=still` to the address shows the version without WebGL; `?globe=live` forces WebGL on.
New trips: see ADDING A TRIP in `travel/index.html`. Decisions and feedback: `docs/travel-feedback-log.md`.
