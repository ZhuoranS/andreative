#!/usr/bin/env bash
# Puts the folder for andreative.com together: the front page at /, Night Side at /travel/.
# A Cloudflare Pages direct upload replaces the whole site, so both have to be in the one folder.
#   scripts/package.sh            -> dist/andreative/
set -euo pipefail
cd "$(dirname "$0")/.."
out=dist/andreative
rm -rf "$out"; mkdir -p "$out"
cp -R andreative/. "$out/"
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
