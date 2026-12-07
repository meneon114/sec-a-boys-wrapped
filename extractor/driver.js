// One crawl batch. Paste this file's text as the `code` of a browse `execute` call,
// always with the same `tab` and a timeoutMs of ~300000. Run it again until it returns done:true.
//
// It (re)installs extractor/inject.js into the page's main world if needed, pages backwards through
// the thread with explicit reference points (resume-safe), and writes the captured raw payloads to
// RAW_DIR/chunk_NNNNN.json. Progress is kept in `state` (per tab) and mirrored to RAW_DIR/progress.json.
const SP = "/tmp/claude-1000/-home-inj-src--t3-projects-sec-a-wraped/335fd2e7-7e2c-44a9-ab19-20c9367fda78/scratchpad";
const RAW_DIR = SP + "/raw";
const CUTOFF_MS = 1767204000000; // 2026-01-01 00:00 Asia/Dhaka (UTC+6)
const BATCH = 40;                // pages per execute call (20 messages per page)
const PACE_MS = 2500;            // polite gap between requests

const ev = (expression) => browse.eval({ world: "main", expression });
const status = async () => JSON.parse(await ev("JSON.stringify(window.__X.status())"));

if (!state.chunkNo) {
  // resume from the progress file if this is a fresh tab
  try {
    const p = JSON.parse(await files.read(RAW_DIR + "/progress.json", "utf8"));
    state.chunkNo = p.chunkNo; state.resume = p.resume; state.pages = p.pages || 0;
  } catch (e) { state.chunkNo = 1; state.pages = 0; }
}

let installed = await ev("!!(window.__X && window.__X.version === 3)");
if (!installed) {
  await ev(await files.read(SP + "/browse/inject.js", "utf8"));
  await page.waitForTimeout(3000); // let the gateway sockets send once so the hook attaches
}

let done = false, stalled = false, stall = 0, issued = 0, note = null;
for (let i = 0; i < BATCH; i++) {
  const st = await status();
  const ref = (st.oldest && (!state.resume || st.oldest.ts <= state.resume.ts)) ? st.oldest : (state.resume || { ts: Date.now(), mid: "" });
  if (ref.ts < CUTOFF_MS) { done = true; note = "reached cutoff"; break; }

  const r = await ev("window.__X.stepFrom(" + ref.ts + "," + JSON.stringify(ref.mid) + ").then(r => JSON.stringify(r)).catch(e => 'ERR ' + String(e && e.message || e))");
  issued++;
  if (String(r).startsWith("ERR")) { note = r; stall++; }

  // wait (up to 12s) for the oldest known message to move past the reference point
  let progressed = false;
  for (let w = 0; w < 24; w++) {
    await page.waitForTimeout(500);
    const s2 = await status();
    if (s2.oldest && s2.oldest.ts < ref.ts) { progressed = true; state.resume = s2.oldest; break; }
  }
  if (!progressed) {
    // a page made only of non-upsertMessage items (reaction notices, removed messages) moves the app's
    // range but not __X.oldest: adopt the range min as the next reference point
    const rr = await ev("window.__X.range().then(r => JSON.stringify(r))");
    const rg = rr && rr !== "null" ? JSON.parse(rr) : null;
    if (rg && Number(rg.min) < ref.ts && ref.ts - Number(rg.min) < 30 * 86400000) {
      state.resume = { ts: Number(rg.min), mid: rg.minMid }; progressed = true; state.rangeSkips = (state.rangeSkips || 0) + 1;
    }
  }
  if (progressed) { stall = 0; state.pages++; }
  else {
    stall++;
    if (stall >= 3) {
      // maybe there is simply nothing older: ask the app's own range query, which knows hasMoreBefore
      const rng = await ev("window.__X.range().then(r => JSON.stringify(r))");
      note = "stall x" + stall + " range=" + rng;
      if (rng && rng !== "null" && JSON.parse(rng).hasMoreBefore === false) { done = true; note = "no more history (" + rng + ")"; break; }
    }
    if (stall >= 6) { stalled = true; break; }
    await page.waitForTimeout(10000 * stall); // back off
  }
  await page.waitForTimeout(PACE_MS);
}

// flush everything captured so far to disk
let written = 0;
while (true) {
  const q = Number(await ev("window.__X.queue.length"));
  if (!q) break;
  const n = Number(await ev("(() => { window.__chunk = window.__X.drain(3000000); return window.__chunk.length; })()"));
  let s = "";
  for (let o = 0; o < n; o += 80000) s += await ev("window.__chunk.slice(" + o + "," + (o + 80000) + ")");
  const name = RAW_DIR + "/chunk_" + String(state.chunkNo).padStart(5, "0") + ".json";
  await files.write(name, s);
  state.chunkNo++; written++;
}
const st = await status();
const progress = { chunkNo: state.chunkNo, resume: state.resume, pages: state.pages, done, stalled, note, at: new Date().toISOString(),
  oldestISO: state.resume ? new Date(state.resume.ts).toISOString() : null, sessionMsgs: st.msgs, parseFail: st.parseFail, rangeSkips: state.rangeSkips || 0 };
await files.write(RAW_DIR + "/progress.json", JSON.stringify(progress, null, 2));
return { ...progress, issued, chunksWritten: written };
