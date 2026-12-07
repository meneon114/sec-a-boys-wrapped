#!/usr/bin/env bash
# Renders the brand assets from icon.html and og.html into ../public with headless Chrome.
# Usage: cd site/brand && ./render.sh
set -euo pipefail
cd "$(dirname "$0")"
OUT=../public
shot() { # url w h out
  google-chrome --headless=new --disable-gpu --hide-scrollbars --force-device-scale-factor=1 \
    --default-background-color=00000000 --virtual-time-budget=3000 \
    --window-size="$2,$3" --screenshot="$4" "file://$PWD/$1" >/dev/null 2>&1
}
shot "icon.html?size=512&shape=full" 512 512 $OUT/icon-512.png
shot "icon.html?size=192&shape=full" 192 192 $OUT/icon-192.png
shot "icon.html?size=180&shape=full" 180 180 $OUT/apple-touch-icon.png
shot "icon.html?size=64&shape=round" 64 64 /tmp/fav64.png
shot "icon.html?size=32&shape=round" 32 32 /tmp/fav32.png
shot "icon.html?size=16&shape=round" 16 16 /tmp/fav16.png
shot "og.html" 1200 630 $OUT/og.png
python3 - <<'PY'
from PIL import Image
imgs = [Image.open(f"/tmp/fav{n}.png").convert("RGBA") for n in (16, 32, 64)]
imgs[2].save("../public/favicon.ico", sizes=[(16, 16), (32, 32), (64, 64)], append_images=imgs[:2])
PY
echo done
