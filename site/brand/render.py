# /// script
# requires-python = ">=3.12"
# dependencies = ["pillow>=11"]
# ///
"""Windows port of site/brand/render.sh: renders icon.html and og.html into ../public with headless Chrome."""
import os
import pathlib
import subprocess
import tempfile
from PIL import Image

BRAND = pathlib.Path(__file__).resolve().parent
OUT = BRAND.parent / "public"
CHROME_CANDIDATES = [
    r"C:\Program Files\Google\Chrome\Application\chrome.exe",
    r"C:\Program Files (x86)\Google\Chrome\Application\chrome.exe",
]
CHROME = next((c for c in CHROME_CANDIDATES if os.path.exists(c)), None)
if not CHROME:
    raise RuntimeError("Chrome executable not found")


def shot(rel_url: str, w: int, h: int, dst: pathlib.Path):
    file_part, sep, query = rel_url.partition("?")
    uri = (BRAND / file_part).as_uri() + (sep + query if sep else "")
    subprocess.run(
        [
            CHROME,
            "--headless=new",
            "--disable-gpu",
            "--hide-scrollbars",
            "--force-device-scale-factor=1",
            "--default-background-color=00000000",
            "--virtual-time-budget=3000",
            f"--window-size={w},{h}",
            f"--screenshot={dst}",
            uri,
        ],
        check=True,
        stdout=subprocess.DEVNULL,
        stderr=subprocess.DEVNULL,
    )


with tempfile.TemporaryDirectory() as tmp:
    tmp_path = pathlib.Path(tmp)
    shot("icon.html?size=512&shape=full", 512, 512, OUT / "icon-512.png")
    shot("icon.html?size=192&shape=full", 192, 192, OUT / "icon-192.png")
    shot("icon.html?size=180&shape=full", 180, 180, OUT / "apple-touch-icon.png")
    shot("icon.html?size=64&shape=round", 64, 64, tmp_path / "fav64.png")
    shot("icon.html?size=32&shape=round", 32, 32, tmp_path / "fav32.png")
    shot("icon.html?size=16&shape=round", 16, 16, tmp_path / "fav16.png")
    shot("og.html", 1200, 630, OUT / "og.png")
    imgs = [Image.open(tmp_path / f"fav{n}.png").convert("RGBA") for n in (16, 32, 64)]
    imgs[2].save(OUT / "favicon.ico", sizes=[(16, 16), (32, 32), (64, 64)], append_images=imgs[:2])

print("brand assets rendered OK")
