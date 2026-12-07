// Playwright driver for Messenger LightSpeed extraction (follows extractor/driver.js).
// Launches installed Chrome with a dedicated persistent profile so the user can sign into
// Messenger once, then captures sp_field_maps.json, thread_meta.json, and all raw LightSpeed
// payloads down to CUTOFF_MS (resume-safe).
import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");
const DATA_DIR = path.join(ROOT, "data");
const RAW_DIR = path.join(DATA_DIR, "raw");
const PROFILE_DIR = path.join(DATA_DIR, "chrome-profile");
const INJECT_PATH = path.join(__dirname, "inject.js");

const THREAD = "8910500445661208";
const THREAD_URL = `https://www.messenger.com/t/${THREAD}`;
const CUTOFF_MS = Number(process.env.CUTOFF_MS || 1767204000000); // 2026-01-01 00:00 Asia/Dhaka (UTC+6)
const PACE_MS = Number(process.env.PACE_MS || 2500);
const FLUSH_EVERY = 20; // flush captured frames to chunk_NNNNN.json every N pages

const CHROME_CANDIDATES = [
  "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe",
  "C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe",
  process.env.LOCALAPPDATA && path.join(process.env.LOCALAPPDATA, "Google\\Chrome\\Application\\chrome.exe"),
].filter(Boolean);

const chromePath = CHROME_CANDIDATES.find((p) => fs.existsSync(p));
if (!chromePath) {
  console.error("Chrome not found in standard paths.");
  process.exit(1);
}

fs.mkdirSync(RAW_DIR, { recursive: true });
fs.mkdirSync(PROFILE_DIR, { recursive: true });

const require = createRequire(path.join(DATA_DIR, "pw", "package.json"));
const { chromium } = require("playwright-core");

const injectSrc = fs.readFileSync(INJECT_PATH, "utf8");
const PROGRESS_FILE = path.join(RAW_DIR, "progress.json");
const STATUS_FILE = path.join(RAW_DIR, "status.json");

function writeStatus(obj) {
  fs.writeFileSync(STATUS_FILE, JSON.stringify({ ...obj, at: new Date().toISOString() }, null, 2));
}

function loadProgress() {
  try {
    return JSON.parse(fs.readFileSync(PROGRESS_FILE, "utf8"));
  } catch {
    return { chunkNo: 1, resume: null, pages: 0, rangeSkips: 0, done: false };
  }
}

const KNOWN_PROCS = [
  "upsertMessage",
  "deleteThenInsertMessage",
  "upsertReaction",
  "deleteReaction",
  "insertBlobAttachment",
  "insertXmaAttachment",
  "insertAttachmentItem",
  "updateOrInsertEditMessageHistory",
  "insertAttachment",
  "insertStickerAttachment",
];

async function flushQueue(page, state) {
  let written = 0;
  while (true) {
    const q = await page.evaluate(() => (window.__X ? window.__X.queue.length : 0));
    if (!q) break;
    const s = await page.evaluate(() => window.__X.drain(3000000));
    const name = path.join(RAW_DIR, `chunk_${String(state.chunkNo).padStart(5, "0")}.json`);
    fs.writeFileSync(name, s, "utf8");
    state.chunkNo++;
    written++;
  }
  return written;
}

async function main() {
  const state = loadProgress();
  if (state.done) {
    console.log("Crawl already marked done in progress.json.");
    writeStatus({ phase: "done", ...state });
    return;
  }

  const cdpUrl = process.env.CDP_URL || "http://127.0.0.1:9333";
  console.log(`Connecting to Chrome over CDP at ${cdpUrl}...`);
  writeStatus({ phase: "connecting", url: THREAD_URL, cdpUrl });

  const browser = await chromium.connectOverCDP(cdpUrl);
  const context = browser.contexts()[0];
  if (!context) throw new Error("No browser context found over CDP");

  await context.addInitScript(injectSrc);

  let page = context.pages().find((p) => p.url().includes("messenger.com")) || context.pages()[0];
  if (!page) {
    page = await context.newPage();
    await page.goto(THREAD_URL, { waitUntil: "domcontentloaded", timeout: 60000 });
  }

  console.log("Waiting for Messenger login and CSE SEC A: BOYS thread to load...");
  writeStatus({ phase: "waiting_for_login", url: THREAD_URL });

  // Wait until we're on the target thread (non-login) and LightSpeed DB has participants/range ready.
  let meta = null;
  let rangeInfo = null;
  let lastLog = 0;
  while (true) {
    const url = page.url();
    const onThread = url.includes(THREAD) && !url.includes("/login");
    if (onThread) {
      // Ensure inject.js is installed in the current document's main world
      const installed = await page.evaluate(() => !!(window.__X && window.__X.version === 3)).catch(() => false);
      if (!installed) {
        await page.evaluate(injectSrc).catch(() => {});
        await page.waitForTimeout(2000);
      }
      const probe = await page
        .evaluate(async () => {
          try {
            if (!window.__X) return { ok: false, why: "no-__X" };
            const rg = await window.__X.range();
            const mt = await window.__X.threadMeta();
            const db = await window.__X.dbRangeSummary();
            return { ok: true, rg, mt, db, st: window.__X.status() };
          } catch (e) {
            return { ok: false, why: String(e && e.message || e) };
          }
        })
        .catch((e) => ({ ok: false, why: String(e) }));

      if (probe.ok && probe.mt && (probe.mt.participants.length > 0 || probe.rg || (probe.db && probe.db.count > 0))) {
        meta = probe.mt;
        rangeInfo = probe.rg;
        console.log(
          `READY! URL=${url} participants=${meta.participants.length} contacts=${meta.contacts.length} dbMsgs=${probe.db?.count} range=${JSON.stringify(rangeInfo)}`
        );
        break;
      }
      if (Date.now() - lastLog > 10000) {
        console.log(`Waiting for LightSpeed DB on ${url}: ${probe.why || "empty meta/range"}`);
        lastLog = Date.now();
      }
    } else if (Date.now() - lastLog > 15000) {
      console.log(`Waiting for login... current URL: ${url}`);
      lastLog = Date.now();
    }
    await page.waitForTimeout(2000);
  }

  // Wait briefly for initial socket traffic to settle and ensure thread_meta & sp_field_maps are saved.
  await page.waitForTimeout(3000);

  // Re-fetch threadMeta after waiting 3s so contacts are fully populated.
  const freshMeta = await page.evaluate(() => window.__X.threadMeta()).catch(() => null);
  if (freshMeta && freshMeta.participants.length >= (meta?.participants.length || 0)) {
    meta = freshMeta;
  }
  fs.writeFileSync(path.join(DATA_DIR, "thread_meta.json"), JSON.stringify(meta, null, 2), "utf8");
  console.log(`Saved data/thread_meta.json (${meta.participants.length} participants, ${meta.contacts.length} contacts)`);

  const spMaps = await page.evaluate((names) => window.__X.spFieldMaps(names), KNOWN_PROCS);
  fs.writeFileSync(path.join(DATA_DIR, "sp_field_maps.json"), JSON.stringify(spMaps, null, 2), "utf8");
  console.log(`Saved data/sp_field_maps.json (${Object.keys(spMaps).filter((k) => spMaps[k]).length}/${KNOWN_PROCS.length} procs mapped)`);

  writeStatus({
    phase: "crawling",
    participants: meta.participants.length,
    contacts: meta.contacts.length,
    pages: state.pages,
    oldestISO: state.resume ? new Date(state.resume.ts).toISOString() : null,
  });

  // If starting fresh (pages === 0), first fetch from now+60s so we definitely capture the latest page over WS.
  if (state.pages === 0 && !state.resume) {
    console.log("Issuing initial fetch from latest messages...");
    await page
      .evaluate((ts) => window.__X.stepFrom(ts, ""), Date.now() + 60000)
      .catch((e) => console.warn("Initial stepFrom warning:", e));
    await page.waitForTimeout(4000);
    const st0 = await page.evaluate(() => window.__X.status());
    console.log(`After initial fetch: frames=${st0.frames} msgs=${st0.msgs} oldest=${st0.oldestISO}`);
    if (st0.oldest) state.resume = st0.oldest;
    await flushQueue(page, state);
  }

  let done = false;
  let stalled = false;
  let stall = 0;
  let note = null;
  let sinceFlush = 0;

  while (!done && !stalled) {
    // Re-check hook in case Messenger soft-reloaded
    const installed = await page.evaluate(() => !!(window.__X && window.__X.version === 3)).catch(() => false);
    if (!installed) {
      await page.evaluate(injectSrc);
      await page.waitForTimeout(3000);
    }

    const st = await page.evaluate(() => window.__X.status());
    const ref =
      st.oldest && (!state.resume || st.oldest.ts <= state.resume.ts)
        ? st.oldest
        : state.resume || { ts: Date.now(), mid: "" };

    if (ref.ts < CUTOFF_MS) {
      done = true;
      note = `reached cutoff (${new Date(ref.ts).toISOString()})`;
      break;
    }

    const r = await page.evaluate(
      ({ ts, mid }) =>
        window.__X
          .stepFrom(ts, mid)
          .then((res) => JSON.stringify(res))
          .catch((e) => "ERR " + String((e && e.message) || e)),
      { ts: ref.ts, mid: ref.mid || "" }
    );

    if (String(r).startsWith("ERR")) {
      note = r;
      stall++;
    }

    // Wait up to 12s for oldest message to move past ref.ts
    let progressed = false;
    for (let w = 0; w < 24; w++) {
      await page.waitForTimeout(500);
      const s2 = await page.evaluate(() => window.__X.status());
      if (s2.oldest && s2.oldest.ts < ref.ts) {
        progressed = true;
        state.resume = s2.oldest;
        break;
      }
    }

    if (!progressed) {
      const rg = await page.evaluate(() => window.__X.range()).catch(() => null);
      if (rg && Number(rg.min) < ref.ts && ref.ts - Number(rg.min) < 30 * 86400000) {
        state.resume = { ts: Number(rg.min), mid: rg.minMid || "" };
        progressed = true;
        state.rangeSkips = (state.rangeSkips || 0) + 1;
      }
    }

    if (progressed) {
      stall = 0;
      state.pages++;
      sinceFlush++;
    } else {
      stall++;
      if (stall >= 3) {
        const rng = await page.evaluate(() => window.__X.range()).catch(() => null);
        note = `stall x${stall} range=${JSON.stringify(rng)}`;
        console.log(note);
        if (rng && rng.hasMoreBefore === false) {
          done = true;
          note = `no more history (${JSON.stringify(rng)})`;
          break;
        }
      }
      if (stall >= 6) {
        stalled = true;
        break;
      }
      await page.waitForTimeout(10000 * stall);
    }

    if (sinceFlush >= FLUSH_EVERY || state.pages === 1) {
      const written = await flushQueue(page, state);
      sinceFlush = 0;
      const sNow = await page.evaluate(() => window.__X.status());
      const progress = {
        chunkNo: state.chunkNo,
        resume: state.resume,
        pages: state.pages,
        done,
        stalled,
        note,
        at: new Date().toISOString(),
        oldestISO: state.resume ? new Date(state.resume.ts).toISOString() : null,
        sessionMsgs: sNow.msgs,
        parseFail: sNow.parseFail,
        rangeSkips: state.rangeSkips || 0,
      };
      fs.writeFileSync(PROGRESS_FILE, JSON.stringify(progress, null, 2), "utf8");
      writeStatus({ phase: "crawling", ...progress });
      console.log(
        `Page ${state.pages} | oldest=${progress.oldestISO} | sessionMsgs=${sNow.msgs} | chunksWritten=${written} (next=${state.chunkNo})`
      );
    }

    await page.waitForTimeout(PACE_MS);
  }

  // Final flush + refresh thread_meta (in case more contacts loaded while scrolling!)
  await flushQueue(page, state);
  const finalMeta = await page.evaluate(() => window.__X.threadMeta()).catch(() => null);
  if (finalMeta && finalMeta.contacts.length >= (meta?.contacts.length || 0)) {
    fs.writeFileSync(path.join(DATA_DIR, "thread_meta.json"), JSON.stringify(finalMeta, null, 2), "utf8");
    console.log(`Updated data/thread_meta.json (${finalMeta.participants.length} participants, ${finalMeta.contacts.length} contacts)`);
  }

  const sEnd = await page.evaluate(() => window.__X.status());
  const progress = {
    chunkNo: state.chunkNo,
    resume: state.resume,
    pages: state.pages,
    done,
    stalled,
    note,
    at: new Date().toISOString(),
    oldestISO: state.resume ? new Date(state.resume.ts).toISOString() : null,
    sessionMsgs: sEnd.msgs,
    parseFail: sEnd.parseFail,
    rangeSkips: state.rangeSkips || 0,
  };
  fs.writeFileSync(PROGRESS_FILE, JSON.stringify(progress, null, 2), "utf8");
  writeStatus({ phase: done ? "done" : "stalled", ...progress });
  console.log("FINISHED:", JSON.stringify(progress, null, 2));

  await browser.close();
}

main().catch((err) => {
  console.error("FATAL:", err);
  writeStatus({ phase: "error", error: String(err && err.stack || err) });
  process.exit(1);
});
