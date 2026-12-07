"""Validate data/analysis/focus/larp_NN.jsonl: ids must exist in chunk NN; fields valid."""
import json, sys
nn = sys.argv[1].zfill(2)
ids = {json.loads(l)["id"] for l in open(f"data/analysis/chunks/chunk_{nn}.jsonl", encoding="utf-8")}
ok = bad = unknown = 0; invalid = []
try: lines = open(f"data/analysis/focus/larp_{nn}.jsonl", encoding="utf-8").read().splitlines()
except FileNotFoundError: lines = []
T = {"flex", "fake_confidence", "tall_tale", "roleplay", "main_character", "know_it_all"}
for l in lines:
    if not l.strip(): continue
    try: o = json.loads(l)
    except Exception: bad += 1; continue
    if o.get("done") is True: continue
    if o.get("id") not in ids: unknown += 1; continue
    if o.get("larp") not in (1, 2, 3) or o.get("type") not in T: invalid.append(o.get("id")); continue
    ok += 1
done = any(l.strip() == '{"done":true}' for l in lines)
print(json.dumps({"valid": ok, "bad_json": bad, "unknown_ids": unknown, "invalid": invalid[:5], "done_marker": done}))
sys.exit(0 if not bad and not unknown and not invalid and done else 1)
