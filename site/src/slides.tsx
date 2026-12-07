import { memo, useEffect, useLayoutEffect, useMemo, useRef, useState, type CSSProperties, type ReactNode } from "react";
import type { Award, Msg, Person, Site } from "./data";
import { MONTHS, MONTHS_LONG, fmt, monthSeries, parseRoll } from "./data";
import { Arrow, Avatar, Bubble, FitText, Swap, CountUp, Lightbox, MediaView, R, SharedMedia, SysLine, Tile, useReveal } from "./ui";
import { AnimatePresence, motion } from "motion/react";
import * as Tooltip from "@radix-ui/react-tooltip";
import { CardStudio } from "./Card";

export type Ctx = {
  next: () => void;
  hold: (paused: boolean) => void;
  /** Take the next tap / → key for the slide itself; return true when it was used. */
  intercept: (fn: (() => boolean) | null) => void;
  setRoll: (roll: string) => void;
  clearRoll: () => void;
  restart: () => void;
};
export type Slide = { id: string; bg: string; duration: number; render: (c: Ctx) => ReactNode };

const C = {
  ink: "#0B0B0B", paper: "#F6F4EE", green: "#39D353", lime: "#D4FF3F",
  pink: "#FF4FB0", cobalt: "#2E3BFF", tangerine: "#FF6A1F", lilac: "#C9B3FF",
};
const NORMAL = 12000;
const INTRO_BG = "#060607"; // the logo's black

/* ---------------------------------------------------------------- group ---- */

/** Opening slide on the Boys Edition crimson-and-ember grainy spheres. */
function Intro({ s }: { s: Site }) {
  return (
    <>
      <div className="ibg" aria-hidden><img src="intro-bg.webp" alt="" /></div>
      <div className="iword display">CSE 23</div>
      <div style={{ marginTop: 44 }}>
        <div className="display h ifade" style={{ fontSize: "16cqw", animationDelay: "380ms" }}>Hey,<br /><span className="igrad">THE BOYS.</span></div>
        <div className="body ifade" style={{ fontSize: "6.4cqw", marginTop: 16, animationDelay: "620ms" }}>
          You sent {fmt(s.group.totals.messages)} unfiltered messages this year. Let's rewind the chaos.
        </div>
      </div>
      <div className="grow" />
      <div className="label ifade" style={{ animationDelay: "860ms", opacity: 0.75 }}>{s.group_name}<br />The Boys Edition · 2026</div>
    </>
  );
}

function Messages({ s }: { s: Site }) {
  const on = useReveal();
  const t = s.group.totals;
  return (
    <>
      <div className="marquee display" aria-hidden>
        <div>@Meta AI @Meta AI @Meta AI @Meta AI</div>
        <div>gay detected gay detected gay detected</div>
        <div>choto don choto don choto don choto don</div>
      </div>
      <div className="grow" />
      <div className={on ? "on" : ""}>
        <R className="label">Total messages</R>
        <R i={1} className="display big" style={{ marginTop: 8 }}><CountUp to={t.messages} start={on} /></R>
      </div>
      <div className="body h2" style={{ marginTop: 10 }}>
        {on ? `Roasting, larping, unsending. That's ${Math.round(t.messages / s.group.days_active)} a day across ${s.group.days_active} active days.` : "Roasting, larping, unsending."}
      </div>
      <div className={`foot ${on ? "on" : ""}`} style={{ marginTop: 22, justifyContent: "flex-end" }}>
        <R i={3} className="label" style={{ textAlign: "right" }}>{fmt(t.reactions)} reactions<br />{t.people_active} boys talking</R>
      </div>
      <Tile color={C.tangerine} style={{ left: -40, bottom: -64, width: 120, height: 120 }} />
    </>
  );
}

function Month({ s }: { s: Site }) {
  const on = useReveal();
  const ms = monthSeries(s.group.months);
  const max = Math.max(...ms.map((m) => m.value));
  const top = ms.findIndex((m) => m.value === max);
  return (
    <>
      <Swap on={on} className="body h" style={{ marginTop: 10 }} a={"Every boys GC has a meltdown month…"} b={<>The loudest month was</>} />
      <div className={on ? "on" : ""}>
        <R i={1} style={{ marginTop: 6 }}><FitText className="display" size="18cqw" lines={1}>{MONTHS_LONG[top]}.</FitText></R>
        <R i={2} className="body h2" style={{ marginTop: 10 }}><CountUp to={max} start={on} /> messages. Feminist Moon, Meta AI meltdowns and zero filter.</R>
      </div>
      <div className="grow" />
      <div className="months">
        {ms.map((m, i) => (
          <div className="col" key={m.label}>
            <div className={`b${i === top ? " top" : ""}`} style={{ height: on ? `${Math.max(8, (m.value / max) * 100)}%` : 22, transitionDelay: `${i * 40}ms` }} />
            <span className="label" style={{ fontSize: 11 }}>{m.label[0]}</span>
          </div>
        ))}
      </div>
    </>
  );
}

function Exploded({ s }: { s: Site }) {
  const on = useReveal();
  const d = s.group.busiest_days[0];
  const date = new Date(d.day + "T00:00:00");
  return (
    <>
      <Swap on={on} className="body h" style={{ marginTop: 10 }} a={`${MONTHS_LONG[date.getMonth()]} was calm. Then ${date.getDate()} ${MONTHS_LONG[date.getMonth()].slice(0, 3)} happened…`} b={`${date.getDate()} ${MONTHS_LONG[date.getMonth()]}. Moon dropped "1 V 8", ${d.people} boys ready to pull up.`} />
      <div className={on ? "on" : ""}>
        <R i={1} className="display big" style={{ marginTop: 12 }}><CountUp to={d.messages} start={on} /></R>
        <R i={2} className="body h2">messages in a single day. Led by {d.leaders.join(", ")}.</R>
        <div style={{ marginTop: 22 }}>
          {d.top[0] && <R i={4}><Bubble m={d.top[0]} clamp={130} showMedia={false} /></R>}
        </div>
      </div>
      <div className="grow" />
      <Tile color={C.pink} style={{ right: -20, bottom: -24 }} />
    </>
  );
}

function Owners({ s }: { s: Site }) {
  const on = useReveal();
  return (
    <>
      <Swap on={on} className="body h" style={{ marginTop: 10 }} a={"Some emojis have owners…"} b={"These emojis belong to someone."} />
      <div className={on ? "on" : ""} style={{ marginTop: 18, display: "grid", gap: 10 }}>
        {s.group.emoji_owners.slice(0, 6).map((o, i) => (
          <R i={i + 1} key={o.emoji} style={{ display: "flex", alignItems: "center", gap: 14, borderBottom: "2px solid rgba(11,11,11,.18)", paddingBottom: 8 }}>
            <span style={{ fontSize: "10cqw", lineHeight: 1 }}>{o.emoji}</span>
            <span className="display" style={{ fontSize: "7.4cqw", flex: 1 }}>{o.name}</span>
            <span className="body" style={{ fontSize: "5.4cqw", textAlign: "right" }}>{Math.round(o.share * 100)}%<br /><span className="label" style={{ fontSize: 10.5 }}>of all {o.total}</span></span>
          </R>
        ))}
      </div>
    </>
  );
}

/** Double-tap a tile to open it; a single tap only shows a hint. Built on click (which the browser
 *  doesn't send after a scroll), and the viewer opens after the second tap's click has fired, so
 *  that click can't land on the viewer and close it again. */
function useDoubleTap(onDouble: () => void, onSingle: () => void, gap = 320) {
  const last = useRef({ t: -1e9, x: 0, y: 0 }), single = useRef(0);
  useEffect(() => () => clearTimeout(single.current), []);
  return {
    onClick: (e: React.MouseEvent) => {
      e.preventDefault(); // Radix closes a tooltip when its trigger is clicked; the tap is what opens this one.
      const l = last.current;
      if (e.timeStamp - l.t < gap && Math.hypot(e.clientX - l.x, e.clientY - l.y) < 30) {
        clearTimeout(single.current);
        last.current = { t: -1e9, x: 0, y: 0 };
        onDouble();
      } else {
        last.current = { t: e.timeStamp, x: e.clientX, y: e.clientY };
        // Wait out the second tap, so a double-tap doesn't flash the hint first.
        clearTimeout(single.current);
        single.current = window.setTimeout(onSingle, gap);
      }
    },
    onContextMenu: (e: React.MouseEvent) => e.preventDefault(),
  };
}

// Each tile gets a bold border from the palette, in post order, so neighbours never match.
const TILE_RING = [C.lime, C.pink, C.cobalt, C.tangerine, C.lilac, C.green];

function MediaTile({ m, i, ring, open, onOpen }: { m: Msg; i: number; ring: string; open: boolean; onOpen: () => void }) {
  // A single tap only explains the gesture: "Double-tap to view" for a moment, then it goes away.
  const [tip, setTip] = useState(false);
  const tipT = useRef(0);
  useEffect(() => () => clearTimeout(tipT.current), []);
  const showTip = () => { setTip(true); clearTimeout(tipT.current); tipT.current = window.setTimeout(() => setTip(false), 1600); };
  const press = useDoubleTap(() => { setTip(false); onOpen(); }, showTip);
  const x = m.media[0];
  // While open, the picture lives in the lightbox; a same-shaped spacer keeps the grid still.
  return (
    <R i={i}>
      <Tooltip.Root open={tip && !open} onOpenChange={(v) => { if (!v) setTip(false); }}>
        <Tooltip.Trigger asChild>
          <div className="mcell" style={{ "--ring": ring } as CSSProperties} role="button" tabIndex={0} aria-label={`Post by ${m.who}. Double-tap, or press Enter, to open`}
            onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); onOpen(); } }} {...press}>
            {open ? <div style={{ aspectRatio: x.w && x.h ? `${x.w} / ${x.h}` : "1" }} /> : <SharedMedia m={x} id={`media-${m.id}`} radius={13} />}
            {x.type === "video" && !open && <span className="play" aria-hidden>▶</span>}
          </div>
        </Tooltip.Trigger>
        <Tooltip.Portal>
          <Tooltip.Content className="tip" side="top" sideOffset={6} collisionPadding={12}>
            Double-tap to view
            <Tooltip.Arrow className="tiparrow" width={10} height={5} />
          </Tooltip.Content>
        </Tooltip.Portal>
      </Tooltip.Root>
    </R>
  );
}

/** Row-first masonry: each post goes to whichever of the two columns is shorter so far. */
function masonry(list: Msg[]) {
  const cols: { m: Msg; i: number }[][] = [[], []];
  const h = [0, 0];
  list.forEach((m, i) => {
    const x = m.media[0];
    const k = h[0] <= h[1] ? 0 : 1;
    cols[k].push({ m, i });
    h[k] += (x.w && x.h ? x.h / x.w : 1) + 0.06; // the gap, in column widths
  });
  return cols;
}

function TopMedia({ s, c }: { s: Site; c: Ctx }) {
  const [open, setOpen] = useState<Msg | null>(null);
  const [reading, setReading] = useState(false);
  const top = s.group.top_media.slice(0, 6);
  const vital = s.group.vital_media;
  // The admin's own photos go in at random spots, new ones each time the slide opens (never first).
  const posts = useMemo(() => {
    const out = [...top, ...vital];
    for (const x of s.group.extra_media ?? []) out.splice(1 + Math.floor(Math.random() * out.length), 0, x);
    return out;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [s]);
  useEffect(() => c.hold(!!open || reading), [open, reading, c]);
  return (
    <>
      <div className="body h2">The posts that got the most reactions.</div>
      <Tooltip.Provider delayDuration={0}>
      <motion.div layoutScroll className="mscroll on" data-no-nav onPointerDown={() => setReading(true)} onWheel={() => setReading(true)}>
        <div className="mcols">
          {masonry(posts).map((col, k) => (
            <div key={k} className="mcol">
              {col.map(({ m, i }) => <MediaTile key={m.id} m={m} i={Math.min(i, 7)} ring={TILE_RING[i % TILE_RING.length]} open={open?.id === m.id} onOpen={() => setOpen(m)} />)}
            </div>
          ))}
        </div>
      </motion.div>
      </Tooltip.Provider>
      <AnimatePresence>{open && <Lightbox key={open.id} m={open} id={`media-${open.id}`} onClose={() => setOpen(null)} />}</AnimatePresence>
    </>
  );
}

const minutesBetween = (a: string, b: string) => {
  const m = (t: string) => { const [h, mm] = t.slice(-5).split(":").map(Number); return h * 60 + mm; };
  return Math.max(1, m(b) - m(a));
};

/** Feminist Moon Meltdown (10 Sep 2026): Moon goes feminist, gets nicknamed live, switches to halal mode. */
const waveGap: Gap = (m) => (m.sys ? 750 : 920);
export const waveMs = (s: Site) => streamMs(s.group.wave, waveGap);

function Wave({ s, c }: { s: Site; c: Ctx }) {
  const w = s.group.wave;
  return (
    <>
      <div className="display" style={{ fontSize: "10.5cqw", marginTop: 12 }}>The Feminist Moon Arc.</div>
      <ChatStream list={w} c={c} gap={waveGap}
        item={(m, i) => m.sys
          ? <SysLine>{m.text}</SysLine>
          : <Bubble m={m} compact time={i === 0 || minutesBetween(w[i - 1].t, m.t) >= 2} />} />
    </>
  );
}

/* ------------------------------------------------------------- meta ai ---- */

function MetaAiCount({ s }: { s: Site }) {
  const on = useReveal();
  const r = s.group.meta_ai;
  const is67 = r.count === 67;
  const [rock, setRock] = useState(false);
  useEffect(() => {
    if (!on || !is67) return;
    const t = window.setTimeout(() => setRock(true), 1250);
    return () => window.clearTimeout(t);
  }, [on, is67]);
  return (
    <div className={`ss-stage${rock ? " rock" : ""}`}>
      <Swap on={on} className="body h" a={"Meta AI joined the boys GC to help."} b={"The boys immediately tried to break it."} />
      <div className={on ? "on" : ""}>
        <R i={1} className="display" style={{ fontSize: "11.5cqw", marginTop: 14 }}>@Meta AI dragged in</R>
        <R i={2} className="display" style={{ fontSize: "40cqw", color: C.lime, lineHeight: 0.84 }}>
          {rock ? (
            <span className="ss-num" aria-label="67">
              <span className="ss-d ss-6">6</span>
              <span className="ss-d ss-7">7</span>
            </span>
          ) : (
            <CountUp to={r.count} start={on} ms={1250} />
          )}
        </R>
        <R i={3} className="display" style={{ fontSize: "13cqw" }}>times.</R>
        <R i={4} className="body h2" style={{ marginTop: 12 }}>Started with a crown. Ended with an NDA and a confession.</R>
      </div>
      <div className="grow" />
    </div>
  );
}

function MetaAiHero({ s }: { s: Site }) {
  const on = useReveal();
  const r = s.group.meta_ai;
  const hero = s.people[r.hero];
  return (
    <>
      <Swap on={on} className="body h" style={{ marginTop: 10 }} a={"Meta AI swore it would never call anyone gay. Then…"} b={"One guy impersonated Utsho twice and trapped the bot with formal logic."} />
      <div className={on ? "on" : ""} style={{ marginTop: 22 }}>
        <R i={1} style={{ display: "flex", alignItems: "center", gap: 14 }}>
          <Avatar pid={r.hero} name={hero?.name ?? "NEON"} size={76} />
          <div>
            <div className="display" style={{ fontSize: "15cqw" }}>{hero?.name ?? "NEON"}</div>
            <div className="label" style={{ marginTop: 6, lineHeight: 1.5 }}>{r.summons_neon} @Meta AI summons<br />1 bot completely broken</div>
          </div>
        </R>
        <div style={{ marginTop: 20, display: "grid", gap: 6 }}>
          {r.hero_msgs.map((m, i) => <R i={3 + i} key={m.id}><Bubble m={m} clamp={130} showMedia={false} compact /></R>)}
        </div>
      </div>
      <div className="grow" />
      <Tile color={C.cobalt} style={{ right: -22, bottom: -20, width: 110, height: 110 }} drift />
    </>
  );
}

/**
 * A chat that plays itself: messages arrive one by one, the list stays pinned to the bottom, and
 * once it's all in, it becomes scrollable and holds the slide while someone reads.
 */
const STREAM_START = 700;
const MEDIA_WAIT = 4000;
const reducedMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;
type Gap = (m: Msg) => number;
const streamMs = (list: Msg[], gap: Gap) => list.reduce((a, m) => a + gap(m), STREAM_START) + 4000;

function ChatStream({ list, c, gap, item }: { list: Msg[]; c: Ctx; gap: Gap; item: (m: Msg, i: number) => ReactNode }) {
  const [shown, setShown] = useState(() => (reducedMotion() ? list.length : 0));
  const box = useRef<HTMLDivElement>(null);
  // Media is fetched up front, and a message with media waits (up to MEDIA_WAIT) until its file is
  // in, so pictures and videos slide in whole instead of as an empty box that fills in later.
  // Videos are read into blob URLs: the browser's media cache can't be trusted to reuse a preload.
  const [ready, setReady] = useState<Record<string, string>>({});
  useEffect(() => {
    let live = true;
    const urls: string[] = [];
    const mark = (src: string, url = src) => { if (live) setReady((r) => ({ ...r, [src]: url })); };
    list.flatMap((m) => m.media).forEach((x) => {
      if (x.type === "video") {
        fetch(x.src).then((r) => r.blob()).then((b) => { const u = URL.createObjectURL(b); urls.push(u); mark(x.src, u); }).catch(() => mark(x.src));
      } else {
        const img = new Image();
        img.onload = img.onerror = () => mark(x.src);
        img.src = x.src;
      }
    });
    return () => { live = false; urls.forEach((u) => URL.revokeObjectURL(u)); };
  }, [list]);
  const shownList = useMemo(() => list.map((m) => (m.media.some((x) => ready[x.src] && ready[x.src] !== x.src)
    ? { ...m, media: m.media.map((x) => ({ ...x, src: ready[x.src] ?? x.src })) } : m)), [list, ready]);
  // Once everything is in (and the last entrance has played), the list scrolls. Start at the bottom
  // so nothing moves, and hold the slide as soon as someone touches or scrolls it.
  const all = shown >= list.length;
  const [done, setDone] = useState(all);
  useEffect(() => {
    if (!all || done) return;
    const t = setTimeout(() => setDone(true), 450);
    return () => clearTimeout(t);
  }, [all, done]);
  const [reading, setReading] = useState(false);
  useLayoutEffect(() => {
    const el = box.current;
    if (!done || !el) return;
    // Pin to the bottom now and again once the last message's entrance (and any media) settles.
    const pin = () => { el.scrollTop = el.scrollHeight; };
    pin();
    const t = setTimeout(pin, 480);
    return () => clearTimeout(t);
  }, [done]);
  useEffect(() => c.hold(reading), [reading, c]);
  const engage = () => { if (done && !reading) setReading(true); };
  const nextReady = shown < list.length && list[shown].media.every((x) => ready[x.src]);
  const [waited, setWaited] = useState(false);
  useEffect(() => {
    if (shown >= list.length) return;
    if (!nextReady && !waited) {
      const t = setTimeout(() => setWaited(true), MEDIA_WAIT);
      return () => clearTimeout(t);
    }
    const t = setTimeout(() => { setWaited(false); setShown((k) => k + 1); }, shown === 0 ? STREAM_START : gap(list[shown - 1]));
    return () => clearTimeout(t);
  }, [shown, list, gap, nextReady, waited]);
  // The list is pinned to the bottom by layout (see .rstream), so the newest message is always
  // in view without scrolling. Here we only slide the list up by the new message's height.
  useLayoutEffect(() => {
    const chain = box.current?.firstElementChild as HTMLElement | null;
    const last = chain?.lastElementChild as HTMLElement | null;
    if (!chain || !last || reducedMotion()) return;
    chain.animate([{ transform: `translateY(${last.offsetHeight + 8}px)` }, { transform: "none" }],
      { duration: 420, easing: "cubic-bezier(.2,.8,.2,1)" });
  }, [shown]);
  useEffect(() => {
    box.current?.querySelectorAll("video").forEach((v) => { v.loop = true; v.play().catch(() => {}); });
  }, [shown]);
  return (
    <div className={`rstream${done ? " done" : ""}`} ref={box} aria-live="polite" data-no-nav={done || undefined}
      onPointerDown={engage} onWheel={engage} onTouchStart={engage}
      onLoadCapture={() => { const el = box.current; if (done && !reading && el) el.scrollTop = el.scrollHeight; }}>
      <div className="chain">
        {shownList.slice(0, shown).map((m, i) => <div key={m.id} className="sin">{item(m, i)}</div>)}
      </div>
    </div>
  );
}

/** Meta AI vs Choto Don: the unhinged interrogation, uncut. */
const metaGap: Gap = (m) => (m.pid === "meta-ai" ? 1150 : 850);
export const metaStreamMs = (s: Site) => streamMs(s.group.meta_ai.stream, metaGap);

function MetaAiStream({ s, c }: { s: Site; c: Ctx }) {
  const list = s.group.meta_ai.stream;
  return (
    <>
      <div className="display" style={{ fontSize: "9.5cqw", marginTop: 12 }}>The interrogation, uncut.</div>
      <ChatStream list={list} c={c} gap={metaGap}
        item={(m, i) => <Bubble m={m} compact time={i === 0 || m.t.slice(0, 6) !== list[i - 1].t.slice(0, 6)} />} />
    </>
  );
}

/**
 * Larp hall of fame: Swiper's cards effect, upright, for the stack and the swiping. On top of it
 * the cards are dealt in one at a time from below (bottom of the pile first), ending with card 1
 * on top. The deal animates an inner wrapper, so it never fights the transforms Swiper sets.
 */
const LARP_CARD = [C.paper, C.lime, C.pink, C.lilac, C.tangerine, "#7AD6AE"];
const DEAL_GAP = 150;
// Only the top few cards of the pile show, so only those are dealt (deepest first, card 1 last);
// the rest are already under the pile.
const DEAL_DEPTH = 4;
const dealDelay = (i: number) => Math.max(0, DEAL_DEPTH - 1 - i) * DEAL_GAP;

const LarpCard = memo(function LarpCard({ m, n, total, color }: { m: Msg; n: number; total: number; color: string }) {
  const corner = <><b className="display">{n}</b><span>/{total}</span></>;
  const compact = !!m.pair?.length || m.text.length > 220;
  return (
    <div className="lcard" style={{ background: color }}>
      <div className="lcorner label">{corner}</div>
      <Bubble m={m} clamp={320} showMedia={false} compact={compact} />
      {m.pair?.map((p) => <Bubble key={p.id} m={p} clamp={180} showMedia={false} compact time={false} />)}
      <div className="lcorner label flip">{corner}</div>
    </div>
  );
});

function Larp({ s, c }: { s: Site; c: Ctx }) {
  const all = s.group.larp;
  const n = all.length;
  const deckRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const slideRefs = useRef<(HTMLDivElement | null)[]>([]);
  const held = useRef(false);
  const cRef = useRef(c);
  cRef.current = c;

  const holdOnce = () => {
    if (!held.current) {
      held.current = true;
      cRef.current.hold(true);
    }
  };

  useEffect(() => () => cRef.current.hold(false), []);

  // People don't see that the deck flips. So the story's first "next" here (a tap on the right, a
  // left swipe, →) flips the deck to its next card instead of leaving the slide; after that, or once
  // they've moved the deck themselves, "next" moves the story on as usual.
  const nextCard = useRef<(() => void) | null>(null);
  const found = useRef(false);
  useEffect(() => {
    c.intercept(() => {
      if (found.current || !nextCard.current) return false;
      found.current = true;
      nextCard.current();
      return true;
    });
    return () => c.intercept(null);
  }, [c]);

  useEffect(() => {
    const t = window.setTimeout(() => deckRef.current?.classList.add("dealt"), DEAL_DEPTH * DEAL_GAP + 800);
    return () => window.clearTimeout(t);
  }, [n]);

  useEffect(() => {
    const stage = stageRef.current;
    if (!stage || n === 0) return;

    let pos = 0;
    let dragging = false;
    let pointerId = -1;
    let startX = 0;
    let startY = 0;
    let startPos = 0;
    let axis: "" | "y" = ""; // "" until the finger has moved enough to tell up/down from sideways
    let cardH = 360;
    let lastY = 0;
    let lastT = 0;
    let vel = 0; // cards per ms
    let rafId = 0;
    let animId = 0;
    let wheelCooldown = 0;

    const prevHidden = new Array<boolean | null>(n).fill(null);
    const prevZ = new Array<number>(n).fill(-999);

    const apply = () => {
      rafId = 0;
      const inMotion = dragging || animId !== 0;
      for (let i = 0; i < n; i++) {
        const el = slideRefs.current[i];
        if (!el) continue;
        let raw = ((pos - i) % n + n) % n;
        if (raw > 2) raw -= n;

        const hidden = raw > 1.001 || raw < -4.5;
        if (hidden !== prevHidden[i]) {
          prevHidden[i] = hidden;
          el.style.visibility = hidden ? "hidden" : "";
        }
        if (hidden) continue;

        const progress = Math.min(Math.max(raw, -4), 4);
        const absP = Math.abs(progress);
        const tZ = -100 * absP;
        let tX = 0;
        let scale = 1;
        let rotate = 0;
        let tYAdd = 9 - absP * 0.75;

        if (inMotion && raw > 0 && raw < 1) {
          const sub = Math.sqrt(1 - Math.abs((absP - 0.5) / 0.5));
          rotate = -28 * progress * sub;
          scale = 1 - 0.5 * sub * absP;
          tYAdd += 96 * sub;
          tX = -25 * sub * absP;
        }

        const tY = progress < 0 ? tYAdd * absP : -tYAdd * absP;
        const z = n - Math.abs(Math.round(raw));
        if (z !== prevZ[i]) {
          prevZ[i] = z;
          el.style.zIndex = String(z);
        }
        el.style.transform = `translate3d(${tX}%,${tY}%,${tZ}px) rotateZ(${rotate}deg) scale(${scale})`;
      }
    };

    const scheduleApply = () => {
      if (!rafId) rafId = requestAnimationFrame(apply);
    };

    const stopAnim = () => {
      if (animId) {
        cancelAnimationFrame(animId);
        animId = 0;
      }
    };

    const animateTo = (target: number, duration = 280) => {
      stopAnim();
      const from = pos;
      const delta = target - from;
      if (Math.abs(delta) < 0.0005) {
        pos = ((target % n) + n) % n;
        apply();
        return;
      }
      const t0 = performance.now();
      const step = (now: number) => {
        const u = Math.min(1, (now - t0) / duration);
        const ease = 1 - (1 - u) ** 3;
        pos = from + delta * ease;
        if (u < 1) {
          apply();
          animId = requestAnimationFrame(step);
        } else {
          animId = 0;
          pos = ((target % n) + n) % n;
          apply();
        }
      };
      animId = requestAnimationFrame(step);
    };

    nextCard.current = () => { holdOnce(); stopAnim(); animateTo(Math.round(pos) + 1, 320); };

    const onPointerDown = (e: PointerEvent) => {
      if (!e.isPrimary || (e.pointerType === "mouse" && e.button !== 0)) return;
      holdOnce();
      stopAnim();
      dragging = true;
      axis = "";
      pointerId = e.pointerId;
      startX = e.clientX;
      startY = e.clientY;
      startPos = pos;
      cardH = stage.clientHeight || 360;
      lastY = e.clientY;
      lastT = performance.now();
      vel = 0;
      stage.classList.add("grabbing");
      try { stage.setPointerCapture(pointerId); } catch {}
    };

    const onPointerMove = (e: PointerEvent) => {
      if (!dragging || e.pointerId !== pointerId) return;
      if (!axis) {
        // Same test the story uses: a mostly sideways move is a story swipe, so the deck lets go of it
        // (and settles back) without counting as found. Up/down makes it the deck's drag.
        const dx = e.clientX - startX, dy = e.clientY - startY;
        if (Math.abs(dx) > 10 && Math.abs(dx) > Math.abs(dy) * 1.2) {
          dragging = false;
          stage.classList.remove("grabbing");
          try { stage.releasePointerCapture(pointerId); } catch {}
          animateTo(Math.round(startPos), 200);
          return;
        }
        if (Math.abs(dy) > 10) { axis = "y"; found.current = true; }
      }
      const now = performance.now();
      const dt = now - lastT;
      if (dt > 0) {
        const instVel = -(e.clientY - lastY) / cardH / dt;
        vel = vel * 0.4 + instVel * 0.6;
        lastY = e.clientY;
        lastT = now;
      }
      pos = startPos - (e.clientY - startY) / cardH;
      scheduleApply();
    };

    const onPointerUp = (e: PointerEvent) => {
      if (!dragging || e.pointerId !== pointerId) return;
      dragging = false;
      stage.classList.remove("grabbing");
      try { stage.releasePointerCapture(pointerId); } catch {}
      if (rafId) {
        cancelAnimationFrame(rafId);
        rafId = 0;
      }
      let target = Math.round(pos);
      if (Math.abs(vel) > 0.00045) {
        target = vel > 0 ? Math.ceil(pos) : Math.floor(pos);
      }
      animateTo(target, 260);
    };

    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      found.current = true;
      holdOnce();
      const now = performance.now();
      if (now < wheelCooldown || Math.abs(e.deltaY) < 4) return;
      wheelCooldown = now + 260;
      const base = Math.round(pos);
      animateTo(base + (e.deltaY > 0 ? 1 : -1), 280);
    };

    apply();
    stage.addEventListener("pointerdown", onPointerDown);
    stage.addEventListener("pointermove", onPointerMove);
    stage.addEventListener("pointerup", onPointerUp);
    stage.addEventListener("pointercancel", onPointerUp);
    stage.addEventListener("wheel", onWheel, { passive: false });

    return () => {
      nextCard.current = null;
      stopAnim();
      if (rafId) cancelAnimationFrame(rafId);
      stage.removeEventListener("pointerdown", onPointerDown);
      stage.removeEventListener("pointermove", onPointerMove);
      stage.removeEventListener("pointerup", onPointerUp);
      stage.removeEventListener("pointercancel", onPointerUp);
      stage.removeEventListener("wheel", onWheel);
    };
  }, [n]);

  return (
    <>
      <FitText className="body t" size="8.4cqw" lines={2} style={{ marginTop: 10 }}>Some messages were a little too bold to skip…</FitText>
      <div ref={deckRef} className="ldeck" data-no-nav data-swipe-x>
        <div ref={stageRef} className="larpswiper">
          {all.map((m, i) => (
            <div key={m.id} ref={(el) => { slideRefs.current[i] = el; }} className="lslide">
              <div className={i < DEAL_DEPTH ? "ldeal" : "ldeal nod"} style={i < DEAL_DEPTH ? { animationDelay: `${dealDelay(i)}ms` } : undefined}>
                <LarpCard m={m} n={i + 1} total={n} color={LARP_CARD[i % LARP_CARD.length]} />
              </div>
            </div>
          ))}
        </div>
      </div>
      <div className="label larphint on">Swipe up or down</div>
    </>
  );
}

function Quiz({ s, n, c }: { s: Site; n: number; c: Ctx }) {
  const q = s.group.quiz[n];
  const [pick, setPick] = useState<string | null>(null);
  const timer = useRef<number>(0);
  // A tap that moved the story here fires its click a beat later on whatever sits under the finger, which
  // can be an option. Only count a click whose press began on that same option (keyboard clicks have detail 0).
  const pressed = useRef<string | null>(null);
  useEffect(() => {
    c.hold(!pick);
    if (pick) timer.current = window.setTimeout(c.next, 3800);
    return () => clearTimeout(timer.current);
  }, [pick, c]);
  return (
    <>
      <div className="body h t" style={{ marginTop: 10 }}>Who said this?</div>
      <div className="t" style={{ marginTop: 18 }}>
        <Bubble m={q.quote} masked={!pick} showMedia={false} compact={!!q.quote.reply || q.quote.text.length > 75} style={{ fontSize: q.quote.reply ? 16 : 18 }} />
      </div>
      <div style={{ display: "grid", gap: 10, marginTop: 22 }} data-no-nav>
        {q.options.map((o) => (
          <button key={o.pid} className={`opt${pick && o.pid === q.answer ? " right" : ""}${pick === o.pid && o.pid !== q.answer ? " wrong" : ""}`}
            disabled={!!pick} onPointerDown={() => (pressed.current = o.pid)}
            onClick={(e) => { if (e.detail === 0 || pressed.current === o.pid) setPick(o.pid); }}>
            {o.name}
          </button>
        ))}
      </div>
      <div className="grow" />
      <div className="body" style={{ fontSize: 17, minHeight: 24 }}>{pick ? (pick === q.answer ? "Correct. You know the boys." : `Nope. It was ${q.quote.who}.`) : ""}</div>
    </>
  );
}

function AwardsIntro({ s }: { s: Site }) {
  return (
    <>
      <div className="grow" />
      <div className="display t" style={{ fontSize: "17cqw", marginTop: 12, animationDelay: "120ms" }}>{s.awards.length} awards.</div>
      <div className="body h2 t" style={{ marginTop: 14, animationDelay: "240ms" }}>Nobody voted. The data decided.</div>
      <div className="grow" />
      <Tile color={C.lime} style={{ right: 30, top: 120, width: 110, height: 110 }} drift />
      <Tile color={C.pink} style={{ left: -30, bottom: 40, width: 90, height: 90 }} />
    </>
  );
}

const unitText = (a: Award, v: number) => {
  if (a.key === "silent_supporter") return `${v} reacts / msg`;
  if (a.key === "ghost") return `${v} messages`;
  return `${fmt(v)} ${a.unit}`;
};

/** One award per slide: title and rule up top, then a podium (2nd, 1st, 3rd) that fills in 3rd → 1st. */
function AwardSlide({ a, n, total, bg, c }: { a: Award; n: number; total: number; bg: string; c: Ctx }) {
  // The podium stays down until the first tap; the slide waits for it, then runs its timer.
  const [on, setOn] = useState(false);
  useEffect(() => { c.hold(!on); }, [on, c]);
  useEffect(() => {
    c.intercept(on ? null : () => { setOn(true); return true; });
    return () => c.intercept(null);
  }, [on, c]);
  const dark = bg === C.ink || bg === C.cobalt;
  const block = dark ? C.lime : C.ink;
  const blockFg = dark ? C.ink : C.paper;
  const cols = [
    { r: a.rows[1], place: 2, h: 58, i: 2 },
    { r: a.rows[0], place: 1, h: 82, i: 4 },
    { r: a.rows[2], place: 3, h: 40, i: 0 },
  ];
  return (
    <>
      <div className="display t" style={{ fontSize: a.title.length > 16 ? "10cqw" : "12cqw", marginTop: 12, overflowWrap: "anywhere" }}>{a.title}</div>
      <div className="body t" style={{ fontSize: 18, marginTop: 10, opacity: 0.85, animationDelay: "120ms" }}>{a.line}</div>
      <div className="grow" />
      <div className={`podium${on ? " on" : ""}`}>
        {!on && <div className="taphint label" aria-live="polite">Tap to see who won</div>}
        {cols.map(({ r, place, h, i }) => (
          <div key={place} className={`pcol p${place}`}>
            {r && (
              <R i={i} className="who">
                <FitText className="display nm" size={place === 1 ? "9.2cqw" : "6.6cqw"}>{r.name}</FitText>
                <div className="label val">{unitText(a, r.value)}</div>
              </R>
            )}
            <div className="blk" style={{ height: `${on && r ? h : 6}%`, background: place === 1 ? block : `color-mix(in srgb, currentColor ${dark ? 22 : 16}%, transparent)`, color: place === 1 ? blockFg : "inherit", transitionDelay: `${i * 90}ms` }}>
              <span className="display">{place}</span>
            </div>
          </div>
        ))}
      </div>
    </>
  );
}

/* ---------------------------------------------------------------- personal ---- */

function YourTurn({ c, s }: { c: Ctx; s: Site }) {
  const [v, setV] = useState("");
  const [err, setErr] = useState("");
  useEffect(() => c.hold(true), [c]);
  const go = (e: React.FormEvent) => {
    e.preventDefault();
    const r = parseRoll(v);
    if (!r) return setErr("Type your roll, like 2303034 or just 34.");
    if (!s.people[r]) return setErr(`No one in CSE SEC A: BOYS has roll ${r}.`);
    c.setRoll(r);
  };
  return (
    <>
      <div className="grow" />
      <div className="display" style={{ fontSize: "15cqw", marginTop: 12 }}>Your card is ready.</div>
      <div className="body h2" style={{ marginTop: 14 }}>Drop your roll number to see your rank, tagline and receipts.</div>
      <form onSubmit={go} className="rollbox" data-no-nav>
        {/* The button lives inside the box, so it stays next to the input when the phone keyboard
            covers the lower half of the screen. */}
        <div className="rollfield">
          <label>
            <span className="label">Roll number</span>
            <input inputMode="numeric" enterKeyHint="go" autoComplete="off" placeholder="2303034" value={v} onChange={(e) => { setV(e.target.value); setErr(""); }} aria-label="Your roll number" />
          </label>
          <button className="btn rgo" type="submit" aria-label="Show my card">Show <Arrow /></button>
        </div>
        <div className="err" role="alert">{err}</div>
      </form>
      <div className="grow" />
    </>
  );
}

function PIntro({ p, c }: { p: Person; c: Ctx }) {
  const on = useReveal(1200);
  return (
    <>
      <div className="avatar display t" style={{ background: C.ink, color: C.lime, fontSize: 48 }}>{p.roll.slice(-2)}</div>
      <div className="display t" style={{ fontSize: "15cqw", marginTop: 40, animationDelay: "120ms" }}>Hey,<FitText size="15cqw">{p.name}.</FitText></div>
      <div className={on ? "on" : ""}>
        <R className="body h2" style={{ marginTop: 16 }}>
          {p.messages ? `You sent ${fmt(p.messages)} messages on ${p.active_days} different days. That's #${p.rank} of ${p.of} in CSE SEC A: BOYS.` : "You didn't send a single message. Still witnessed every allegation."}
        </R>
      </div>
      <div className="grow" />
      <div className="pfoot">
        <div className="label">Roll {p.roll}</div>
        <button className="pill label notme" onClick={c.clearRoll}>Not {p.name.split(" ")[0]}? Change roll</button>
      </div>
      <Tile color={C.pink} style={{ right: -24, bottom: -20, width: 140, height: 170 }} drift />
    </>
  );
}

function PArchetype({ p }: { p: Person }) {
  const on = useReveal();
  return (
    <>
      <Swap on={on} className="body h" style={{ marginTop: 10 }} a={"Tumi kon type-er SEC A boy?"} b={"You are…"} />
      <div className={on ? "on" : ""} style={{ marginTop: 26 }}>
        <R i={1}>
          <div style={{ background: C.ink, color: C.lime, borderRadius: 24, padding: "26px 22px", rotate: "-4deg", boxShadow: `8px 8px 0 ${C.paper}` }}>
            <div className="display" style={{ fontSize: "10.5cqw" }}>{p.archetype.title}</div>
            {p.archetype.bangla && <div className="label" style={{ marginTop: 14, color: C.paper }}>{p.archetype.bangla}</div>}
          </div>
        </R>
        {p.archetype.line && <R i={3} className="body h2" style={{ marginTop: 34 }}>{p.archetype.line}</R>}
      </div>
      <div className="grow" />
    </>
  );
}

function PPeople({ p }: { p: Person }) {
  const on = useReveal(2400);
  const rows: [string, string, string][] = [];
  if (p.signature) rows.push(["Your signature", p.signature.emoji, `${Math.round(p.signature.share * 100)}% of your ${fmt(p.reactions_given)} reactions`]);
  if (p.fan) rows.push(["Your #1 fan", p.fan.name, `reacted to you ${p.fan.count} times`]);
  if (p.bestie) rows.push(["Your chat bestie", p.bestie.name, `you replied ${p.bestie.to} times, they replied ${p.bestie.from}`]);
  if (p.twin) rows.push(["Your chat twin", p.twin.name, `${p.twin.match}% same rhythm and emojis`]);
  return (
    <>
      <Swap on={on} className="body h" style={{ marginTop: 10 }} a={"You weren't alone in there…"} b={"Who was with you all year."} />
      <div className={on ? "on" : ""} style={{ marginTop: 20, display: "grid", gap: 14 }}>
        {rows.map(([k, v, sub], i) => (
          <R i={i + 1} key={k} style={{ borderBottom: "2px solid rgba(11,11,11,.2)", paddingBottom: 10 }}>
            <div className="label">{k}</div>
            <div className="display" style={{ fontSize: "9cqw", marginTop: 4 }}>{v}</div>
            <div className="body" style={{ fontSize: 15, marginTop: 4 }}>{sub}</div>
          </R>
        ))}
        {!rows.length && <R className="body h2">Quiet year. Next year, say hi.</R>}
      </div>
      <div className="grow" />
    </>
  );
}

function PCard({ s, p, c }: { s: Site; p: Person; c: Ctx }) {
  useEffect(() => c.hold(true), [c]);
  return (
    <CardStudio p={p} compact people={Object.values(s.people)} extra={(cur) => <SeeMore cur={cur} />} />
  );
}

/** The rail's See more: shortly after the slide opens it grows into a wide "See more →" pill so nobody
 *  misses it, then folds back into the round button after a moment. Once per session. */
function SeeMore({ cur }: { cur: Person }) {
  const [wide, setWide] = useState(false);
  useEffect(() => {
    // At most once per browser session.
    try { if (sessionStorage.getItem("secaboys.seemore")) return; } catch { /* storage blocked: show it */ }
    const a = setTimeout(() => {
      setWide(true);
      try { sessionStorage.setItem("secaboys.seemore", "1"); } catch { /* storage blocked */ }
    }, 500);
    const b = setTimeout(() => setWide(false), 3300);
    return () => { clearTimeout(a); clearTimeout(b); };
  }, []);
  return (
    <a className={`rbtn more${wide ? " wide" : ""}`} href={`#/me/${cur.roll}`} aria-label={`See more about ${cur.name}`}>
      <span className="rico"><span className="rpill" aria-hidden><span>See more</span></span><Arrow /></span>
      <span className="rlab">See more</span>
    </a>
  );
}

/* ---------------------------------------------------------------- build ---- */

const AWARD_ORDER = [
  "yapper", "reply_guy", "laugh_factory", "roaster", "larper", "meta_ai_summoner",
  "helper", "silent_supporter", "unsend_king", "ghost",
];
const AWARD_BG = [C.cobalt, C.lime, C.pink, C.green, C.tangerine, C.lilac, C.ink, C.paper];

export function buildSlides(s: Site, person: Person | null): Slide[] {
  const out: Slide[] = [
    { id: "intro", bg: INTRO_BG, duration: 5400, render: () => <Intro s={s} /> },
    { id: "messages", bg: C.pink, duration: NORMAL, render: () => <Messages s={s} /> },
    { id: "month", bg: C.tangerine, duration: NORMAL, render: () => <Month s={s} /> },
    { id: "exploded", bg: C.lilac, duration: 9000, render: () => <Exploded s={s} /> },
    { id: "owners", bg: C.lime, duration: NORMAL, render: () => <Owners s={s} /> },
    { id: "media", bg: C.ink, duration: 15000, render: (c) => <TopMedia s={s} c={c} /> },
    { id: "wave", bg: C.pink, duration: waveMs(s), render: (c) => <Wave s={s} c={c} /> },
    { id: "meta-ai", bg: C.ink, duration: 9500, render: () => <MetaAiCount s={s} /> },
    { id: "meta-ai-hero", bg: C.lime, duration: 10000, render: () => <MetaAiHero s={s} /> },
    { id: "meta-ai-stream", bg: C.lilac, duration: metaStreamMs(s), render: (c) => <MetaAiStream s={s} c={c} /> },
    { id: "larp", bg: C.green, duration: DEAL_DEPTH * DEAL_GAP + 10000, render: (c) => <Larp s={s} c={c} /> },
    ...s.group.quiz.map((_, n): Slide => ({ id: `quiz-${n}`, bg: [C.tangerine, C.cobalt, C.pink][n % 3], duration: Infinity, render: (c) => <Quiz s={s} n={n} c={c} /> })),
    { id: "awards", bg: C.ink, duration: 4000, render: () => <AwardsIntro s={s} /> },
    ...(() => {
      const list = AWARD_ORDER.map((k) => s.awards.find((x) => x.key === k)).filter((x): x is Award => !!x && x.rows.length > 0);
      return list.map((a, i): Slide => ({
        id: `award-${a.key}`, bg: AWARD_BG[i % AWARD_BG.length], duration: 8000,
        render: (c) => <AwardSlide a={a} n={i + 1} total={list.length} bg={AWARD_BG[i % AWARD_BG.length]} c={c} />,
      }));
    })(),
  ];
  if (!person) {
    out.push({ id: "your-turn", bg: C.lime, duration: Infinity, render: (c) => <YourTurn c={c} s={s} /> });
  } else {
    out.push(
      { id: "p-intro", bg: C.lime, duration: 6000, render: (c) => <PIntro p={person} c={c} /> },
      { id: "p-archetype", bg: C.pink, duration: 9000, render: () => <PArchetype p={person} /> },
      { id: "p-people", bg: C.green, duration: 10000, render: () => <PPeople p={person} /> },
      { id: "p-card", bg: C.ink, duration: Infinity, render: (c) => <PCard s={s} p={person} c={c} /> },
    );
  }
  return out;
}

export { MONTHS };
