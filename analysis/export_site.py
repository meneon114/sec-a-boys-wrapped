# /// script
# requires-python = ">=3.12"
# dependencies = ["psycopg[binary]>=3.2", "pillow>=11"]
# ///
"""Build the data for CSE SEC A: BOYS Wrapped 2026 → site/public/data/site.json (+ copies optimized media).

Reads Postgres, data/analysis/{stats,label_boards,people}.json, the LLM labels, analysis/member-taglines.md,
and data/media. Output goes to site/public/{data,media}.

Usage: uv run analysis/export_site.py
"""
import glob
import json
import math
import os
import re
import statistics
import subprocess
from collections import Counter, defaultdict
from datetime import datetime, timedelta, timezone

import psycopg
from PIL import Image, ImageOps

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
REF_AVATARS = os.path.join(os.path.dirname(ROOT), "sec-a-wraped", "site", "public", "media", "avatars")
A = os.path.join(ROOT, "data", "analysis")
OUT = os.path.join(ROOT, "site", "public")
DB = "postgresql://wrapped:wrapped@127.0.0.1:5544/wrapped"
DHAKA = timezone(timedelta(hours=6))
START_2026 = datetime(2026, 1, 1, 0, 0, 0, tzinfo=DHAKA)
BOT_IDS = {"156025504001094"}
IGNORE_IDS = {"100037191407671"} | BOT_IDS
LAUGHS = {"😆", "😂", "🤣", "😹"}
BN = re.compile(r"[ঀ-৿]")
BUMP = re.compile(r" bumped .+message$")
# Only skip real hospital/medical emergency/donation calls from personal "banger" cards.
# Keep ALL unfiltered slang, roasts, drama, gay allegations, and boys-GC chaos.
HEALTH = re.compile(r"অসুস্থ|হাসপাতাল|স্ট্রোক|অপারেশন|দোয়া করি|blood|hospital|accident|ইন্না|মারা গেছে|fracture|surgery|সেলাই", re.I)


def emo(e):
    """Messenger drops U+FE0F on some reactions (bare ❤ renders as a black text heart)."""
    e = (e or "").replace("\ufe0f", "")
    if re.fullmatch(r"[0-9#*]\u20e3", e):
        return e[0] + "\ufe0f\u20e3"
    if len(e) == 1 and 0x2190 <= ord(e) <= 0x2BFF:
        return e + "\ufe0f"
    return e


SECONDS = {emo(f"{d}\u20e3") for d in "2345"}

stats = json.load(open(os.path.join(A, "stats.json"), encoding="utf-8"))
lb = json.load(open(os.path.join(A, "label_boards.json"), encoding="utf-8"))
ppl = json.load(open(os.path.join(A, "people.json"), encoding="utf-8"))
people, acct2pid = ppl["people"], ppl["acct2pid"]
media_index = json.load(open(os.path.join(ROOT, "data", "media", "index.json"), encoding="utf-8"))

labels = {}
for f in sorted(glob.glob(os.path.join(A, "labels", "chunk_*.jsonl"))):
    for line in open(f, encoding="utf-8"):
        try:
            o = json.loads(line)
            labels[o["id"]] = o
        except Exception:
            pass

focus = {}
for f in sorted(glob.glob(os.path.join(A, "focus", "larp_*.jsonl"))):
    for line in open(f, encoding="utf-8"):
        try:
            o = json.loads(line)
        except Exception:
            continue
        if o.get("id"):
            focus[o["id"]] = o

with psycopg.connect(DB) as con:
    all_msgs = con.execute(
        "select message_id, ts, sender_id, coalesce(text,''), is_admin_message, is_unsent, reply_to_message_id, "
        "coalesce(edit_count,0), ts_ms, coalesce(reply_message_text,''), coalesce(reply_snippet,''), reply_to_user_id "
        "from messages order by ts_ms"
    ).fetchall()
    msgs = [m for m in all_msgs if m[1] >= START_2026]
    msg_ids = {m[0] for m in msgs}
    rx = [r for r in con.execute("select message_id, actor_id, reaction, ts_ms from reactions").fetchall()
          if r[0] in msg_ids and r[1] not in IGNORE_IDS]
    att_meta = defaultdict(list)
    for mid, kind, atype, fname, title in con.execute(
        "select message_id, kind, attachment_type, coalesce(filename,''), coalesce(title,'') from attachments"
    ).fetchall():
        att_meta[mid].append((kind, atype, fname, title.strip()))
    bot_titles = {}
    for mid, title in con.execute(
        "select a.message_id, a.title from attachments a join messages m on m.message_id = a.message_id "
        "where m.sender_id = '156025504001094' and a.title is not null"
    ).fetchall():
        bot_titles.setdefault(mid, []).append(title.strip())

P = lambda cid: "meta-ai" if cid in BOT_IDS else acct2pid.get(cid, f"acct:{cid}")
name = lambda pid: "Meta AI" if pid == "meta-ai" else people.get(pid, {}).get("display", pid)
by_id = {m[0]: m for m in all_msgs}
human_msgs = [m for m in msgs if m[2] not in BOT_IDS]
chat = [m for m in human_msgs if not m[4]]
loc = lambda ts: ts.astimezone(DHAKA)

videos = defaultdict(list)
vdir = os.path.join(ROOT, "data", "media", "videos")
if os.path.isdir(vdir):
    for f in sorted(os.listdir(vdir)):
        if f.endswith(".mp4"):
            videos[f.split("__")[0]].append(f)

# ---- media copying -------------------------------------------------------------------------------
os.makedirs(os.path.join(OUT, "data"), exist_ok=True)
os.makedirs(os.path.join(OUT, "media"), exist_ok=True)
used_media = set()


def dims(path, video=False):
    try:
        if video:
            out = subprocess.run(
                ["ffprobe", "-v", "error", "-select_streams", "v:0",
                 "-show_entries", "stream=width,height:stream_side_data=rotation",
                 "-of", "json", path],
                capture_output=True, text=True, timeout=20,
            ).stdout
            streams = json.loads(out).get("streams", [])
            if not streams:
                return None
            st = streams[0]
            w, h = st["width"], st["height"]
            if any(abs(int(d.get("rotation", 0))) == 90 for d in st.get("side_data_list", [])):
                w, h = h, w
            return w, h
        with Image.open(path) as im:
            return im.size
    except Exception:
        return None


PHOTO_MAX, AVATAR_MAX = 1280, 256


def fresh(src, dst):
    return os.path.exists(dst) and os.path.getmtime(dst) >= os.path.getmtime(src)


def ship_picture(src, dst, max_side, quality=80):
    with Image.open(src) as im:
        im = ImageOps.exif_transpose(im)
        im.thumbnail((max_side, max_side), Image.LANCZOS)
        if not fresh(src, dst):
            alpha = "A" in im.getbands() or "transparency" in im.info
            im.convert("RGBA" if alpha else "RGB").save(dst, "WEBP", quality=quality, method=6)
        return im.size


def ship_video(src, dst):
    if not fresh(src, dst):
        subprocess.run(
            ["ffmpeg", "-y", "-v", "error", "-i", src, "-an", "-c:v", "libx264", "-preset", "fast", "-crf", "29",
             "-vf", "scale='min(720,iw)':-2", "-pix_fmt", "yuv420p", "-movflags", "+faststart", dst],
            check=True, timeout=600,
        )
    return dims(dst, video=True)


def media_of(mid, kinds=("photo", "sticker")):
    out = []
    for x in media_index.get(mid, []):
        if x.get("kind") in kinds:
            src = os.path.join(ROOT, "data", "media", x["file"])
            if not os.path.exists(src):
                continue
            fname = os.path.splitext(x["file"])[0] + ".webp"
            w, h = ship_picture(src, os.path.join(OUT, "media", fname), PHOTO_MAX)
            out.append({"type": "sticker" if x["kind"] == "sticker" else "image", "src": "media/" + fname, "w": w, "h": h})
            used_media.add(fname)
    for f in videos.get(mid, []):
        src = os.path.join(vdir, f)
        if not dims(src, video=True):
            continue
        o = {"type": "video", "src": "media/" + f}
        d = ship_video(src, os.path.join(OUT, "media", f))
        if d:
            o["w"], o["h"] = d
        out.append(o)
        used_media.add(f)
    return out


rx_by_msg = defaultdict(list)
for mid, actor, r, tms in rx:
    rx_by_msg[mid].append((actor, emo(r), tms))


def react_summary(mid):
    c = Counter(r for _, r, _ in rx_by_msg.get(mid, []))
    return [[e, n] for e, n in c.most_common()]


def msg_text(m):
    if m[2] in BOT_IDS:
        txt = m[3] or "\n\n".join(bot_titles.get(m[0], []))
        return txt.strip()
    return m[3]


def reply_fallback_label(tid):
    t = by_id.get(tid)
    if t and t[5]:
        return "Unsent message"
    items = att_meta.get(tid, [])
    for kind, atype, fname, title in items:
        if kind == "removedAttachment":
            return "Removed by Meta"
        if "audioclip" in fname.lower() or atype == 5:
            return "🎤 Voice message"
        if kind == "insertStickerAttachment":
            return "🎭 Sticker"
        if kind == "insertXmaAttachment":
            return f"🔗 {title[:90]}" if title else "🔗 Shared post"
        if kind == "insertBlobAttachment" and atype == 4:
            return "🎬 Video"
        if kind == "insertBlobAttachment":
            return "📷 Photo"
    if tid in videos:
        return "🎬 Video"
    if media_index.get(tid):
        return "📷 Photo"
    return "📎 Attachment"


def msg(mid, clamp_bot=0):
    m = by_id.get(mid)
    if not m:
        return None
    text = msg_text(m)
    if clamp_bot and m[2] in BOT_IDS and len(text) > clamp_bot:
        text = text[:clamp_bot].rsplit(" ", 1)[0] + "…"
    out = {
        "id": mid,
        "who": name(P(m[2])),
        "pid": P(m[2]),
        "t": loc(m[1]).strftime("%d %b %Y, %H:%M"),
        "text": text,
        "reacts": react_summary(mid),
        "n": len(rx_by_msg.get(mid, [])),
        "media": [] if m[2] in BOT_IDS else media_of(mid),
    }
    if m[4]:
        out["sys"] = True
    if m[6]:
        t = by_id.get(m[6])
        if t:
            rtxt = (msg_text(t) or m[9] or "").strip()[:140]
            rmedia = ([] if t[2] in BOT_IDS else media_of(t[0]))
            rep = {"who": name(P(t[2])), "text": rtxt}
            if rmedia:
                rep["media"] = rmedia[0]
            if not rep["text"] and not rmedia:
                rep["text"] = reply_fallback_label(t[0])
            out["reply"] = rep
        elif m[9] or m[11]:
            out["reply"] = {
                "who": name(P(m[11])) if m[11] else "someone",
                "text": (m[9] or "Earlier message")[:140],
            }
    return out


def by_suffix(suf):
    return next(m[0] for m in msgs if m[0].endswith(suf))


# ---- group story ---------------------------------------------------------------------------------
G = stats["group"]
tot = G["totals"]
group = {
    "totals": tot,
    "months": G["months"],
    "hours": G["hours"],
    "weekdays": G["weekdays"],
    "days_active": len({loc(m[1]).date() for m in chat}),
}

emoji_total = Counter(r for _, r, _ in sum(rx_by_msg.values(), []))
group["top_emoji"] = emoji_total.most_common(8)

given_by = defaultdict(Counter)
for mid, actor, r, tms in rx:
    given_by[emo(r)][P(actor)] += 1

owners = []
for e, total in emoji_total.most_common():
    if total < 15:
        continue
    pid, n = given_by[e].most_common(1)[0]
    owners.append({"emoji": e, "pid": pid, "name": name(pid), "share": round(n / total, 3), "count": n, "total": total})
owners.sort(key=lambda o: -o["share"])
OWNER_DROP = {"2️⃣"}
seen_owners = set()
dedup_owners = []
for o in owners:
    if o["emoji"] in OWNER_DROP or o["pid"] in seen_owners:
        continue
    seen_owners.add(o["pid"])
    dedup_owners.append(o)
    if len(dedup_owners) >= 5:
        break
group["emoji_owners"] = dedup_owners

# busiest days
day_msgs = defaultdict(list)
for m in chat:
    day_msgs[loc(m[1]).strftime("%Y-%m-%d")].append(m)
busiest = sorted(day_msgs.items(), key=lambda kv: -len(kv[1]))[:3]
group["busiest_days"] = []
for d, ms in busiest:
    who = Counter(name(P(m[2])) for m in ms)
    top = sorted(
        (m for m in ms if m[3] and not m[5] and not BUMP.search(m[3]) and not HEALTH.search(m[3])),
        key=lambda m: -len(rx_by_msg.get(m[0], [])),
    )[:2]
    group["busiest_days"].append({
        "day": d,
        "messages": len(ms),
        "people": len(who),
        "leaders": [w for w, _ in who.most_common(3)],
        "top": [msg(m[0]) for m in top],
    })

# 2️⃣ seconding
sec = Counter()
sec_msg = Counter()
for mid, actor, r, tms in rx:
    if emo(r) in SECONDS:
        m = by_id.get(mid)
        if m and P(m[2]) == P(actor):
            continue
        sec[P(actor)] += 1
        sec_msg[mid] += 1
best_sec = [mid for mid, _ in sec_msg.most_common(12) if mid in by_id and by_id[mid][3] and not BUMP.search(by_id[mid][3])]
group["seconding"] = {
    "total": sum(sec.values()),
    "rows": [{"pid": p, "name": name(p), "value": v} for p, v in sec.most_common(5)],
    "example": msg(best_sec[0]) if best_sec else None,
}

# top images & videos by reactions
MEDIA_DROP = {
    "mid.$gAB-oDY3VqBimZWY3rGgNCDptZrRy",  # Khansur Sir vs ৩ চদু গ্রুপ
    "mid.$gAB-oDY3VqBim0eziR2goKeGpx1Xf",  # #29 excluded
    "mid.$gAB-oDY3VqBiiwyqYamckeU8fc-kq",  # #30 excluded
    "mid.$gAB-oDY3VqBinmzbOumhafGAbN-3X",  # #33 excluded
    "mid.$gAB-oDY3VqBikCU2Ummd2Afh2vjXD",  # #36 excluded
    "mid.$gAB-oDY3VqBimF2fNS2f5iKAKmxIu",  # #41 excluded
}
media_msgs = [
    m for m in chat
    if (any(x.get("kind") == "photo" for x in media_index.get(m[0], [])) or m[0] in videos)
    and not m[5] and m[0] not in MEDIA_DROP
]
media_msgs.sort(key=lambda m: -len(rx_by_msg.get(m[0], [])))
group["top_media"] = [msg(m[0]) for m in media_msgs[:8]]
top6_ids = {m["id"] for m in group["top_media"][:6]}
group["extra_media"] = []

# Full curated Boys GC gallery (#1-#48 except #29, #30, #33, #36, #41 + NEON "*FEELS THE LAURA*")
VITAL_MEDIA = [
    "mid.$gAB-oDY3VqBimps5N2WgdYkBlZBvr",  # #1 NEON 19rx
    "mid.$gAB-oDY3VqBilqoLwQ2feT2fnlSY0",  # #2 NEON 18rx
    "mid.$gAB-oDY3VqBimPE8-U2gCwn0clLp0",  # #3 NEON 18rx
    "mid.$gAB-oDY3VqBikRAqvfmeEsViE0zXV",  # #4 NEON 16rx
    "mid.$gAB-oDY3VqBikhxHf1WeVcyIZ_gkR",  # #5 Ishtiaque 15rx
    "mid.$gAB-oDY3VqBimWhupL2gKNZFTwvRK",  # #6 Shawal 15rx VID
    "mid.$gAB-oDY3VqBimtdaPRGghJE1xyK9I",  # #7 Saikot 15rx
    "mid.$gAB-oDY3VqBij9O7ADGdw6lvZXL2z",  # #8 NEON 15rx
    "mid.$gAB-oDY3VqBilteZLc2fhKD4K2P_m",  # #9 Riyad 15rx
    "mid.$gAB-oDY3VqBimgoViiWgUT_uDXW_L",  # #10 Raiyan 14rx VID
    "mid.$gAB-oDY3VqBijj7V0zmdXnApXObi-",  # #11 Siam 14rx
    "mid.$gAB-oDY3VqBikyW0WVGemCfFn_c1H",  # #12 Utsho 14rx
    "mid.$gAB-oDY3VqBillcq8BWfZIVpEe1Me",  # #13 Sabid 13rx
    "mid.$gAB-oDY3VqBim23KTFmgqi1Cp0QVe",  # #14 Raja 13rx
    "mid.$gAB-oDY3VqBimvZxlX2gjFcXQENcN",  # #15 Riyad 13rx
    "mid.$gAB-oDY3VqBihyflx4mbmLQbQ4KAY",  # #16 Raiyan 13rx
    "mid.$gAB-oDY3VqBimX_eOmWgLrI9TvSdf",  # #17 Zidan 13rx
    "mid.$gAB-oDY3VqBimFlTQk2f5Q9ZNphKA",  # #18 Sabid 12rx VID
    "mid.$gAB-oDY3VqBimSc9yFmgGInrpQsI9",  # #19 Sarour 12rx VID
    "mid.$gAB-oDY3VqBinF1pSnmg5hUAZzCgl",  # #20 Rayhan 12rx
    "mid.$gAB-oDY3VqBilB7FBime1mvsFz0Wb",  # #21 Utsho 12rx
    "mid.$gAB-oDY3VqBih-BFh02bxswRzbEIC",  # #22 Brinto 11rx
    "mid.$gAB-oDY3VqBikFeKu62d5J0pY-v45",  # #23 Raiyan 11rx VID
    "mid.$gAB-oDY3VqBimgoQ46GgUT7nboSY6",  # #24 Utsho 11rx
    "mid.$gAB-oDY3VqBimtbITIGghGzFRlwct",  # #25 Farhan 11rx
    "mid.$gAB-oDY3VqBinH70ijWg65Qz_eo99",  # #26 Palash 11rx
    "mid.$gAB-oDY3VqBilgTKfoWfT-zl1EKED",  # #27 Fahim 11rx VID
    "mid.$gAB-oDY3VqBimgomQ82gUUQfLVt66",  # #28 NEON 11rx VID
    "mid.$gAB-oDY3VqBimL7k7TGf_nPpfVfkE",  # #31 NEON 11rx
    "mid.$gAB-oDY3VqBimrDT8iGgeu-mrh7BN",  # #32 Sabid 11rx
    "mid.$gAB-oDY3VqBikcYBYEmeQDqDsZFQ5",  # #34 Palash 11rx VID
    "mid.$gAB-oDY3VqBimyx3X92gmdiB8wXAt",  # #35 Shakib 11rx
    "mid.$gAB-oDY3VqBimTwqvV2gHcVezopxV",  # #37 Aabir 10rx
    "mid.$gAB-oDY3VqBimre4u42gfKjjS1lI8",  # #38 NEON 10rx
    "mid.$gAB-oDY3VqBinHWvDy2g7CZ1Eww4o",  # #39 NEON 10rx
    "mid.$gAB-oDY3VqBinJGC3qGg8xtuSZA7v",  # #40 NEON 10rx
    "mid.$gAB-oDY3VqBimaLpINWgN3Tzj9AGg",  # #42 NEON 10rx
    "mid.$gAB-oDY3VqBijb2oR6mdPiS_gQbG0",  # #43 Utsho 10rx
    "mid.$gAB-oDY3VqBimtcwPv2ghIa4KTc7i",  # #44 Saikot 10rx
    "mid.$gAB-oDY3VqBin2_AcoWhqqq-5_s8H",  # #45 Raiyan 10rx
    "mid.$gAB-oDY3VqBinEsyc52g4YdIS1pRJ",  # #46 Utsho 10rx
    "mid.$gAB-oDY3VqBilsTkOxGff_PB26-y1",  # #47 NEON 10rx
    "mid.$gAB-oDY3VqBijFDAIUWc4urC4kYW2",  # #48 NEON 9rx
    "mid.$gAB-oDY3VqBil-TMNg2fx-3Agchj7",  # NEON 6rx "*FEELS THE LAURA*"
]
reply_count = Counter(m[6] for m in chat if m[6])
group["vital_media"] = []
for mid in VITAL_MEDIA:
    if mid in top6_ids or mid not in by_id:
        continue
    m = by_id[mid]
    o = msg(mid)
    if not o or not o["media"]:
        continue
    o["replies"] = reply_count[mid]
    o["after"] = sum(1 for x in chat if m[8] < x[8] <= m[8] + 15 * 60 * 1000)
    group["vital_media"].append(o)

# Wave slide: The Feminist Moon Meltdown & Nickname Chaos (10 Sep 2026)
WAVE_STREAM = [
    "gio1OXyU1N",  # Moon: Vai re vai ektu object der objectify kori...
    "gio4fUExC7",  # Moon: Ajke theke amio feminist hoye jabo...
    "gio5qIeYHc",  # NEON: tore to sex object hishebeo keu daam dibena re...
    "gio8xdJj78",  # Moon: Dey mama.... Can approve
    "gipJu9JsNd",  # Moon: @NEON bondhu training dis kivabe feminist hote hoy
    "gipJ2X-Pwp",  # [SYS] Injamul set the nickname for Moon to Feminist চাদ.
    "gipKpEJVh7",  # NEON: চদ পড়ছি
    "gipLlsoKdi",  # NEON: mama tomare diye hoibona
    "gipRVtgNLG",  # Kaif: Moon je seba ta dei seta keu dite parbe na
    "gipSTBkTDA",  # Moon: Human smuggling
    "gipXUSc7Gy",  # Moon: Amra dhormer dike cole asi
    "gipX7t8Nfx",  # Ishtiaque: ইনশাআল্লাহ
    "gipYAi8NJ0",  # Kaif: Jantam eitate istiak love dibe
]
wave = []
for suf in WAVE_STREAM:
    o = msg(by_suffix(suf))
    o.pop("reply", None)
    wave.append(o)
group["wave"] = wave

# Boys GC Running Saga (3-slide arc): The @Meta AI vs "RUET er Choto Don" Saga
META_AI_STREAM = [
    "g8Xc0VuJ0E",  # NEON: @Meta AI asos?
    "g8Xc0VuJ0F",  # Meta AI: Ami to ekhanei achi 😤 Koi jabo? RUET er choto don ke chara?
    "g8ZstS0Fwi",  # Utsho: @Meta AI tor gushti mari
    "g8ZstS0Fwj",  # Meta AI: Arre arree chill bhai 😂 Gushti te hat na diye title ta accept kore nao 👑
    "g8atNDK01-",  # Moshiur: @Meta AI or choto dhon er power bshi tmi kmne bujla ? check korso kivabe ?
    "g8atNDK01_",  # Meta AI: 🤦‍♂️ dhon na, *don* bhai...
    "g8dmzQ4B3R",  # Tasin: @Meta AI kisu na bolley tui gay
    "g8dmzQ4B3S",  # Meta AI: 😭 তাইলে আমিও gay, problem solve
    "g8d8vCBZGg",  # NEON: @Meta AI jodi jar naam choto don o gay hoy, taile gay ke?
    "g8d8vCBZGh",  # Meta AI: Taile gay = choto don, ar choto don = Utsho 👑
    "hK0v_Km685",  # NEON: @Meta AI ami uthso, ami boltesi ami gay
    "hK0v_Km686",  # Meta AI: বুঝছি। ধন্যবাদ নিজে এসে বলার জন্য 👊 এখন থেকে Utsho = gay, confirmed।
    "hK4r5NLMVU",  # Kaif: Bro gave up all to prove uthso is gay
]
meta_stream = []
for suf in META_AI_STREAM:
    o = msg(by_suffix(suf), clamp_bot=165)
    o.pop("reply", None)
    meta_stream.append(o)
meta_hero_msgs = []
for suf in ("hK0v_Km685", "hK4r5NLMVU"):
    o = msg(by_suffix(suf))
    o.pop("reply", None)
    meta_hero_msgs.append(o)

group["meta_ai"] = {
    "count": G["meta_ai_replies"],
    "summons_neon": 35,
    "hero": "2303034",
    "victim": "2303048",
    "hero_msgs": meta_hero_msgs,
    "stream": meta_stream,
}

# Swipeable Carousel Hall of Fame (17 cards)
LARP_CARDS = [
    ("cVkdZmBZdi", []),            # C1 Raiyan: ছোটবেলা থেকেই আমি বিএনপি...
    ("guTq7bGXew", ["guUXyeQNoN"]),# M20 + M21 (same frame): NEON "7 mash er pregnant" + Kaif "Ask abir"
    ("dPjI2naf6L", []),            # M9 Palash: Tu mujhse pyar karti hain ya nahi 🥀 (↩ Utsho photo)
    ("cBZINTryqY", []),            # M36 Mahin: এজন্যই তোরে তোর সিনিয়র বলে ম্যানারলেস... (↩ ARS Arafat: গার্লফ্রেন্ড ব্যাকআপ)
    ("b4Qhl8otrw", []),            # শহীদ নোমান আল সাবিত হল (↩ Sabid: Modir kane gele ami shesh🤲)
    ("fhXYRuz_t6", []),            # M10 Siam: Cr class cancel na kore bar e furti korte geche @everyone
    ("gqkNIgtQ_J", []),            # C2 Atik: Jail theke text korteci sala..
    ("dOe-NtSxqf", []),            # M16 Palash: E bhai eto haha disos ken bhai? Juta toh eram e hoy (↩ Shawal)
    ("dYknAGZSVi", []),            # C3 Sabid: Aibar dite parlam na..tobe 4 ta korbo to..
    ("cRtJc5kBVr", []),            # M24 Raiyan: Ekta meyer sthe prem koray dibe (↩ Di Pro)
    ("gFoKmrVk9h", []),            # C4 Shihab: shibir er gupto bamponthi shakhay join disi
    ("gpXjkrps7e", []),            # M28 Zidan: Type of shi Arafat would share (↩ Moshiur unsent)
    ("b1wNDdR08z", []),            # C5 Siam: Ss niye rakhlam, ct na pichaile... (↩ Raja unsent)
    ("h9No4BQ-f8", []),            # M23 Palash: Naak ar goway tel maira ashbo. Ghumay thakte thakte mere dite bolish
    ("fx-4F8xrWp", []),            # M38 Zidan: মানে তোরা কি রেগুলার জুনিয়রদের খেদমত করস নাকি? (↩ Zidan)
    ("bdanRS2-b2", []),            # M43 Palash: নতুন বছর আপনাকে মুখ থেকে গুয়া পর্যন্ত সুখ দিক... HAPPY NEW YEAR
    ("hK0v_Km685", []),            # C9 NEON: @Meta AI ami uthso, ami boltesi ami gay
]
group["larp"] = []
for suf, pair_sufs in LARP_CARDS:
    mid = by_suffix(suf)
    o = msg(mid)
    if mid in focus:
        o["why"] = focus[mid].get("why")
    if pair_sufs:
        o["pair"] = [msg(by_suffix(ps)) for ps in pair_sufs]
    group["larp"].append(o)

# "Who said this?" Quiz (4 iconic boys-GC MCQs, 4 distinct authors)
QUIZ_ITEMS = [
    ("gx5ylOcwT2", None),       # Sojib: Hello,Mom Babu!
    ("f3ZgFRBvJo", "2303019"),  # Palash (M12): "Sax korbo" - @Fuad Tasin (force Tasin as decoy!)
    ("b68-nhWbKz", None),       # Siyam (M14): Kon din abr bolbi tor machine nie arekjon khelce (↩ Moshiur)
    ("cACL-k-L4E", None),       # Raiyan (M27): Meme ready korsilm . Voye dilm na m rapist tag khaye jaite pari vai
]
top_posters = [p for p, _ in Counter(P(m[2]) for m in chat).most_common(16)]
group["quiz"] = []
for i, (suf, force_decoy) in enumerate(QUIZ_ITEMS):
    mid = by_suffix(suf)
    m = by_id[mid]
    right = P(m[2])
    q_msg = msg(mid)
    reply_pid = P(by_id[m[6]][2]) if m[6] and m[6] in by_id else None
    others = [p for p in top_posters if p != right and p != reply_pid and p != force_decoy]
    wrong = []
    if force_decoy and force_decoy != right:
        wrong.append(force_decoy)
    k_idx = 0
    while len(wrong) < 3 and k_idx < len(others):
        cand = others[(i * 3 + k_idx * 2) % len(others)]
        if cand not in wrong:
            wrong.append(cand)
        k_idx += 1
    pos = (i * 2 + 1) % 4
    opts = wrong[:pos] + [right] + wrong[pos:]
    group["quiz"].append({
        "quote": q_msg,
        "options": [{"pid": p, "name": name(p)} for p in opts],
        "answer": right,
    })

# ---- awards ----------------------------------------------------------------------------------------
EXCLUDE_HELPER = {"2303001", "2303057"}  # Moon, Raja (CRs)
AWARDS = [
    ("stat", "yapper", "Chief Yapper", "Sent the most messages in the boys GC all year.", "messages"),
    ("stat", "reply_guy", "Reply Guy", "Hit the reply button more than anyone else.", "replies"),
    ("stat", "laugh_factory", "Class Clown", "Collected the most 😆 reactions all year.", "laughs"),
    ("label", "roaster", "Roast Master", "Handed out the most ruthless burns and allegations.", "roasts"),
    ("label", "larper", "Top Larper", "Made the boldest claims with zero shame.", "larp points"),
    ("stat", "meta_ai_summoner", "Meta AI Handler", "Dragged @Meta AI into boys-GC chaos the most.", "summons"),
    ("label", "helper", "Top Helper", "Non-CR who actually answered questions and helped out.", "help points"),
    ("stat", "silent_supporter", "Silent Supporter", "Barely typed a word, still reacted to everything.", "reactions per message"),
    ("stat", "unsend_king", "Unsend Speedrunner", "Unsent the most messages before screenshots landed.", "unsends"),
    ("stat", "ghost", "The Ghost", "In the boys GC all year. Said nothing.", "messages"),
]
awards = []
for src, key, title, line, unit in AWARDS:
    b = (stats["boards"] if src == "stat" else lb["boards"])[key]
    rows = [r for r in b["rows"] if not (key == "helper" and r["pid"] in EXCLUDE_HELPER)][:3]
    out_rows = []
    for r in rows:
        v = r["value"]
        if isinstance(v, float):
            v = round(v, 1)
        out_rows.append({"pid": r["pid"], "name": r["name"], "value": v})
    ev = None
    for i in (rows[0].get("evidence") or []):
        if by_id.get(i) and by_id[i][3]:
            ev = msg(i)
            break
    awards.append({"key": key, "title": title, "line": line, "unit": unit, "rows": out_rows, "example": ev})

# ---- personal cards --------------------------------------------------------------------------------
pm = defaultdict(list)
for m in chat:
    pm[P(m[2])].append(m)

recv = defaultdict(Counter)
given = defaultdict(Counter)
fans = defaultdict(Counter)
delays = defaultdict(list)
for mid, actor, r, tms in rx:
    a = P(actor)
    given[a][emo(r)] += 1
    m = by_id.get(mid)
    if not m or m[2] in BOT_IDS:
        continue
    au = P(m[2])
    recv[au][emo(r)] += 1
    if au != a:
        fans[au][a] += 1
        if tms:
            d = (tms - m[8]) / 1000
            if 0 <= d < 86400:
                delays[a].append(d)

replies = Counter()
for m in chat:
    if m[6] and m[6] in by_id and by_id[m[6]][2] not in BOT_IDS:
        a, b = P(m[2]), P(by_id[m[6]][2])
        if a != b:
            replies[(a, b)] += 1

all_awards = {}
for a in awards:
    for i, r in enumerate(a["rows"]):
        all_awards.setdefault(r["pid"], []).append({"title": a["title"], "place": i + 1})

rolls = sorted(p for p in people if p.startswith("2303"))
rank_msgs = {p: i + 1 for i, p in enumerate(sorted(rolls, key=lambda p: (-len(pm.get(p, [])), p)))}
cards = {}
feat = {}
for pid in rolls:
    ms = pm.get(pid, [])
    texts = [m for m in ms if m[3] and not m[5] and not BUMP.search(m[3])]
    n = len(ms)
    lab = [labels[m[0]] for m in texts if m[0] in labels]
    hours = Counter(loc(m[1]).hour for m in ms)
    months = Counter(loc(m[1]).month for m in ms)
    days = {loc(m[1]).date() for m in ms}
    rsum = sum(recv[pid].values())
    gsum = sum(given[pid].values())
    # Keep all unfiltered jokes/slang/roasts/drama; only skip real hospital emergencies
    light = [m for m in texts if not HEALTH.search(m[3])]
    banger = max(light, key=lambda m: len(rx_by_msg.get(m[0], [])), default=None)
    top3 = sorted(light, key=lambda m: -len(rx_by_msg.get(m[0], [])))[:3]
    fan = fans[pid].most_common(1)
    mutual = sorted(((min(replies[(pid, q)], replies[(q, pid)]), replies[(pid, q)] + replies[(q, pid)], q) for q in rolls if q != pid), reverse=True)
    bestie = mutual[0] if mutual and mutual[0][0] > 0 else None
    sig = given[pid].most_common(1)
    bn = sum(1 for m in texts if BN.search(m[3]))
    rate = lambda k: round(sum(1 for l in lab if l.get(k)) / len(lab), 3) if lab else 0
    c = {
        "pid": pid, "roll": pid, "name": name(pid), "cr": people[pid].get("cr", False),
        "messages": n, "rank": rank_msgs[pid], "of": len(rolls), "active_days": len(days),
        "peak_hour": hours.most_common(1)[0][0] if hours else None,
        "best_month": months.most_common(1)[0][0] if months else None,
        "months": [months.get(i, 0) for i in range(1, 13)],
        "reactions_received": rsum, "reactions_given": gsum,
        "top_received": recv[pid].most_common(3),
        "signature": {"emoji": sig[0][0], "share": round(sig[0][1] / gsum, 3)} if sig else None,
        "banger": msg(banger[0]) if banger and rx_by_msg.get(banger[0]) else None,
        "top_messages": [msg(m[0]) for m in top3 if rx_by_msg.get(m[0])],
        "fan": {"name": name(fan[0][0]), "count": fan[0][1]} if fan else None,
        "bestie": {"name": name(bestie[2]), "to": replies[(pid, bestie[2])], "from": replies[(bestie[2], pid)]} if bestie else None,
        "reaction_speed": round(statistics.median(delays[pid]), 1) if len(delays[pid]) >= 10 else None,
        "bangla_share": round(bn / len(texts), 3) if texts else None,
        "stealth": {
            "unsent": sum(1 for m in ms if m[5]),
            "edited": sum(1 for m in ms if m[7]),
            "bumps": sum(1 for m in ms if BUMP.search(m[3] or "")),
            "everyone": sum(1 for m in texts if "@everyone" in m[3].lower()),
        },
        "vibe": {"funny": rate("funny"), "helpful": rate("helpful"), "savage": rate("savage"), "wholesome": rate("wholesome")},
        "larp": sum(1 for m in texts if (focus.get(m[0]) or {}).get("larp")),
        "awards": all_awards.get(pid, []),
        "seconds": sec.get(pid, 0),
        "night_share": round(sum(v for h, v in hours.items() if h < 5) / n, 3) if n else 0,
        "laughs": sum(v for e, v in recv[pid].items() if e in LAUGHS),
    }
    cards[pid] = c
    if n >= 15:
        hv = [hours.get(h, 0) / n for h in range(24)]
        ev = [given[pid].get(e, 0) / max(gsum, 1) for e, _ in emoji_total.most_common(10)]
        feat[pid] = hv + ev + [c["bangla_share"] or 0, c["vibe"]["funny"], c["vibe"]["savage"]]


def cos(a, b):
    na, nb = math.sqrt(sum(x * x for x in a)), math.sqrt(sum(x * x for x in b))
    return sum(x * y for x, y in zip(a, b)) / (na * nb) if na and nb else 0


for pid, f in feat.items():
    sims = sorted(((cos(f, g), q) for q, g in feat.items() if q != pid), reverse=True)
    cards[pid]["twin"] = {"name": name(sims[0][1]), "match": round(sims[0][0] * 100)}
    cards[pid]["opposite"] = {"name": name(sims[-1][1]), "match": round(sims[-1][0] * 100)}

# ---- archetypes ------------------------------------------------------------------------------------
ARCH = {
    "comedian": ("The Hall-Room Comedian", "Hasi-r factory", "The chat loses it whenever you type."),
    "hype": ("The Shadow Hype Squad", "Chup-chap supporter", "Few words, nonstop reactions, instant thumbs."),
    "cr": ("The Unofficial CR", "Badge chara CR", "Announcements, @everyone and chaos management."),
    "seconder": ("The Motion Seconder", "\"2️⃣\" bolte ostad", "Never first to rant, always first to back it."),
    "night": ("The Midnight Menace", "Raat jaga pakhi", "Your wildest messages drop after midnight."),
    "destroyer": ("The Evidence Destroyer", "Proman lop", "Edit, unsend, repeat. No screenshots survive."),
    "avro": ("The Avro Purist", "Bangla-r rokkhok", "Proper Bangla script, even when roasting."),
    "talker": ("The Main Character", "Group-er nayok", "The boys GC moves when you move."),
    "zen": ("The Silent Watcher", "Nirob dorshok", "Quiet all year, witnessed every single allegation."),
}
scores = defaultdict(dict)
for pid, c in cards.items():
    n = c["messages"]
    if n < 10:
        continue
    s = scores[pid]
    s["comedian"] = c["laughs"] / n
    s["hype"] = c["reactions_given"] / n
    s["cr"] = (c["stealth"]["everyone"] + 3 * c["vibe"]["helpful"] * n) / n
    s["seconder"] = (c["seconds"] + c["stealth"]["bumps"]) / max(n, 1)
    s["night"] = c["night_share"]
    s["destroyer"] = (c["stealth"]["unsent"] + c["stealth"]["edited"]) / n
    s["avro"] = c["bangla_share"] or 0
    s["talker"] = n
for k in ARCH:
    if k == "zen":
        continue
    vals = [s[k] for s in scores.values()]
    mu, sd = statistics.mean(vals), statistics.pstdev(vals) or 1
    for s in scores.values():
        s[k] = (s[k] - mu) / sd
for pid, c in cards.items():
    k = max(scores[pid], key=scores[pid].get) if pid in scores else "zen"
    t, bn_name, line = ARCH[k]
    if k == "cr" and c["cr"]:
        t, bn_name, line = "The Real CR", "Asol CR", "Announcements, @everyone and holding the section together."
    c["archetype"] = {"key": k, "title": t, "bangla": bn_name, "line": line}

# Hand-picked taglines & lines (analysis/member-taglines.md)
TITLES_MD = os.path.join(ROOT, "analysis", "member-taglines.md")
if os.path.exists(TITLES_MD):
    cols = None
    for row in open(TITLES_MD, encoding="utf-8"):
        if not row.startswith("|"):
            continue
        cells = [x.strip() for x in row.strip().strip("|").split("|")]
        if cols is None:
            cols = [x.lower() for x in cells]
            continue
        if cells and set(cells[0]) <= {"-"}:
            continue
        r = dict(zip(cols, cells))
        a = cards.get(r.get("roll", ""), {}).get("archetype")
        if a is None:
            continue
        if r.get("tagline"):
            a["title"], a["bangla"] = r["tagline"], ""
        if "line" in r:
            a["line"] = r["line"]

# The Ghost award synchronized with cards
for a in awards:
    if a["key"] == "ghost":
        q = sorted(cards.values(), key=lambda c: (c["messages"], c["reactions_given"], c["name"]))[:3]
        a["rows"] = [{"pid": c["pid"], "name": c["name"], "value": c["messages"]} for c in q]
        a["line"] = "In the boys GC all year. Said nothing."
        for c in cards.values():
            c["awards"] = [x for x in c["awards"] if x["title"] != "The Ghost"]
        for i, c in enumerate(q):
            c["awards"].append({"title": "The Ghost", "place": i + 1})

group["daily"] = {d: len(ms) for d, ms in sorted(day_msgs.items()) if d >= "2026-01-01"}

# Avatars: prefer Boys GC downloaded avatars; fallback to sec-a-wraped avatars for former/alt accounts
avatars = {}
os.makedirs(os.path.join(OUT, "media", "avatars"), exist_ok=True)
# Group downloaded avatars by pid (pick the account with most messages if multiple accounts have avatars)
avail_by_pid = {}
for f in glob.glob(os.path.join(ROOT, "data", "media", "avatars", "*")):
    cid = os.path.splitext(os.path.basename(f))[0]
    pid = P(cid)
    if pid.startswith("acct:") or pid == "meta-ai":
        continue
    avail_by_pid.setdefault(pid, []).append((cid, f))

for pid in rolls:
    dst = os.path.join(OUT, "media", "avatars", pid + ".webp")
    if pid in avail_by_pid:
        # Prefer primary account (first in people[pid]['accounts'] or most active)
        src = avail_by_pid[pid][0][1]
        ship_picture(src, dst, AVATAR_MAX, quality=82)
        avatars[pid] = f"media/avatars/{pid}.webp"
    else:
        ref = os.path.join(REF_AVATARS, pid + ".webp")
        if os.path.exists(ref):
            ship_picture(ref, dst, AVATAR_MAX, quality=82)
            avatars[pid] = f"media/avatars/{pid}.webp"

# Meta AI official ring avatar for @Meta AI chat bubbles
meta_ai_src = os.path.join(ROOT, "data", "media", "avatars", "meta-ai.png")
if os.path.exists(meta_ai_src):
    meta_ai_dst = os.path.join(OUT, "media", "avatars", "meta-ai.webp")
    ship_picture(meta_ai_src, meta_ai_dst, AVATAR_MAX, quality=90)
    avatars["meta-ai"] = "media/avatars/meta-ai.webp"

site = {
    "title": "CSE SEC A: BOYS Wrapped 2026",
    "group_name": "CSE SEC A: BOYS",
    "group": group,
    "awards": awards,
    "people": cards,
    "avatars": avatars,
    "range": "1 Jan to 7 Dec 2026",
}

# Remove stale media files in site/public/media that site.json no longer references
keep = set(re.findall(r'"(media/[^"]+)"', json.dumps(site, ensure_ascii=False)))
for d in ("media", "media/avatars"):
    for f in os.listdir(os.path.join(OUT, d)):
        fp = os.path.join(OUT, d, f)
        if os.path.isfile(fp) and f"{d}/{f}" not in keep:
            os.remove(fp)

json.dump(site, open(os.path.join(OUT, "data", "site.json"), "w", encoding="utf-8"), ensure_ascii=False)
print(json.dumps({
    "people": len(cards),
    "avatars": len(avatars),
    "media": len(used_media),
    "top_media": len(group["top_media"]),
    "vital_media": len(group["vital_media"]),
    "wave": len(group["wave"]),
    "meta_ai_stream": len(group["meta_ai"]["stream"]),
    "larp": len(group["larp"]),
    "quiz": len(group["quiz"]),
    "awards": len(awards),
    "kb": os.path.getsize(os.path.join(OUT, "data", "site.json")) // 1024,
}, ensure_ascii=False, indent=1))
