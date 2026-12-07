"""Build data/review/index.html: a local page to pick which awards and moments go into the site.

Serve data/ over http (python3 -m http.server 8765 --bind 127.0.0.1 in data/) and open http://127.0.0.1:8765/review/. Selections are kept in the browser's localStorage, and
"Export picks" downloads picks.json, which the site build can consume.
"""
import html
import json
import os

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
A = os.path.join(ROOT, "data", "analysis")
OUT = os.path.join(ROOT, "data", "review")
os.makedirs(OUT, exist_ok=True)

stats = json.load(open(os.path.join(A, "stats.json"), encoding="utf-8"))
lb = json.load(open(os.path.join(A, "label_boards.json"), encoding="utf-8"))
media = json.load(open(os.path.join(ROOT, "data", "media", "index.json"), encoding="utf-8"))
labels = {}
for f in sorted(os.listdir(os.path.join(A, "labels"))):
    for line in open(os.path.join(A, "labels", f), encoding="utf-8"):
        try:
            o = json.loads(line)
            labels[o["id"]] = o
        except Exception:
            pass
tl = {}
for line in open(os.path.join(A, "timeline.jsonl"), encoding="utf-8"):
    o = json.loads(line)
    tl[o["id"]] = o


def msg(mid):
    m = tl.get(mid)
    if not m:
        return None
    imgs = [{"f": x["file"], "k": x.get("kind")} for x in media.get(mid, [])]
    kinds = m.get("media") or []
    note = ""
    if m.get("unsent"):
        note = "Unsent by the sender"
    elif "removed" in kinds:
        note = "Removed by Meta (\"doesn't follow Community Standards\"), content no longer available"
    elif not m.get("text") and not imgs:
        note = {"blob": "Video, voice message or file (not saved)", "xma": "Shared link or post", "item": "Shared link or post"}.get(
            (kinds or [""])[0], "No text")
    return {"id": mid, "who": m["who"], "t": m["t"], "text": m.get("text") or "", "note": note, "en": labels.get(mid, {}).get("en") or "",
            "reacts": m.get("reacts", ""), "reply_to_who": m.get("reply_to_who"), "reply_to_text": m.get("reply_to_text"),
            "media": imgs}


boards = []
for key, b in stats["boards"].items():
    boards.append({"key": "stat:" + key, "src": "stats", "title": b["title"], "desc": b["desc"], "unit": b.get("unit", ""),
                   "rows": [{"name": r["name"], "value": r["value"], "ev": [msg(i) for i in r.get("evidence", []) if msg(i)]} for r in b["rows"][:5]]})
for key, b in lb["boards"].items():
    if key == "academic":
        continue
    boards.append({"key": "label:" + key, "src": "labels", "title": b["title"], "desc": b["desc"], "unit": "score",
                   "rows": [{"name": r["name"], "value": r["value"], "rate": r.get("rate"), "ev": [msg(i) for i in r.get("evidence", [])[:2] if msg(i)]} for r in b["rows"][:5]],
                   "by_rate": [{"name": r["name"], "value": r["rate"]} for r in b.get("by_rate", [])[:5]],
                   "types": b.get("types")})

M = stats["moments"]
moments = {
    "Most reacted": [msg(m["id"]) for m in M["most_reacted"][:20]],
    "Most laughed at (😆)": [msg(m["id"]) for m in M["most_laughed"][:15]],
    "Larp hall of fame": [dict(msg(m["id"]), why=f'{m["type"]} · {m["why"]}') for m in lb["larp_moments"][:30] if msg(m["id"])],
    "Haiku-picked highlights": [msg(h["id"]) for h in lb["highlights"][:50]],
    "Biggest reply threads": [dict(msg(m["id"]), why=f'{m["replies"]} replies') for m in M["biggest_threads"][:10]],
}
moments = {k: [x for x in v if x] for k, v in moments.items()}
days = M["explosive_days"]

data = {
    "totals": stats["group"]["totals"], "months": stats["group"]["months"], "hours": stats["group"]["hours"],
    "weekdays": stats["group"]["weekdays"], "reaction_emoji": stats["group"]["reaction_emoji"],
    "emoji_owners": stats["group"]["emoji_owners"][:10], "pairs": stats["pairs"], "boards": boards, "moments": moments,
    "days": [{"day": d["day"], "messages": d["messages"], "people": d["people"], "top": d["top"], "sample": [msg(s["id"]) for s in d["sample"][:3]]} for d in days],
    "ideas": {},
}

PAGE = r"""<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>CSE SEC A: BOYS Wrapped Review</title>
<script src="https://cdnjs.cloudflare.com/ajax/libs/marked/4.3.0/marked.min.js"></script>
<style>
:root{--bg:#f6f5f2;--card:#fff;--ink:#1d1d1f;--mute:#6b6b70;--line:#e4e2dc;--acc:#5b4bd6;--acc2:#e9e6ff;--pick:#e8f7ee;--pickb:#2f9e5b}
@media (prefers-color-scheme:dark){:root:not([data-theme=light]){--bg:#121214;--card:#1c1c20;--ink:#ececf1;--mute:#9a9aa3;--line:#2c2c33;--acc:#a99bff;--acc2:#2a2546;--pick:#15291d;--pickb:#4cc47f}}
*{box-sizing:border-box}body{margin:0;background:var(--bg);color:var(--ink);font:15px/1.5 system-ui,-apple-system,"Segoe UI","Noto Sans Bengali",sans-serif}
header{position:sticky;top:0;z-index:5;background:var(--bg);border-bottom:1px solid var(--line);padding:12px 16px;display:flex;gap:12px;align-items:center;flex-wrap:wrap}
header h1{font-size:18px;margin:0 auto 0 0}nav a{color:var(--mute);text-decoration:none;margin-right:12px;font-size:14px}nav a:hover{color:var(--ink)}
button{font:inherit;border:1px solid var(--line);background:var(--card);color:var(--ink);border-radius:8px;padding:6px 12px;cursor:pointer}button.primary{background:var(--acc);color:#fff;border-color:var(--acc)}
main{max-width:1180px;margin:0 auto;padding:16px}section{margin:28px 0}h2{font-size:20px;margin:0 0 4px}.sub{color:var(--mute);margin:0 0 14px;font-size:14px}
.grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(320px,1fr));gap:12px}
.card{background:var(--card);border:1px solid var(--line);border-radius:12px;padding:12px 14px;position:relative}
.card.picked{background:var(--pick);border-color:var(--pickb)}
.card h3{font-size:16px;margin:0 32px 2px 0}.card .d{color:var(--mute);font-size:13px;margin-bottom:8px}
.pick{position:absolute;top:12px;right:12px;width:20px;height:20px;accent-color:var(--pickb)}
ol{margin:0;padding-left:20px}li{margin:2px 0}.v{color:var(--mute);font-variant-numeric:tabular-nums}
.tag{display:inline-block;font-size:11px;padding:1px 7px;border-radius:99px;background:var(--acc2);color:var(--acc);margin-left:6px;vertical-align:middle}
.msg{border-left:3px solid var(--line);padding:4px 0 4px 10px;margin:8px 0;font-size:14px;overflow-wrap:anywhere}
.msg .meta{color:var(--mute);font-size:12px;padding-right:28px}.msg .en{color:var(--mute);font-style:italic;font-size:13px}.msg .rt{font-size:12px;color:var(--mute);border-left:2px dashed var(--line);padding-left:8px;margin-bottom:4px}
.msg img{max-width:100%;max-height:220px;border-radius:8px;display:block;margin-top:6px}
.msg img.sticker{max-height:90px;border-radius:0}
.msg .note{color:var(--mute);font-style:italic;font-size:13px}
details summary{cursor:pointer;color:var(--acc);font-size:13px;margin-top:6px}
.bars{display:flex;align-items:flex-end;gap:3px;height:120px;margin:8px 0 4px}.bars div{flex:1;background:var(--acc);border-radius:3px 3px 0 0;min-height:2px;position:relative}
.bars div span{position:absolute;bottom:100%;left:50%;transform:translateX(-50%);font-size:10px;color:var(--mute)}.axis{display:flex;gap:3px;font-size:10px;color:var(--mute)}.axis span{flex:1;text-align:center}
.md{background:var(--card);border:1px solid var(--line);border-radius:12px;padding:8px 18px;overflow-x:auto}.md table{border-collapse:collapse;font-size:13px}.md td,.md th{border:1px solid var(--line);padding:4px 6px;vertical-align:top}
textarea{width:100%;min-height:120px;font:inherit;background:var(--card);color:var(--ink);border:1px solid var(--line);border-radius:12px;padding:10px}
.stats{display:flex;gap:10px;flex-wrap:wrap}.stat{background:var(--card);border:1px solid var(--line);border-radius:12px;padding:10px 14px}.stat b{display:block;font-size:22px}
.tabs button.on{background:var(--acc);color:#fff;border-color:var(--acc)}
@media (max-width:600px){.grid{grid-template-columns:1fr}header{padding:10px 16px}}
</style></head><body>
<header><h1>CSE SEC A: BOYS · review <span class="tag" id="count">0 picked</span></h1>
<nav><a href="#overview">Overview</a><a href="#boards">Awards</a><a href="#moments">Moments</a><a href="#pairs">Pairs</a><a href="#ideas">Ideas</a><a href="#notes">Notes</a></nav>
<button class="primary" onclick="exportPicks()">Export picks</button></header>
<main>
<section id="overview"><h2>Overview</h2><p class="sub">2026 history of CSE SEC A: BOYS. All times are Asia/Dhaka.</p><div class="stats" id="totals"></div>
<div class="grid" style="margin-top:12px"><div class="card"><h3>Messages per month</h3><div id="months"></div></div><div class="card"><h3>Messages by hour</h3><div id="hours"></div></div>
<div class="card"><h3>Top reaction emoji</h3><div id="emoji"></div></div><div class="card"><h3>Emoji ownership</h3><div class="d">Who sends most of each reaction</div><ol id="owners"></ol></div></div>
<h3 style="margin-top:20px">Days the chat exploded</h3><div class="grid" id="days"></div></section>
<section id="boards"><h2>Awards and leaderboards</h2><p class="sub">Tick the ones to include. <span class="tag">stats</span> come from exact counts; <span class="tag">labels</span> come from Claude Haiku's per-message judgements (also shown per message rate).</p><div class="grid" id="boardgrid"></div></section>
<section id="moments"><h2>Moments</h2><p class="sub">Tick individual messages to replay on the site.</p><div class="tabs" id="mtabs"></div><div class="grid" id="mgrid" style="margin-top:12px"></div></section>
<section id="pairs"><h2>Pairs and relationships</h2><div class="grid" id="pairgrid"></div></section>
<section id="ideas"><h2>Brainstormed ideas</h2><p class="sub">Proposals from the two brainstorm models, with risk notes. (The technical versions with formulas are in analysis/ideas/technical/.) Write what you want in Notes.</p><div class="tabs" id="itabs"></div><div class="md" id="idea"></div></section>
<section id="notes"><h2>Notes</h2><p class="sub">Anything else for the build (ideas to keep, people to leave out, naming). Saved with your picks.</p><textarea id="notesbox" placeholder="e.g. keep Gemini #8 lab-group civil war; drop Valentine's day; use Banglish names"></textarea></section>
</main>
<script>
const D = __DATA__;
const esc = s => String(s ?? "").replace(/[&<>"]/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
let picks = {}; try { picks = JSON.parse(localStorage.getItem("secaw-picks") || "{}"); } catch (e) {}
function save(){ try { localStorage.setItem("secaw-picks", JSON.stringify(picks)); } catch (e) {} document.getElementById("count").textContent = Object.keys(picks).length + " picked"; }
function pickBox(key, card, meta){ const cb = document.createElement("input"); cb.type = "checkbox"; cb.className = "pick"; cb.checked = !!picks[key]; card.classList.toggle("picked", cb.checked);
  cb.onchange = () => { if (cb.checked) picks[key] = meta; else delete picks[key]; card.classList.toggle("picked", cb.checked); save(); }; card.prepend(cb); }
const SEG = window.Intl && Intl.Segmenter ? new Intl.Segmenter() : null;
// Messenger stores some reactions without U+FE0F (e.g. bare U+2764), which renders as a black text heart.
function emo(e){ e = String(e).replace(/\uFE0F/g, "");
  if (/^[0-9#*]\u20E3$/.test(e)) return e[0] + "\uFE0F\u20E3";
  if (e.length === 1 && e.charCodeAt(0) >= 0x2190 && e.charCodeAt(0) <= 0x2BFF) return e + "\uFE0F";
  return e; }
function reactSummary(str){ const parts = SEG ? [...SEG.segment(str)].map(x => x.segment) : [...str]; const c = {};
  parts.forEach(e => { const k = emo(e); c[k] = (c[k] || 0) + 1; });
  return Object.entries(c).sort((a, b) => b[1] - a[1]).map(([e, n]) => n > 1 ? `${e} ${n}` : e).join("  "); }
function msgHTML(m){ if (!m) return ""; return `<div class="msg">${m.reply_to_text ? `<div class="rt">↩ ${esc(m.reply_to_who)}: ${esc(m.reply_to_text)}</div>` : ""}<div class="meta">${esc(m.who)} · ${esc(m.t)} ${m.reacts ? "· " + esc(reactSummary(m.reacts)) : ""}</div>${m.text ? `<div>${esc(m.text)}</div>` : ""}${m.note ? `<div class="note">${esc(m.note)}</div>` : ""}${m.en ? `<div class="en">${esc(m.en)}</div>` : ""}${m.why ? `<div class="en">${esc(m.why)}</div>` : ""}${(m.media||[]).map(x => `<img loading="lazy" class="${x.k}" src="../media/${encodeURIComponent(x.f)}" alt="${x.k}">`).join("")}</div>`; }
function bars(el, labels, vals){ const mx = Math.max(...vals, 1); el.innerHTML = `<div class="bars">${vals.map(v => `<div style="height:${100*v/mx}%"><span>${v}</span></div>`).join("")}</div><div class="axis">${labels.map(l => `<span>${esc(l)}</span>`).join("")}</div>`; }
// overview
const T = D.totals; document.getElementById("totals").innerHTML = [["messages", T.messages], ["text messages", T.text_messages], ["reactions", T.reactions], ["active people", T.people_active]].map(([k,v]) => `<div class="stat"><b>${v.toLocaleString()}</b>${k}</div>`).join("");
const mk = Object.keys(D.months); bars(document.getElementById("months"), mk.map(k => k.slice(5)), mk.map(k => D.months[k]));
bars(document.getElementById("hours"), D.hours.map((_, i) => i % 3 ? "" : i), D.hours);
document.getElementById("emoji").innerHTML = Object.entries(D.reaction_emoji.reduce((a, [e, n]) => (a[emo(e)] = (a[emo(e)] || 0) + n, a), {})).sort((a, b) => b[1] - a[1]).slice(0, 10).map(([e, n]) => `<span style="font-size:22px;margin-right:10px">${e}<small class="v" style="font-size:12px"> ${n}</small></span>`).join("");
document.getElementById("owners").innerHTML = D.emoji_owners.map(o => `<li>${emo(o.emoji)} <b>${esc(o.owner)}</b> <span class="v">${Math.round(o.share*100)}% of ${o.total}</span></li>`).join("");
const dg = document.getElementById("days"); D.days.forEach(d => { const c = document.createElement("div"); c.className = "card"; c.innerHTML = `<h3>${d.day} · ${d.messages} msgs</h3><div class="d">${d.people} people · led by ${d.top.map(esc).join(", ")}</div><details><summary>top messages</summary>${d.sample.map(msgHTML).join("")}</details>`; pickBox("day:" + d.day, c, {type: "day", day: d.day}); dg.append(c); });
// boards
const bg = document.getElementById("boardgrid");
D.boards.forEach(b => { const c = document.createElement("div"); c.className = "card";
  const rows = b.rows.map(r => `<li><b>${esc(r.name)}</b> <span class="v">${r.value}${b.unit && b.src === "stats" ? " " + esc(b.unit) : ""}${r.rate != null ? " · " + Math.round(r.rate*100) + "% of msgs" : ""}</span></li>`).join("");
  const ev = b.rows.flatMap(r => r.ev || []).slice(0, 4);
  const br = b.by_rate && b.by_rate.length ? `<details><summary>by rate (30+ msgs)</summary><ol>${b.by_rate.map(r => `<li>${esc(r.name)} <span class="v">${Math.round(r.value*100)}%</span></li>`).join("")}</ol></details>` : "";
  const ty = b.types ? `<details><summary>larp styles</summary>${Object.entries(b.types).sort((a,b)=>Object.values(b[1]).reduce((x,y)=>x+y,0)-Object.values(a[1]).reduce((x,y)=>x+y,0)).slice(0,6).map(([n,t]) => `<div class="v">${esc(n)}: ${Object.entries(t).map(([k,v]) => k + " " + v).join(", ")}</div>`).join("")}</details>` : "";
  c.innerHTML = `<h3>${esc(b.title)}<span class="tag">${b.src}</span></h3><div class="d">${esc(b.desc)}</div><ol>${rows}</ol>${br}${ty}${ev.length ? `<details><summary>evidence</summary>${ev.map(msgHTML).join("")}</details>` : ""}`;
  pickBox(b.key, c, {type: "board", key: b.key, title: b.title}); bg.append(c); });
// moments
const mt = document.getElementById("mtabs"), mg = document.getElementById("mgrid");
function showMoments(name){ [...mt.children].forEach(x => x.classList.toggle("on", x.textContent.startsWith(name))); mg.innerHTML = "";
  D.moments[name].forEach(m => { const c = document.createElement("div"); c.className = "card"; c.innerHTML = msgHTML(m); pickBox("msg:" + m.id, c, {type: "moment", id: m.id, who: m.who, t: m.t, list: name}); mg.append(c); }); }
Object.keys(D.moments).forEach((k, i) => { const b = document.createElement("button"); b.textContent = `${k} (${D.moments[k].length})`; b.style.marginRight = "6px"; b.onclick = () => showMoments(k); mt.append(b); });
showMoments(Object.keys(D.moments)[0]);
// pairs
const pg = document.getElementById("pairgrid");
const pcard = (key, title, desc, items) => { const c = document.createElement("div"); c.className = "card"; c.innerHTML = `<h3>${title}</h3><div class="d">${desc}</div><ol>${items}</ol>`; pickBox(key, c, {type: "pairs", key}); pg.append(c); };
pcard("pairs:duos", "Reply duos", "Pairs who reply to each other most", D.pairs.reply_duos.map(p => `<li><b>${esc(p.a)}</b> ⇄ <b>${esc(p.b)}</b> <span class="v">${p.replies} (${p.a_to_b}/${p.b_to_a})</span></li>`).join(""));
pcard("pairs:fans", "Fan clubs", "Who reacts to whom the most", D.pairs.fan_clubs.map(p => `<li><b>${esc(p.fan)}</b> → <b>${esc(p.of)}</b> <span class="v">${p.reactions}</span></li>`).join(""));
pcard("pairs:onesided", "One-sided reply-ships", "Replies that are rarely returned", D.pairs.one_sided.map(p => `<li><b>${esc(p.from)}</b> → <b>${esc(p.to)}</b> <span class="v">${p.n} vs ${p.back} back</span></li>`).join(""));
// ideas
const it = document.getElementById("itabs"), id = document.getElementById("idea");
function showIdea(k){ [...it.children].forEach(x => x.classList.toggle("on", x.textContent === k)); id.innerHTML = window.marked ? marked.parse(D.ideas[k]) : `<pre style="white-space:pre-wrap">${esc(D.ideas[k])}</pre>`; }
Object.keys(D.ideas).forEach(k => { const b = document.createElement("button"); b.textContent = k; b.style.marginRight = "6px"; b.onclick = () => showIdea(k); it.append(b); });
showIdea(Object.keys(D.ideas)[0]);
// notes + export
const nb = document.getElementById("notesbox"); try { nb.value = localStorage.getItem("secaw-notes") || ""; } catch (e) {}
nb.oninput = () => { try { localStorage.setItem("secaw-notes", nb.value); } catch (e) {} };
function exportPicks(){ const blob = new Blob([JSON.stringify({picks, notes: nb.value, exported: new Date().toISOString()}, null, 2)], {type: "application/json"});
  const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = "picks.json"; a.click(); }
save();
</script></body></html>"""

with open(os.path.join(OUT, "index.html"), "w", encoding="utf-8") as f:
    f.write(PAGE.replace("__DATA__", json.dumps(data, ensure_ascii=False).replace("</", "<\\/")))
print(os.path.join(OUT, "index.html"), os.path.getsize(os.path.join(OUT, "index.html")))
