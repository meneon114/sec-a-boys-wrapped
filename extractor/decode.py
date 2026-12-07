# /// script
# requires-python = ">=3.12"
# dependencies = ["psycopg[binary]>=3.2"]
# ///
"""Decode captured Messenger LightSpeed payloads into Postgres + flat JSONL exports.

Usage:  uv run extractor/decode.py <raw_dir> [--db postgresql://...] [--out data/export]

<raw_dir> holds chunk_*.json files written by extractor/driver.js. Each chunk is a JSON array of
{t, url, request_id, sp, payload}, where payload is a LightSpeed program: a nested array tree whose
procedure calls look like [5, "procName", arg0, arg1, ...]. Arguments are literals, with [19,"123"]
for int64 and [9] for null. data/sp_field_maps.json maps argument positions to field names; it was
read from the app's own stored-procedure source.

Re-runnable: it rebuilds the tables from scratch each time.
"""
import glob
import json
import os
import sys
from datetime import datetime, timezone

import psycopg

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
THREAD = "8910500445661208"
DEFAULT_DB = "postgresql://wrapped:wrapped@127.0.0.1:5544/wrapped"

MAPS = json.load(open(os.path.join(ROOT, "data", "sp_field_maps.json"), encoding="utf-8"))
META = json.load(open(os.path.join(ROOT, "data", "thread_meta.json"), encoding="utf-8"))


def arg(v):
    if isinstance(v, list):
        if len(v) == 2 and v[0] == 19:
            return str(v[1])
        if len(v) == 1 and v[0] == 9:
            return None
    return v


def calls_of(payload_str):
    try:
        p = json.loads(payload_str)
    except Exception:
        return
    stack = [p.get("step")]
    out = []
    while stack:
        n = stack.pop()
        if not isinstance(n, list):
            continue
        if len(n) > 1 and n[0] == 5 and isinstance(n[1], str):
            out.append((n[1], [arg(a) for a in n[2:]]))
            continue
        stack.extend(reversed(n))
    yield from out


def named(proc, args):
    m = MAPS.get(proc) or {}
    rec = {}
    for i, v in enumerate(args):
        rec[m.get(str(i), f"_{i}")] = v
    return rec


def to_int(v):
    try:
        return int(v)
    except (TypeError, ValueError):
        return None


def iso(ms):
    return datetime.fromtimestamp(int(ms) / 1000, tz=timezone.utc) if ms else None


SCHEMA = """
DROP TABLE IF EXISTS reactions, attachments, edits, messages, members, unknown_calls CASCADE;
CREATE TABLE members (
  contact_id text PRIMARY KEY, name text, first_name text, nickname text, username text,
  is_admin boolean, is_super_admin boolean, join_state int, profile_pic_url text, raw jsonb
);
CREATE TABLE messages (
  message_id text PRIMARY KEY, thread_key text, ts timestamptz, ts_ms bigint, sender_id text,
  text text, is_admin_message boolean, is_unsent boolean, is_forwarded boolean,
  reply_to_message_id text, reply_to_user_id text, reply_snippet text, reply_message_text text,
  reply_source_type int, mention_ids text[], sticker_id text, edit_count int,
  displayed_content_types bigint, raw jsonb
);
CREATE TABLE reactions (
  message_id text, actor_id text, reaction text, ts_ms bigint, ts timestamptz,
  PRIMARY KEY (message_id, actor_id)
);
CREATE TABLE attachments (
  message_id text, attachment_fbid text, kind text, attachment_type int, filename text, mime text,
  preview_url text, playable_url text, title text, subtitle text, raw jsonb,
  PRIMARY KEY (message_id, attachment_fbid, kind)
);
CREATE TABLE edits (original_message_pk text, edit_ts_ms bigint, content text, PRIMARY KEY (original_message_pk, edit_ts_ms));
CREATE TABLE unknown_calls (proc text PRIMARY KEY, n int, sample jsonb);
"""


def main():
    raw_dir = sys.argv[1]
    db = DEFAULT_DB
    out_dir = os.path.join(ROOT, "data", "export")
    a = sys.argv[2:]
    if "--db" in a:
        db = a[a.index("--db") + 1]
    if "--out" in a:
        out_dir = a[a.index("--out") + 1]
    os.makedirs(out_dir, exist_ok=True)

    records = []
    for f in sorted(glob.glob(os.path.join(raw_dir, "chunk_*.json"))):
        records.extend(json.load(open(f, encoding="utf-8")))
    records.sort(key=lambda r: r.get("t", 0))

    messages, reactions, attachments, edits, unknown = {}, {}, {}, {}, {}
    known = {"upsertMessage", "deleteThenInsertMessage", "upsertReaction", "deleteReaction",
             "insertBlobAttachment", "insertXmaAttachment", "insertAttachmentItem", "updateOrInsertEditMessageHistory",
             "insertAttachment", "insertStickerAttachment"}
    for r in records:
        for proc, args in calls_of(r["payload"]):
            rec = named(proc, args)
            if proc in ("upsertMessage", "deleteThenInsertMessage"):
                if rec.get("threadKey") != THREAD:
                    continue
                prev = messages.get(rec["messageId"])
                if prev and to_int(prev.get("authorityLevel") or 0) > to_int(rec.get("authorityLevel") or 0):
                    continue
                messages[rec["messageId"]] = rec
            elif proc == "upsertReaction":
                if rec.get("threadKey") != THREAD:
                    continue
                reactions[(rec["messageId"], rec["actorId"])] = rec
            elif proc == "deleteReaction":
                # positional: (threadKey, messageId, actorId) — logged in unknown_calls too for checking
                if len(args) >= 3 and args[0] == THREAD:
                    reactions.pop((args[1], args[2]), None)
                unknown.setdefault(proc, [0, rec])[0] += 1
            elif proc in ("insertBlobAttachment", "insertXmaAttachment", "insertAttachmentItem"):
                if rec.get("threadKey") != THREAD:
                    continue
                attachments[(rec.get("messageId"), rec.get("attachmentFbid") or "", proc)] = rec
            elif proc == "insertAttachment" and len(args) > 70 and args[32] == THREAD:
                # No field map for this one; positions read from captured calls. In this chat it only
                # appears as the "removed by Meta" placeholder (type 7, text at 70).
                rec = {"messageId": args[37], "attachmentType": args[34], "titleText": args[70], "raw_args": args}
                attachments[(args[37], "", "removedAttachment")] = rec
            elif proc == "insertStickerAttachment" and len(args) > 19 and args[14] == THREAD:
                # Positional: 0 webp url, 3 mime, 4 png url, 13 accessibility label, 18 messageId, 19 sticker id
                rec = {"messageId": args[18], "attachmentType": None, "titleText": args[13], "previewUrl": args[4] or args[0],
                       "previewUrlMimeType": args[16] or args[3], "raw_args": args}
                attachments[(args[18], args[19] or "", "insertStickerAttachment")] = rec
            elif proc == "updateOrInsertEditMessageHistory":
                edits[(rec.get("originalMessagePk"), rec.get("serverAdjustedEditTsMs"))] = rec
            elif proc not in known:
                unknown.setdefault(proc, [0, rec])[0] += 1

    with psycopg.connect(db, autocommit=True) as con:
        con.execute(SCHEMA)
        with con.cursor() as cur:
            parts = {p["contactId"]: p for p in META["participants"]}
            contacts = {c["id"]: c for c in META["contacts"]}
            for cid in set(parts) | set(contacts):
                p, c = parts.get(cid, {}), contacts.get(cid, {})
                cur.execute(
                    "INSERT INTO members VALUES (%s,%s,%s,%s,%s,%s,%s,%s,%s,%s)",
                    (cid, c.get("name"), c.get("firstName"), p.get("nickname"), c.get("username"),
                     p.get("isAdmin"), p.get("isSuperAdmin"), to_int(p.get("groupParticipantJoinState")),
                     c.get("profilePictureLargeUrl") or c.get("profilePictureUrl"), json.dumps({"participant": p, "contact": c})),
                )
            for m in messages.values():
                mids = None
                if m.get("mentionIds"):
                    mids = [x for x in str(m["mentionIds"]).split(",") if x]
                cur.execute(
                    "INSERT INTO messages VALUES (%s,%s,%s,%s,%s,%s,%s,%s,%s,%s,%s,%s,%s,%s,%s,%s,%s,%s,%s)",
                    (m["messageId"], m["threadKey"], iso(m["timestampMs"]), to_int(m["timestampMs"]), m.get("senderId"),
                     m.get("text"), bool(m.get("isAdminMessage")), bool(m.get("isUnsent")), bool(m.get("isForwarded")),
                     m.get("replySourceId"), m.get("replyToUserId"), m.get("replySnippet"), m.get("replyMessageText"),
                     to_int(m.get("replySourceType")), mids, m.get("stickerId"), to_int(m.get("editCount")),
                     to_int(m.get("displayedContentTypes")), json.dumps(m, ensure_ascii=False)),
                )
            for (mid, actor), x in reactions.items():
                cur.execute("INSERT INTO reactions VALUES (%s,%s,%s,%s,%s)",
                            (mid, actor, x.get("reaction"), to_int(x.get("reactionCreationTimestampMs")), iso(x.get("reactionCreationTimestampMs"))))
            for (mid, fbid, kind), x in attachments.items():
                cur.execute(
                    "INSERT INTO attachments VALUES (%s,%s,%s,%s,%s,%s,%s,%s,%s,%s,%s) ON CONFLICT DO NOTHING",
                    (mid, fbid, kind, to_int(x.get("attachmentType")), x.get("filename"),
                     x.get("previewUrlMimeType") or x.get("playableUrlMimeType"), x.get("previewUrl"), x.get("playableUrl"),
                     x.get("titleText"), x.get("subtitleText"), json.dumps(x, ensure_ascii=False)),
                )
            for (pk, ts), x in edits.items():
                cur.execute("INSERT INTO edits VALUES (%s,%s,%s) ON CONFLICT DO NOTHING", (pk, to_int(ts), x.get("messageContent")))
            for proc, (n, sample) in unknown.items():
                cur.execute("INSERT INTO unknown_calls VALUES (%s,%s,%s)", (proc, n, json.dumps(sample, ensure_ascii=False)[:20000]))

    # flat exports for analysis agents (no raw blobs, compact)
    names = {}
    for p in META["participants"]:
        names[p["contactId"]] = p.get("nickname")
    for c in META["contacts"]:
        names[c["id"]] = names.get(c["id"]) or c.get("name")
    with open(os.path.join(out_dir, "messages.jsonl"), "w", encoding="utf-8") as f:
        for m in sorted(messages.values(), key=lambda m: int(m["timestampMs"])):
            rx = [{"by": k[1], "r": v.get("reaction")} for k, v in reactions.items() if k[0] == m["messageId"]]
            f.write(json.dumps({
                "id": m["messageId"], "ts": iso(m["timestampMs"]).isoformat(), "from": m.get("senderId"),
                "from_name": names.get(m.get("senderId")), "text": m.get("text"),
                "admin": bool(m.get("isAdminMessage")), "unsent": bool(m.get("isUnsent")),
                "reply_to": m.get("replySourceId"), "reply_to_user": m.get("replyToUserId"),
                "reactions": rx,
                "attachments": [k[2] for k in attachments if k[0] == m["messageId"]],
            }, ensure_ascii=False) + "\n")
    with open(os.path.join(out_dir, "members.json"), "w", encoding="utf-8") as f:
        json.dump(names, f, ensure_ascii=False, indent=1)

    print(json.dumps({"records": len(records), "messages": len(messages), "reactions": len(reactions),
                      "attachments": len(attachments), "edits": len(edits),
                      "unknown_procs": {k: v[0] for k, v in unknown.items()}}, indent=1))


if __name__ == "__main__":
    main()
