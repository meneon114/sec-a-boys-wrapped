"""Check a labels file against its input chunk.

Usage: python3 analysis/check_labels.py NN     (e.g. 03)
Prints missing ids, bad lines and invalid values. Exit code 0 only when complete and valid.
"""
import json
import sys

KINDS = {"question", "answer_help", "info_share", "announcement", "planning", "academic", "joke", "roast",
         "brag_larp", "complaint", "hype_celebrate", "wholesome_support", "agreement", "greeting", "drama", "random"}
TOPICS = {"exam", "class", "assignment", "routine", "teacher", "result", "food", "event", "sports", "tech",
          "money", "meme", "travel", "other"}

nn = sys.argv[1].zfill(2)
want = [json.loads(l)["id"] for l in open(f"data/analysis/chunks/chunk_{nn}.jsonl", encoding="utf-8")]
got, bad, invalid = {}, [], []
try:
    lines = open(f"data/analysis/labels/chunk_{nn}.jsonl", encoding="utf-8").read().splitlines()
except FileNotFoundError:
    lines = []
for i, l in enumerate(lines, 1):
    if not l.strip():
        continue
    try:
        o = json.loads(l)
    except Exception:
        bad.append(i)
        continue
    got[o.get("id")] = o
    probs = []
    if o.get("kind") not in KINDS: probs.append("kind")
    if o.get("topic") not in TOPICS: probs.append("topic")
    for k in ("funny", "savage", "wholesome"):
        if o.get(k) not in (0, 1, 2): probs.append(k)
    for k in ("larp", "helpful", "asks_help", "highlight"):
        if o.get(k) not in (0, 1): probs.append(k)
    if probs:
        invalid.append((o.get("id"), probs))
missing = [m for m in want if m not in got]
extra = [g for g in got if g not in set(want)]
print(json.dumps({"input": len(want), "labelled": len(got), "missing": len(missing), "first_missing": missing[:5],
                  "bad_json_lines": bad[:10], "invalid": invalid[:10], "n_invalid": len(invalid), "unknown_ids": extra[:5]}))
sys.exit(0 if not missing and not bad and not invalid else 1)
