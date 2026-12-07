# /// script
# dependencies = ["psycopg[binary]"]
# ///
"""Download member profile pictures (the signed fbcdn URLs in members.profile_pic_url) to
data/media/avatars/<contact_id>.<ext>. Facebook's default silhouette is skipped, so a missing
file means "no photo". Private data: stays in data/ (gitignored)."""
import pathlib
import urllib.request

import psycopg

OUT = pathlib.Path(__file__).resolve().parent.parent / "data/media/avatars"
DEFAULT = "/t1.30497-1/"  # Facebook's grey silhouette

OUT.mkdir(parents=True, exist_ok=True)
with psycopg.connect("postgresql://wrapped:wrapped@127.0.0.1:5544/wrapped") as db:
    rows = db.execute("select contact_id, profile_pic_url from members").fetchall()
ok = skip = fail = 0
for cid, url in rows:
    if not url or DEFAULT in url:
        skip += 1
        continue
    if any((OUT / f"{cid}.{e}").exists() for e in ("jpg", "png", "webp")):
        ok += 1
        continue
    saved = False
    for attempt in range(2):
        try:
            req = urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0"})
            with urllib.request.urlopen(req, timeout=25) as r:
                ext = {"image/png": "png", "image/webp": "webp"}.get(r.headers.get_content_type(), "jpg")
                (OUT / f"{cid}.{ext}").write_bytes(r.read())
            saved = True
            break
        except Exception as e:
            if attempt == 1:
                print(f"warn: {cid} failed: {e}")
    if saved:
        ok += 1
    else:
        fail += 1
print(f"saved {ok}, no photo {skip}, failed {fail}")
