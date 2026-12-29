#!/usr/bin/env bash
# Puts the folder for andreative.com together: the front page at /, Night Side at /travel/.
# A Cloudflare Pages direct upload replaces the whole site, so both have to be in the one folder.
#   scripts/package.sh                    -> dist/andreative/
#   FRONT=path/to/folder scripts/package.sh  uses a front page from somewhere other than andreative/
# It stops if the front page differs from the one that is live, so an old copy can't replace a newer one by accident.
# STALE_OK=1 skips that check, for when you do mean to change the front page.
set -euo pipefail
cd "$(dirname "$0")/.."
out=dist/andreative
front=${FRONT:-andreative}
if [ -z "${STALE_OK:-}" ]; then
  live=$(mktemp); trap 'rm -f "$live"' EXIT
  curl -fsS -m 60 https://andreative.com/ -o "$live" || { echo "Could not read the live front page to compare. STALE_OK=1 skips this." >&2; exit 1; }
  # Cloudflare strips its own email_off comments when it serves the page.
  if ! cmp -s <(sed -E 's/<!--\/?email_off-->//g' "$front/index.html") <(sed -E 's/<!--\/?email_off-->//g' "$live"); then
    echo "Stopped: $front/index.html is not the front page that is live now ($(wc -c <"$front/index.html") bytes here, $(wc -c <"$live") live)." >&2
    echo "Uploading would replace it. Point FRONT at the current source, or set STALE_OK=1 if you mean to." >&2; exit 1
  fi
fi
rm -rf "$out"; mkdir -p "$out"
cp -R "$front"/. "$out/"
cp -R travel "$out/travel"

page="$out/travel/index.html"
grep -q '<link rel="canonical" href="https://andreative.com/travel/">' "$page" || { echo "travel: canonical is not /travel/" >&2; exit 1; }
# The page carries its own fonts, pictures and textures. Anything else it tries to load could break under /travel/.
if grep -oE "(src|srcset)=[\"'][^\"']{1,200}|url\((\"|')?[^)\"']{1,200}|<link[^>]*rel=\"(stylesheet|preload)\"[^>]*" "$page" \
  | grep -vE "data:|static\.cloudflareinsights\.com"; then echo "travel: the files above are not inside the page" >&2; exit 1; fi
# Every #link has to land on something.
while read -r id; do grep -qE "id=\"$id\"" "$page" || { echo "travel: #$id goes nowhere" >&2; exit 1; }; done \
  < <(grep -oE 'href="#[A-Za-z0-9_-]+"' "$page" | sed 's/href="#//;s/"//' | sort -u)
echo "Ready: $out"; find "$out" -type f -exec du -h {} +
