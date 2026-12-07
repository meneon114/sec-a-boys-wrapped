# /// script
# requires-python = ">=3.12"
# dependencies = ["psycopg[binary]>=3.2"]
# ///
"""Download top-reacted & stream-candidate video attachments to data/media/videos/<message_id>__<attachment_fbid>.mp4.
fbcdn playable_url links are signed and expire; run right after decode.py."""
import json
import os
import subprocess
import sys
import time

import psycopg

root = sys.argv[1] if len(sys.argv) > 1 else os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
out = os.path.join(root, "data", "media", "videos")
os.makedirs(out, exist_ok=True)
limit = int(sys.argv[2]) if len(sys.argv) > 2 else 60

with psycopg.connect("postgresql://wrapped:wrapped@127.0.0.1:5544/wrapped") as con:
    rows = con.execute("""
      select a.message_id, a.attachment_fbid, a.playable_url, count(r.actor_id) as n_rx
      from attachments a
      left join reactions r on r.message_id = a.message_id
      where a.playable_url is not null
        and (a.attachment_type = 4 or coalesce(a.mime, '') like 'video/%%')
      group by a.message_id, a.attachment_fbid, a.playable_url
      order by n_rx desc, a.message_id desc
      limit %s
    """, (limit,)).fetchall()

stats = {"ok": 0, "skipped_existing": 0, "failed": []}
seen = set()
for mid, fbid, url, n_rx in rows:
    if (mid, fbid) in seen:
        continue
    seen.add((mid, fbid))
    safe_mid = mid.replace("/", "_").replace("\\", "_")
    name = f"{safe_mid}__{fbid}.mp4"
    path = os.path.join(out, name)
    if os.path.exists(path) and os.path.getsize(path) > 0:
        stats["skipped_existing"] += 1
        continue
    r = subprocess.run(
        ["curl.exe", "-sS", "-L", "--max-time", "120", "-o", path, "-w", "%{http_code} %{content_type}", url],
        capture_output=True, text=True
    )
    code, _, ctype = r.stdout.partition(" ")
    if r.returncode == 0 and code == "200" and os.path.getsize(path) > 1024 and ("video" in ctype or "octet-stream" in ctype or "mp4" in ctype):
        stats["ok"] += 1
    else:
        if os.path.exists(path):
            os.remove(path)
        stats["failed"].append({"message_id": mid, "fbid": fbid, "n_rx": n_rx, "http": r.stdout, "err": r.stderr[:200]})
    time.sleep(0.3)

print(json.dumps({**stats, "failed_n": len(stats["failed"]), "failed": stats["failed"][:10], "candidates": len(rows)}, indent=1))
