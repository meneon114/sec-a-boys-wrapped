// Messenger LightSpeed history extractor — runs in the page's MAIN world.
// Install with: browse.eval({ world: "main", expression: <this file's text> })
// It is idempotent: re-running it keeps the existing state.
//
// How it works
// - Hooks WebSocket.prototype.send so every gateway socket gets a 'message' listener.
// - Every incoming frame that carries a LightSpeed payload ({"request_id":..,"payload":"{\"step\":..}"})
//   and mentions our thread key is queued verbatim (raw source of truth, decoded offline).
// - step(): asks the app to load the next older page of the thread, using the app's own stored
//   procedure (LSIssueMessagesRangeQueryStoredProcedure) inside a proper LS transaction. This is
//   exactly what scrolling up does, minus the UI.
// - stepFrom(tsMs, mid): fallback that issues the raw "228" (fetch messages) task with an explicit
//   reference point, for resuming after a reload when the in-memory range table has been reset.
// - drain(maxChars): hands queued raw payloads back to the caller (to be written to disk).
(() => {
  const THREAD = "8910500445661208";
  if (window.__X && window.__X.version === 3) return "already-installed";

  const X = (window.__X = window.__X || {});
  X.version = 3;
  X.thread = THREAD;
  X.queue = X.queue || [];          // raw payload records waiting to be drained
  X.seenFrames = X.seenFrames || 0; // frames that matched
  X.totalQueued = X.totalQueued || 0;
  X.oldest = X.oldest || null;      // {ts, mid} of the oldest upsertMessage seen for THREAD
  X.newest = X.newest || null;
  X.msgIds = X.msgIds || new Set();
  X.lastErr = null;
  X.lastStepAt = 0;
  X.steps = X.steps || 0;

  const dec = new TextDecoder();

  function noteMessages(payloadStr) {
    // cheap scan of upsertMessage calls for progress tracking (full decode happens offline)
    let p;
    try { p = JSON.parse(payloadStr); } catch (e) { return; }
    const walk = (n) => {
      if (!Array.isArray(n)) return;
      if (n[0] === 5 && n[1] === "upsertMessage") {
        const a = n.slice(2);
        const tk = Array.isArray(a[3]) && a[3][0] === 19 ? a[3][1] : String(a[3]);
        const ts = Array.isArray(a[5]) && a[5][0] === 19 ? Number(a[5][1]) : Number(a[5]);
        const mid = a[8];
        if (tk === THREAD && typeof mid === "string") {
          X.msgIds.add(mid);
          if (!X.oldest || ts < X.oldest.ts) X.oldest = { ts, mid };
          if (!X.newest || ts > X.newest.ts) X.newest = { ts, mid };
        }
        return;
      }
      for (const c of n) walk(c);
    };
    walk(p.step);
  }

  function onFrame(bytes, url) {
    let s;
    try { s = dec.decode(bytes); } catch (e) { return; }
    const i = s.indexOf('{"request_id"');
    if (i < 0) return;
    if (s.indexOf(THREAD, i) < 0) return; // only frames that touch our thread
    let o;
    try { o = JSON.parse(s.slice(i)); } catch (e) { X.parseFail = (X.parseFail || 0) + 1; return; }
    if (typeof o.payload !== "string") return;
    X.seenFrames++;
    X.queue.push({ t: Date.now(), url: url.split("?")[0], request_id: o.request_id, sp: o.sp || null, payload: o.payload });
    X.totalQueued++;
    noteMessages(o.payload);
  }

  if (!X.hooked) {
    X.hooked = true;
    const P = WebSocket.prototype;
    const origSend = P.send;
    P.send = function (d) {
      try {
        if (!this.__xh) {
          this.__xh = 1;
          const url = this.url;
          this.addEventListener("message", (ev) => {
            const d = ev.data;
            if (d instanceof ArrayBuffer) onFrame(new Uint8Array(d), url);
            else if (d instanceof Blob) d.arrayBuffer().then((a) => onFrame(new Uint8Array(a), url));
            else if (typeof d === "string") onFrame(new TextEncoder().encode(d), url);
          });
        }
      } catch (e) {}
      return origSend.call(this, d);
    };
  }

  async function getDb() { return await require("LSDatabaseSingleton").LSDatabaseSingleton; }

  X.range = async function () {
    const db = await getDb();
    const I64 = require("I64");
    const tk = I64.of_string(THREAD);
    let out = null;
    await db.runInTransaction(async (tx) => {
      const R = require("ReQL");
      const rng = await R.firstAsync(R.fromTableDescending(tx.messages_ranges_v2__generated).getKeyRange(tk));
      if (rng) out = { min: I64.to_string(rng.minTimestampMs), minMid: rng.minMessageId, hasMoreBefore: rng.hasMoreBefore, isLoadingBefore: rng.isLoadingBefore };
    }, "readonly", void 0, void 0, "x:range");
    return out;
  };

  // Load the next older page through the app's own stored procedure.
  X.step = async function () {
    const db = await getDb();
    const I64 = require("I64"), E = require("LSIntEnum");
    const DIR = require("LSMailboxMessagesRangeQueryDirection").BEFORE;
    const tk = I64.of_string(THREAD);
    let info = null;
    await db.runInTransaction(async (tx) => {
      const R = require("ReQL");
      const rng = await R.firstAsync(R.fromTableDescending(tx.messages_ranges_v2__generated).getKeyRange(tk));
      if (!rng) { info = { issued: false, why: "no-range" }; return; }
      info = { min: I64.to_string(rng.minTimestampMs), hasMoreBefore: rng.hasMoreBefore, isLoadingBefore: rng.isLoadingBefore };
      if (rng.isLoadingBefore || !rng.hasMoreBefore) { info.issued = false; return; }
      await require("LSIssueMessagesRangeQueryStoredProcedure")(require("LSFactory")(tx), {
        direction: E.ofNumber(DIR), referenceTimestampMs: rng.minTimestampMs, threadKey: tk,
      });
      info.issued = true;
    }, "readwrite", void 0, void 0, "x:step");
    X.steps++;
    X.lastStepAt = Date.now();
    return info;
  };

  // Fallback: issue the raw fetch-messages task (label 228) from an explicit reference point.
  X.stepFrom = async function (tsMs, mid) {
    const db = await getDb();
    const I64 = require("I64");
    let ok = false;
    await db.runInTransaction(async (tx) => {
      const ls = require("LSFactory")(tx);
      const cur = await ls.storedProcedure(require("LSGetCursor"), I64.of_string("1"));
      const cursor = Array.isArray(cur) ? cur[0] : cur;
      const payload = '{"thread_key":' + THREAD + ',"direction":0,"reference_timestamp_ms":' + String(tsMs) +
        ',"reference_message_id":' + JSON.stringify(mid) + ',"sync_group":1,"cursor":' + JSON.stringify(cursor == null ? null : String(cursor)) + "}";
      const z = I64.of_string("0");
      await ls.storedProcedure(require("LSIssueNewTask"), "mrq." + THREAD, I64.of_string("228"), payload, void 0, void 0, z, z, void 0, void 0, z, z);
      ok = true;
    }, "readwrite", void 0, void 0, "x:stepFrom");
    X.steps++;
    X.lastStepAt = Date.now();
    return { issued: ok, from: { tsMs, mid } };
  };

  // Return queued raw payloads (removing them) up to ~maxChars characters of JSON.
  X.drain = function (maxChars) {
    maxChars = maxChars || 4000000;
    const out = [];
    let size = 0;
    while (X.queue.length && (size < maxChars || out.length === 0)) {
      const r = X.queue.shift();
      size += r.payload.length + 200;
      out.push(r);
    }
    return JSON.stringify(out);
  };

  X.status = function () {
    return {
      steps: X.steps, frames: X.seenFrames, parseFail: X.parseFail || 0, queued: X.queue.length, totalQueued: X.totalQueued,
      msgs: X.msgIds.size, oldest: X.oldest, newest: X.newest,
      oldestISO: X.oldest ? new Date(X.oldest.ts).toISOString() : null,
    };
  };

  // Field-name maps for stored procedures, parsed from the app's own SP source ("field:e[N]").
  X.spFieldMaps = function (names) {
    const out = {};
    for (const name of names) {
      const mod = "LS" + name[0].toUpperCase() + name.slice(1);
      let src;
      try { src = String(require(mod)); } catch (e) { out[name] = null; continue; }
      const map = {};
      const re = /([A-Za-z_$][\w$]*):e\[(\d+)\]/g;
      let m;
      while ((m = re.exec(src))) { if (!(m[2] in map)) map[m[2]] = m[1]; }
      out[name] = map;
    }
    return out;
  };

  // Read thread metadata (participants, contacts, thread info) from LSDatabaseSingleton.
  X.threadMeta = async function () {
    const db = await getDb();
    const I64 = require("I64");
    const R = require("ReQL");
    const tk = I64.of_string(THREAD);
    const norm = (obj) => {
      if (obj == null) return obj;
      if (Array.isArray(obj) && obj.length === 2 && typeof obj[0] === "number" && typeof obj[1] === "number") {
        try { return I64.to_string(obj); } catch (e) { return obj; }
      }
      if (Array.isArray(obj)) return obj.map(norm);
      if (typeof obj === "object") {
        const res = {};
        for (const [k, v] of Object.entries(obj)) res[k] = norm(v);
        return res;
      }
      return obj;
    };
    let thread = null, participants = [], contacts = [];
    await db.runInTransaction(async (tx) => {
      try {
        if (tx.threads) {
          const t = await R.firstAsync(R.fromTableAscending(tx.threads).getKeyRange(tk));
          if (t) thread = norm(t);
        }
      } catch (e) {}
      const cids = new Set();
      try {
        const ptbl = tx.participants;
        if (ptbl) {
          const rows = await R.toArrayAsync(R.fromTableAscending(ptbl).getKeyRange(tk));
          for (const row of rows) {
            const nr = norm(row);
            participants.push(nr);
            if (nr.contactId) cids.add(String(nr.contactId));
          }
        }
      } catch (e) {}
      try {
        const ctbl = tx.contacts;
        if (ctbl) {
          for (const cid of cids) {
            const c = await R.firstAsync(R.fromTableAscending(ctbl).getKeyRange(I64.of_string(cid)));
            if (c) contacts.push(norm(c));
          }
        }
      } catch (e) {}
    }, "readonly", void 0, void 0, "x:meta");
    return { thread, participants, contacts };
  };

  // Inspect existing messages already in LightSpeed DB (useful for initial oldest/newest check).
  X.dbRangeSummary = async function () {
    const db = await getDb();
    const I64 = require("I64");
    const R = require("ReQL");
    const tk = I64.of_string(THREAD);
    let count = 0, oldest = null, newest = null;
    await db.runInTransaction(async (tx) => {
      if (!tx.messages) return;
      const rows = await R.toArrayAsync(R.fromTableAscending(tx.messages).getKeyRange(tk));
      count = rows.length;
      for (const m of rows) {
        const ts = Number(I64.to_string(m.timestampMs));
        const mid = m.messageId;
        if (!oldest || ts < oldest.ts) oldest = { ts, mid };
        if (!newest || ts > newest.ts) newest = { ts, mid };
      }
    }, "readonly", void 0, void 0, "x:dbSummary");
    return { count, oldest, newest };
  };

  return "installed";
})()
