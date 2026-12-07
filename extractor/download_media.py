# /// script
# requires-python = ">=3.12"
# dependencies = ["psycopg[binary]>=3.2"]
# ///
# Download image attachments to data/media/<message_id>__<attachment_fbid>.<ext> and write data/media/index.json.
# Re-runnable: skips files that already exist. Usage: uv run extractor/download_media.py .
# fbcdn URLs are signed and expire; run right after decode.py. Skips videos (attachment_type 4).
import concurrent.futures
import json, os, subprocess, sys, time
import psycopg

root = sys.argv[1]
out = os.path.join(root, "data", "media")
os.makedirs(out, exist_ok=True)
EXT = {"image/jpeg": "jpg", "image/png": "png", "image/webp": "webp", "image/gif": "gif"}

with psycopg.connect("postgresql://wrapped:wrapped@127.0.0.1:5544/wrapped") as con:
    rows = con.execute("""
      select message_id, attachment_fbid, kind, attachment_type, mime, preview_url
      from attachments
      where preview_url is not null and mime like 'image/%%'
        and not (kind = 'insertBlobAttachment' and attachment_type = 4)   -- video thumbnails
      order by (kind <> 'insertBlobAttachment'), kind desc, message_id""").fetchall()

index, seen, stats = {}, set(), {"ok": 0, "skipped_existing": 0, "dup_url": 0, "failed": []}
todo = []
for mid, fbid, kind, atype, mime, url in rows:
    if (mid, url) in seen:
        stats["dup_url"] += 1
        continue
    seen.add((mid, url))
    name = f"{mid}__{fbid}{'_item' if kind == 'insertAttachmentItem' else ''}.{EXT.get(mime, 'img')}"
    path = os.path.join(out, name)
    entry = {"file": name, "fbid": fbid,
             "kind": {"insertBlobAttachment": "photo", "insertStickerAttachment": "sticker"}.get(kind, "link_preview"),
             "attachment_type": atype, "mime": mime}
    avif = path.rsplit(".", 1)[0] + ".avif"
    if os.path.exists(avif):
        path, entry["file"], entry["mime_actual"] = avif, os.path.basename(avif), "image/avif"
    if os.path.exists(path) and os.path.getsize(path) > 0:
        stats["skipped_existing"] += 1
        index.setdefault(mid, []).append(entry)
        continue
    todo.append((mid, fbid, kind, path, entry, url))


def fetch_one(item):
    mid, fbid, kind, path, entry, url = item
    r = subprocess.run(["curl.exe", "-sS", "-L", "--max-time", "45", "-o", path, "-w", "%{http_code} %{content_type}", url],
                       capture_output=True, text=True)
    code, _, ctype = r.stdout.partition(" ")
    if r.returncode == 0 and code == "200" and ctype.startswith("image/") and os.path.exists(path) and os.path.getsize(path) > 0:
        with open(path, "rb") as fh:
            hdr = fh.read(12)
        if hdr[4:12] == b"ftypavif":
            nf = path.rsplit(".", 1)[0] + ".avif"
            os.replace(path, nf)
            entry["file"], entry["mime_actual"] = os.path.basename(nf), "image/avif"
        return ("ok", mid, entry)
    if os.path.exists(path):
        os.remove(path)
    return ("fail", mid, {"message_id": mid, "fbid": fbid, "kind": kind, "http": r.stdout, "err": r.stderr[:200]})


print(f"Downloading {len(todo)} remaining images ({stats['skipped_existing']} already on disk)...", flush=True)
with concurrent.futures.ThreadPoolExecutor(max_workers=6) as ex:
    for i, (status, mid, payload) in enumerate(ex.map(fetch_one, todo), 1):
        if status == "ok":
            stats["ok"] += 1
            index.setdefault(mid, []).append(payload)
        else:
            stats["failed"].append(payload)
        if i % 50 == 0 or i == len(todo):
            print(f"  progress {i}/{len(todo)} (ok={stats['ok']}, fail={len(stats['failed'])})", flush=True)

json.dump(index, open(os.path.join(out, "index.json"), "w", encoding="utf-8"), indent=1)
print(json.dumps({**stats, "failed_n": len(stats["failed"]), "failed": stats["failed"][:10], "messages": len(index),
                  "files": sum(len(v) for v in index.values())}, indent=1))
