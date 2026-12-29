#!/usr/bin/env bash
# Upload the itch.io build. The version is optional and labels the build on itch.io:
#   npm run build:itch && scripts/itch-deploy.sh 1.3.1
# Needs butler, logged in (`butler login`) or with BUTLER_API_KEY set.
set -euo pipefail

root="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
game="$root/dist-itch/game"
channel='kautiontape/nonet:html'

[ -f "$game/index.html" ] || { echo "no $game/index.html: run npm run build:itch first" >&2; exit 1; }

butler push "$game" "$channel" ${1:+--userversion "$1"}
butler status "$channel"
