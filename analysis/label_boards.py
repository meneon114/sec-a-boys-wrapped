"""Label-based leaderboards → data/analysis/label_boards.json

Needs data/analysis/labels/chunk_*.jsonl (Haiku labels), data/analysis/timeline.jsonl and
data/analysis/people.json (from stats.py). Each board has raw counts plus a per-message rate for
people with 30+ labelled messages, so prolific yappers don't win everything automatically.
"""
import glob
import json
import os
from collections import Counter, defaultdict

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
A = os.path.join(ROOT, "data", "analysis")

labels = {}
for f in sorted(glob.glob(os.path.join(A, "labels", "chunk_*.jsonl"))):
    for line in open(f, encoding="utf-8"):
        line = line.strip()
        if line:
            try:
                o = json.loads(line)
                labels[o["id"]] = o
            except Exception:
                pass

tl = {}
for line in open(os.path.join(A, "timeline.jsonl"), encoding="utf-8"):
    o = json.loads(line)
    tl[o["id"]] = o
ppl = json.load(open(os.path.join(A, "people.json"), encoding="utf-8"))
people = ppl["people"]
name2pid = {}
for pid, p in people.items():
    for n in p["names"]:
        if n:
            name2pid[n] = pid
disp = lambda pid: people.get(pid, {}).get("display", pid)

focus = {}
for f in sorted(glob.glob(os.path.join(A, "focus", "larp_*.jsonl"))):
    for line in open(f, encoding="utf-8"):
        try:
            o = json.loads(line)
        except Exception:
            continue
        if o.get("id"):
            focus[o["id"]] = o
larp_types = defaultdict(Counter)

n_lab = Counter()
score = defaultdict(Counter)   # board → pid → value
ev = defaultdict(lambda: defaultdict(list))  # board → pid → [(weight, id)]
kind_by_pid = defaultdict(Counter)
topic_by_month = defaultdict(Counter)
highlights = []

for mid, l in labels.items():
    m = tl.get(mid)
    if not m:
        continue
    pid = name2pid.get(m["who"], m["who"])
    n_lab[pid] += 1
    kind_by_pid[pid][l.get("kind")] += 1
    topic_by_month[m["t"][:7]][l.get("topic")] += 1
    nre = len(m.get("reacts", ""))
    laughs = sum(m.get("reacts", "").count(e) for e in ("😆", "😂", "🤣", "😹"))

    def hit(board, w, weight=None):
        if w:
            score[board][pid] += w
            ev[board][pid].append((weight if weight is not None else w * 10 + nre, mid))

    fz = focus.get(mid)
    base = 1 if (l.get("larp") or l.get("kind") == "brag_larp") else 0
    lv = max(fz["larp"] if fz else 0, base)
    if fz:
        larp_types[pid][fz["type"]] += 1
    hit("larper", lv, weight=lv * 10 + nre)
    hit("helper", l.get("helpful", 0) + (1 if l.get("kind") == "answer_help" else 0))
    hit("comedian", l.get("funny", 0), weight=l.get("funny", 0) * 5 + laughs)
    hit("savage", l.get("savage", 0))
    hit("wholesome", l.get("wholesome", 0))
    hit("help_seeker", l.get("asks_help", 0))
    hit("hype", 1 if l.get("kind") == "hype_celebrate" else 0)
    hit("complainer", 1 if l.get("kind") == "complaint" else 0)
    hit("drama", 1 if l.get("kind") == "drama" else 0)
    hit("roaster", 1 if l.get("kind") == "roast" else 0)
    hit("announcer", 1 if l.get("kind") == "announcement" else 0)
    hit("planner", 1 if l.get("kind") == "planning" else 0)
    hit("info_hub", 1 if l.get("kind") == "info_share" else 0)
    hit("academic", 1 if l.get("kind") == "academic" else 0)
    hit("food", 1 if l.get("topic") == "food" else 0)
    hit("exam_panic", 1 if l.get("topic") in ("exam", "result") and l.get("kind") in ("complaint", "question", "drama") else 0)
    if l.get("highlight"):
        highlights.append({"id": mid, "t": m["t"], "who": m["who"], "pid": pid, "text": m.get("text"), "en": l.get("en"),
                           "reacts": m.get("reacts", ""), "kind": l.get("kind"), "funny": l.get("funny"), "savage": l.get("savage"),
                           "reply_to_who": m.get("reply_to_who"), "reply_to_text": m.get("reply_to_text")})

TITLES = {
    "larper": ("Top Larper", "Most flexing, fake confidence, big claims and role-play"),
    "helper": ("Top Helper", "Most helpful answers and useful info for others"),
    "comedian": ("Class Clown", "Highest total 'funny' score from the labels"),
    "savage": ("Savage Mode", "Most savage or brutal lines"),
    "roaster": ("Roast Master", "Most roasts and teasing"),
    "wholesome": ("Wholesome Human", "Most wholesome and supportive messages"),
    "help_seeker": ("Bhai Ektu Help", "Asks the group for help the most"),
    "hype": ("Hype Man", "Most celebrating and hyping others"),
    "complainer": ("Professional Complainer", "Most complaints and rants"),
    "drama": ("Drama Royalty", "Most drama-tagged messages"),
    "announcer": ("Town Crier", "Most announcements"),
    "planner": ("Event Manager", "Most planning and logistics"),
    "info_hub": ("Info Hub", "Shares the most information and resources"),
    "academic": ("Academic Weapon", "Most academic discussion"),
    "food": ("Foodie", "Talks about food the most"),
    "exam_panic": ("Exam Panic Button", "Most panicking, complaining or asking about exams and results"),
}
out = {"boards": {}, "archetypes": {}, "topics_by_month": {k: dict(v) for k, v in sorted(topic_by_month.items())}}
for key, (title, desc) in TITLES.items():
    raw = score[key]
    rows = [{"pid": p, "name": disp(p), "value": v, "rate": round(v / n_lab[p], 3),
             "evidence": [i for _, i in sorted(ev[key][p], reverse=True)[:3]]} for p, v in raw.most_common(10)]
    rate = sorted(((p, v / n_lab[p]) for p, v in raw.items() if n_lab[p] >= 30), key=lambda x: -x[1])[:10]
    out["boards"][key] = {"title": title, "desc": desc, "rows": rows,
                          "by_rate": [{"pid": p, "name": disp(p), "rate": round(r, 3), "value": raw[p]} for p, r in rate]}
out["boards"]["larper"]["types"] = {disp(p): dict(c) for p, c in larp_types.items()}
out["larp_moments"] = sorted(
    [{"id": i, "level": o["larp"], "type": o["type"], "why": o.get("why"), "who": tl[i]["who"], "t": tl[i]["t"], "text": tl[i].get("text"),
      "reacts": tl[i].get("reacts", ""), "en": labels.get(i, {}).get("en")} for i, o in focus.items() if i in tl],
    key=lambda x: (-x["level"], -len(x["reacts"])))
for pid, kc in kind_by_pid.items():
    if n_lab[pid] >= 20:
        top = [k for k, _ in kc.most_common() if k not in ("agreement", "random")][:2]
        out["archetypes"][disp(pid)] = {"top_kinds": top, "n": n_lab[pid]}
highlights.sort(key=lambda h: (-(len(h["reacts"]) + 3 * (h["funny"] or 0))))
out["highlights"] = highlights
out["coverage"] = {"labelled": len(labels), "timeline_text": sum(1 for m in tl.values() if m.get("text") and not m.get("admin_event") and not m.get("unsent"))}
json.dump(out, open(os.path.join(A, "label_boards.json"), "w", encoding="utf-8"), ensure_ascii=False, indent=1)
print(json.dumps({k: [f"{r['name']} ({r['value']})" for r in v["rows"][:3]] for k, v in out["boards"].items()}, ensure_ascii=False))
print("highlights:", len(highlights), "coverage:", out["coverage"])
