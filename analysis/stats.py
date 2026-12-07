# /// script
# requires-python = ">=3.12"
# dependencies = ["psycopg[binary]>=3.2"]
# ///
"""Deterministic leaderboards and group stats for CSE SEC A: BOYS → data/analysis/stats.json (+ people.json).

People are merged across duplicate accounts by RUET CSE 23 Section A roll number (2303xxx).
Every leaderboard entry carries evidence message ids where that makes sense, so the site can link back.
"""
import json
import os
import re
import statistics
from collections import Counter, defaultdict
from datetime import datetime, timedelta, timezone

import psycopg

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DB = "postgresql://wrapped:wrapped@127.0.0.1:5544/wrapped"
DHAKA = timezone(timedelta(hours=6))
START_2026 = datetime(2026, 1, 1, 0, 0, 0, tzinfo=DHAKA)
OUT = os.path.join(ROOT, "data", "analysis")
BOT_IDS = {"156025504001094"}  # Meta AI

# Verified contact_id → RUET CSE 23 Section A roll number mapping (boys GC)
ROLL_OVERRIDES = {
    "100079939927128": "2303001",  # Md Mominul Islam Moon (Feminist চাদ) [CR]
    "100030159887446": "2303002",  # Azmain Ahnaf
    "100023414481780": "2303003",  # Md. Sarour Jahan Tanvir
    "100009217784289": "2303004",  # Jarif Mustavi Aabir (Bkash Agent)
    "100010311133851": "2303005",  # Shawal Islam
    "61552517337097":  "2303006",  # Md Saba Al Siyam
    "61568470932751":  "2303009",  # A R S Arafat (left group 2026-04-11)
    "61593252057707":  "2303011",  # Farhan Masud
    "61557670343434":  "2303011",  # Farhan Masud (old deactivated account)
    "100070412905432": "2303012",  # Di Pro
    "100013091859671": "2303013",  # Asif Faisal Palash
    "61563619334164":  "2303014",  # Moshiur Rahman Hridoy
    "100091144830926": "2303015",  # Kaif Rahman
    "100027752253507": "2303016",  # Sifatunnabi Siam
    "100070315515362": "2303018",  # Md. Nibir Shahriar
    "100064637243118": "2303019",  # Fuad Tasin
    "100069554239460": "2303019",  # Ibnay Sufian Mohammad Tasin (dormant alt)
    "100064717120124": "2303020",  # Sheikh Shakib Bin Shofiq
    "100012787245619": "2303021",  # Akash Agarwala
    "100066101010024": "2303014",  # EK A (Moshiur alt)
    "100050195087375": "2303022",  # smeftekharulalam.udoy (Udoy)
    "100079492376273": "2303023",  # Ishtiaque Ahmed
    "61568675245473":  "2303023",  # Tom Holland (Ishti dormant alt)
    "100075383072588": "2303024",  # Raiyan Bin Rafique
    "100057090513516": "2303025",  # Preetom Barmon
    "100070291201969": "2303026",  # Brittic Roy Brinto (Mysogynist বান্দা✨)
    "100070425296051": "2303027",  # Sabbir A. Omi
    "100084951747756": "2303028",  # Samiul Islam Sifat
    "100052480262562": "2303032",  # Zulkernine Digonto
    "100071040243605": "2303033",  # Mostafizur Rahman (Araf)
    "100051641866393": "2303034",  # Md Rijun Islam Neon (NEON)
    "100005046076753": "2303035",  # Mahin Asif
    "61577160060944":  "2303036",  # Mehedi Hasan
    "100030881012947": "2303037",  # Rakibul Hasan Rayhan
    "100024296524479": "2303038",  # Arafat Rahman
    "61591171582771":  "2303039",  # Shoishob Islam Sojib
    "100028894643366": "2303039",  # Shoishob Islam SoJib (alt)
    "61563414067178":  "2303039",  # Shoishob Islam Sojib (alt)
    "61559089221831":  "2303040",  # Citizen Riyad
    "100044506609595": "2303041",  # Md. Marajul Islam
    "100049806798727": "2303043",  # Injamul Islam
    "100051240480442": "2303044",  # Muhtasim Alam Tahsin
    "100013391944033": "2303048",  # Fahim Ahmed Utsho (ছোট নিষ্পাপ)
    "100053279684247": "2303049",  # Saikot Islam
    "61560802392241":  "2303050",  # Noman Al Sabid
    "100016036697416": "2303051",  # Rafiu Islam Zidan
    "100045264720328": "2303052",  # Labib Hassan
    "100033493863029": "2303055",  # Fahim Rahman
    "100061364900676": "2303056",  # Priashis Ghosh
    "100052215262619": "2303057",  # MD Shahi Raja [CR]
    "100050844034941": "2303058",  # Atik Shahriar
    "100030168286796": "2303059",  # Asimul Alam (.asm)
    "100029903054580": "2303060",  # Sazzad Hossain (Shihab)
}

DISPLAY_BY_ROLL = {
    "2303001": "Moon",
    "2303002": "Ahnaf",
    "2303003": "Sarour",
    "2303004": "Aabir",
    "2303005": "Shawal",
    "2303006": "Siyam",
    "2303009": "ARS Arafat",
    "2303011": "Farhan",
    "2303012": "Di Pro",
    "2303013": "Palash",
    "2303014": "Moshiur",
    "2303015": "Kaif",
    "2303016": "Siam",
    "2303018": "Nibir",
    "2303019": "Tasin",
    "2303020": "Shakib",
    "2303021": "Akash",
    "2303022": "Udoy",
    "2303023": "Ishtiaque",
    "2303024": "Raiyan",
    "2303025": "Preetom",
    "2303026": "Brinto",
    "2303027": "Omi",
    "2303028": "Sifat",
    "2303032": "Digonto",
    "2303033": "Araf",
    "2303034": "NEON",
    "2303035": "Mahin",
    "2303036": "Mehedi",
    "2303037": "Rayhan",
    "2303038": "Arafat",
    "2303039": "Sojib",
    "2303040": "Riyad",
    "2303041": "Maraj",
    "2303043": "Injamul",
    "2303044": "Tahsin",
    "2303048": "Utsho",
    "2303049": "Saikot",
    "2303050": "Sabid",
    "2303051": "Zidan",
    "2303052": "Labib",
    "2303055": "Fahim",
    "2303056": "Priashis",
    "2303057": "Raja",
    "2303058": "Atik",
    "2303059": "Asim",
    "2303060": "Shihab",
}
CR_ROLLS = {"2303001", "2303057"}

# Dead unmapped alt account (0 msgs, 0 rx)
IGNORE_IDS = {"100037191407671"} | BOT_IDS

con = psycopg.connect(DB)
members = con.execute("select contact_id, nickname, name, is_admin from members").fetchall()
# Add former member 61568470932751 (ARS Arafat) who sent 34 messages before leaving Apr 11
member_cids = {m[0] for m in members}
if "61568470932751" not in member_cids:
    members.append(("61568470932751", None, "ARS Arafat", False))

people = {}   # pid → {pid, roll, display, accounts, cr, names}
acct2pid = {}
for cid, nick, name, is_admin in members:
    if cid in IGNORE_IDS:
        continue
    roll = ROLL_OVERRIDES.get(cid)
    pid = roll or f"acct:{cid}"
    acct2pid[cid] = pid
    p = people.setdefault(pid, {"pid": pid, "roll": roll, "display": DISPLAY_BY_ROLL.get(roll, nick or name or cid),
                                "accounts": [], "cr": roll in CR_ROLLS, "names": []})
    p["accounts"].append(cid)
    for nm in (nick, name, DISPLAY_BY_ROLL.get(roll)):
        if nm and nm not in p["names"]:
            p["names"].append(nm)

# Add prep.py fallback names so label_boards.py name2pid matches 100%
for cid, nm in [("61568470932751", "ARS Arafat"), ("61557670343434", "Farhan Masud"),
                ("100050195087375", "Eftakharul Alam Udoy"), ("100066101010024", "EK A")]:
    pid = acct2pid.get(cid)
    if pid and nm not in people[pid]["names"]:
        people[pid]["names"].append(nm)

msgs = con.execute(
    "select message_id, ts, sender_id, coalesce(text,''), is_admin_message, is_unsent, reply_to_message_id, "
    "reply_to_user_id, mention_ids, edit_count, ts_ms from messages where ts >= %s order by ts_ms",
    (START_2026,),
).fetchall()
human_msgs = [m for m in msgs if m[2] not in BOT_IDS]
bot_msgs = [m for m in msgs if m[2] in BOT_IDS]

count_by_acct = Counter(m[2] for m in human_msgs if not m[4])
for p in people.values():
    p["messages"] = sum(count_by_acct.get(c, 0) for c in p["accounts"])

msg_ids_2026 = {m[0] for m in msgs}
rx = [r for r in con.execute("select message_id, actor_id, reaction, ts_ms from reactions").fetchall()
      if r[0] in msg_ids_2026 and r[1] not in IGNORE_IDS]
atts = [a for a in con.execute("select message_id, kind, attachment_type, coalesce(mime,''), coalesce(title,'') from attachments").fetchall()
        if a[0] in msg_ids_2026]
edits = con.execute("select original_message_pk from edits").fetchall()
con.close()

P = lambda cid: acct2pid.get(cid, f"acct:{cid}")
name = lambda pid: people.get(pid, {}).get("display", pid)
by_id = {m[0]: m for m in msgs}
chat = [m for m in human_msgs if not m[4]]                       # non-admin human messages
texts = [m for m in chat if m[3] and not m[5]]


def local(ts):
    return ts.astimezone(DHAKA)


def board(counter, n=10, extra=None, min_msgs=0):
    rows = []
    for pid, v in counter.most_common():
        if pid not in people:
            continue
        if min_msgs and people.get(pid, {}).get("messages", 0) < min_msgs:
            continue
        row = {"pid": pid, "name": name(pid), "value": round(v, 3) if isinstance(v, float) else v}
        if extra:
            row.update(extra(pid))
        rows.append(row)
        if len(rows) >= n:
            break
    return rows


S = {"boards": {}, "group": {}, "moments": {}, "pairs": {}}
B = S["boards"]


def add(key, title, desc, rows, unit=""):
    B[key] = {"title": title, "desc": desc, "unit": unit, "rows": rows}


# --- volume ---------------------------------------------------------------
c = Counter(P(m[2]) for m in chat)
add("yapper", "Chief Yapper", "Most messages sent all year", board(c), "messages")

# --- reactions received / given ------------------------------------------
recv, recv_laugh, recv_heart = Counter(), Counter(), Counter()
given, delays = Counter(), defaultdict(list)
per_msg_rx = defaultdict(list)
emoji_total = Counter()
sig = defaultdict(Counter)
fan = Counter()
for mid, actor, r, tms in rx:
    m = by_id.get(mid)
    per_msg_rx[mid].append(r)
    emoji_total[r] += 1
    given[P(actor)] += 1
    sig[P(actor)][r] += 1
    if not m or m[2] in BOT_IDS:
        continue
    author = P(m[2])
    recv[author] += 1
    if r in ("😆", "😂", "🤣", "😹"):
        recv_laugh[author] += 1
    if r in ("❤", "❤️", "💚", "💙", "💜", "🖤", "🤍", "🥰", "😍", "💗"):
        recv_heart[author] += 1
    if tms and author != P(actor):
        fan[(P(actor), author)] += 1
        d = (tms - m[10]) / 1000
        if 0 <= d < 86400:
            delays[P(actor)].append(d)

add("reaction_magnet", "Reaction Magnet", "Most reactions received", board(recv), "reactions")
avg = Counter({pid: recv[pid] / max(1, people[pid]["messages"]) for pid in recv if pid in people and people[pid]["messages"] >= 20})
add("hit_rate", "Hit Rate", "Average reactions per message (20+ messages)", board(avg), "reacts/msg")
add("laugh_factory", "Laugh Factory", "Most 😆/😂/😹 reactions received", board(recv_laugh), "laughs")
add("heartthrob", "Heartthrob", "Most heart reactions received", board(recv_heart), "hearts")
add("reaction_giver", "Professional Reactor", "Most reactions given", board(given), "reactions given")
med = Counter({pid: statistics.median(v) for pid, v in delays.items() if len(v) >= 25})
fastest = sorted(med.items(), key=lambda kv: kv[1])[:10]
add("lightning", "Lightning Reactor", "Fastest median time to react (25+ reactions)",
    [{"pid": p, "name": name(p), "value": round(v, 1)} for p, v in fastest], "seconds")
lurk = Counter({pid: given[pid] / max(1, people.get(pid, {}).get("messages", 0) or 1) for pid in given if given[pid] >= 25})
add("silent_supporter", "Silent Supporter", "Reacts a lot, talks little (reactions given per message sent, 25+ reactions)", board(lurk), "ratio")
S["group"]["reaction_emoji"] = emoji_total.most_common(15)
S["group"]["signature_emoji"] = {
    name(pid): {"emoji": cnt.most_common(1)[0][0], "share": round(cnt.most_common(1)[0][1] / sum(cnt.values()), 2), "n": sum(cnt.values())}
    for pid, cnt in sig.items() if sum(cnt.values()) >= 15
}
own = []
for e, tot in emoji_total.items():
    if tot < 15:
        continue
    top_pid, top_n = max(((pid, cnt[e]) for pid, cnt in sig.items()), key=lambda x: x[1])
    own.append({"emoji": e, "owner": name(top_pid), "pid": top_pid, "share": round(top_n / tot, 3), "n": top_n, "total": tot})
S["group"]["emoji_owners"] = sorted(own, key=lambda x: -x["share"])

# --- time of day ---------------------------------------------------------------
night, early, hour_hist, dow_hist, day_counts, month_counts = Counter(), Counter(), Counter(), Counter(), Counter(), Counter()
night_ev = defaultdict(list)
for m in chat:
    lt = local(m[1])
    hour_hist[lt.hour] += 1
    dow_hist[lt.strftime("%a")] += 1
    day_counts[lt.strftime("%Y-%m-%d")] += 1
    month_counts[lt.strftime("%Y-%m")] += 1
    if 0 <= lt.hour < 5:
        night[P(m[2])] += 1
        night_ev[P(m[2])].append(m[0])
    if 5 <= lt.hour < 8:
        early[P(m[2])] += 1
add("night_owl", "Night Owl", "Most messages between 12am and 5am", board(night, extra=lambda p: {"evidence": night_ev[p][-2:]}), "late-night msgs")
add("early_bird", "Early Bird", "Most messages between 5am and 8am", board(early), "early msgs")
S["group"]["hours"] = [hour_hist.get(h, 0) for h in range(24)]
S["group"]["weekdays"] = {d: dow_hist.get(d, 0) for d in ["Sat", "Sun", "Mon", "Tue", "Wed", "Thu", "Fri"]}
S["group"]["months"] = dict(sorted(month_counts.items()))
S["group"]["busiest_days"] = day_counts.most_common(10)

# --- replies --------------------------------------------------------------------
replier, replied_to, pairs = Counter(), Counter(), Counter()
thread_size = Counter()
for m in chat:
    if m[6]:
        replier[P(m[2])] += 1
        tgt = by_id.get(m[6])
        if tgt and tgt[2] not in BOT_IDS:
            thread_size[m[6]] += 1
            replied_to[P(tgt[2])] += 1
            if P(tgt[2]) != P(m[2]):
                pairs[(P(m[2]), P(tgt[2]))] += 1
add("reply_guy", "Reply Guy", "Most replies sent", board(replier), "replies")
add("most_replied", "Main Character", "Most replied-to person", board(replied_to), "replies received")
und = Counter()
for (a, b), n in pairs.items():
    und[tuple(sorted((a, b)))] += n
S["pairs"]["reply_duos"] = [{"a": name(a), "b": name(b), "pids": [a, b], "replies": n, "a_to_b": pairs[(a, b)], "b_to_a": pairs[(b, a)]} for (a, b), n in und.most_common(12)]
S["pairs"]["one_sided"] = [{"from": name(a), "to": name(b), "n": n, "back": pairs[(b, a)]} for (a, b), n in pairs.most_common(60) if pairs[(b, a)] * 3 < n][:8]
S["pairs"]["fan_clubs"] = [{"fan": name(a), "of": name(b), "reactions": n} for (a, b), n in fan.most_common(15)]

# --- message styles ------------------------------------------------------------
everyone, unsent, edited, qs, links, media, oneword, bangla, meta_ai_summoner = Counter(), Counter(), Counter(), Counter(), Counter(), Counter(), Counter(), Counter(), Counter()
lens = defaultdict(list)
ev_everyone = defaultdict(list)
for m in chat:
    pid = P(m[2])
    t = m[3]
    if m[5]:
        unsent[pid] += 1
        continue
    if "@everyone" in t.lower():
        everyone[pid] += 1
        ev_everyone[pid].append(m[0])
    if "@meta ai" in t.lower():
        meta_ai_summoner[pid] += 1
    if "?" in t:
        qs[pid] += 1
    if re.search(r"https?://", t):
        links[pid] += 1
    if t:
        lens[pid].append(len(t))
        if re.search(r"[ঀ-৿]", t):
            bangla[pid] += 1
        if len(t.split()) == 1 and len(t) <= 6:
            oneword[pid] += 1
mid2author = {m[0]: P(m[2]) for m in human_msgs}
for (pk,) in edits:
    a = mid2author.get(pk)
    if a:
        edited[a] += 1
for mid, kind, atype, mime, title in atts:
    a = mid2author.get(mid)
    if a and kind == "insertBlobAttachment":
        media[a] += 1
add("everyone_pinger", "@everyone Abuser", "Most @everyone pings", board(everyone, extra=lambda p: {"evidence": ev_everyone[p][-2:]}), "pings")
add("unsend_king", "Unsend Speedrunner", "Most unsent messages", board(unsent), "unsent")
add("editor", "Ctrl+Z Champion", "Most edited messages", board(edited), "edits")
add("question_mark", "Curious Cat", "Most messages with a question mark", board(qs), "questions")
add("link_dropper", "Link Dropper", "Most links shared", board(links), "links")
add("media_mogul", "Media Mogul", "Most photos/videos/files shared", board(media), "files")
add("meta_ai_summoner", "Meta AI Handler", "Most times summoning @Meta AI", board(meta_ai_summoner), "summons")
avglen = Counter({pid: statistics.mean(v) for pid, v in lens.items() if len(v) >= 20})
add("essay_writer", "Essay Writer", "Longest average message (20+ messages)", board(avglen), "chars/msg")
add("one_worder", "One-Word Wonder", "Most one-word replies (ok, hmm, ha…)", board(oneword), "one-worders")
bshare = Counter({pid: bangla[pid] / len(lens[pid]) for pid in lens if len(lens[pid]) >= 20})
add("bangla_purist", "Bangla Purist", "Highest share of messages in Bangla script (20+ messages)", board(bshare), "share")

# --- streaks, starters, killers --------------------------------------------------
streak_best = {}
cur_pid, cur_len, cur_start = None, 0, None
for m in chat:
    pid = P(m[2])
    if pid == cur_pid:
        cur_len += 1
    else:
        if cur_pid and cur_len > streak_best.get(cur_pid, (0,))[0]:
            streak_best[cur_pid] = (cur_len, cur_start)
        cur_pid, cur_len, cur_start = pid, 1, m[0]
if cur_pid and cur_len > streak_best.get(cur_pid, (0,))[0]:
    streak_best[cur_pid] = (cur_len, cur_start)
mono = Counter({p: v[0] for p, v in streak_best.items()})
add("monologue", "Monologue Master", "Longest run of back-to-back messages with nobody else talking", board(mono, extra=lambda p: {"evidence": [streak_best[p][1]]}), "msgs in a row")

starter, killer = Counter(), Counter()
for prev, cur in zip(chat, chat[1:]):
    gap = (cur[10] - prev[10]) / 3600000
    if gap >= 3:
        starter[P(cur[2])] += 1
        killer[P(prev[2])] += 1
add("ice_breaker", "Ice Breaker", "Most times reviving the chat after 3+ hours of silence", board(starter), "revivals")
add("chat_killer", "Chat Killer", "Most times sending the last message before 3+ hours of silence", board(killer), "kills")

# --- people who barely talk -------------------------------------------------------------
ghosts = sorted([p for p in people.values() if p["roll"]], key=lambda p: (p["messages"], given.get(p["pid"], 0), p["display"]))[:10]
add("ghost", "The Ghost", "Fewest messages all year (rolls only)", [{"pid": p["pid"], "name": p["display"], "value": p["messages"], "reactions_given": given.get(p["pid"], 0)} for p in ghosts], "messages")

# --- moments ------------------------------------------------------------------------
def card(mid):
    m = by_id[mid]
    return {"id": mid, "t": local(m[1]).strftime("%Y-%m-%d %H:%M"), "who": "Meta AI" if m[2] in BOT_IDS else name(P(m[2])), "text": m[3][:400],
            "reactions": "".join(per_msg_rx.get(mid, [])), "n_reactions": len(per_msg_rx.get(mid, [])),
            "media": [a[1] for a in atts if a[0] == mid]}

top_rx = sorted((k for k in per_msg_rx if k in by_id and by_id[k][2] not in BOT_IDS), key=lambda k: -len(per_msg_rx[k]))[:30]
S["moments"]["most_reacted"] = [card(k) for k in top_rx]
laughs = sorted((k for k in per_msg_rx if k in by_id and by_id[k][2] not in BOT_IDS), key=lambda k: -sum(r in ("😆", "😂", "🤣", "😹") for r in per_msg_rx[k]))[:25]
S["moments"]["most_laughed"] = [card(k) for k in laughs]
S["moments"]["biggest_threads"] = [dict(card(k), replies=n) for k, n in thread_size.most_common(15) if k in by_id]
days = []
for d, n in day_counts.most_common(8):
    ds = [m for m in chat if local(m[1]).strftime("%Y-%m-%d") == d]
    who = Counter(P(m[2]) for m in ds)
    days.append({"day": d, "messages": n, "people": len(who), "top": [name(p) for p, _ in who.most_common(3)],
                 "sample": [card(m[0]) for m in sorted(ds, key=lambda m: -len(per_msg_rx.get(m[0], [])))[:5]]})
S["moments"]["explosive_days"] = days
S["group"]["admin_events"] = [card(m[0]) for m in msgs if m[4]]
S["group"]["meta_ai_replies"] = len(bot_msgs)

S["group"]["totals"] = {"messages": len(human_msgs), "chat_messages": len(chat), "text_messages": len(texts), "reactions": len(rx),
                         "people_active": sum(1 for p in people.values() if p["messages"] > 0), "people": len(people)}

os.makedirs(OUT, exist_ok=True)
with open(os.path.join(OUT, "stats.json"), "w", encoding="utf-8") as f:
    json.dump(S, f, ensure_ascii=False, indent=1)
with open(os.path.join(OUT, "people.json"), "w", encoding="utf-8") as f:
    json.dump({"people": people, "acct2pid": acct2pid}, f, ensure_ascii=False, indent=1)
print(json.dumps({k: [r["name"] + f" ({r['value']})" for r in v["rows"][:3]] for k, v in B.items()}, ensure_ascii=False, indent=0))
print("Totals:", S["group"]["totals"])
print("Top emoji owners:", S["group"]["emoji_owners"][:8])
print("Busiest days:", [(d["day"], d["messages"], d["people"], d["top"]) for d in days[:5]])
