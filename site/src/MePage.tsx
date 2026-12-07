import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { MotionConfig, motion, useInView, type Variants } from "motion/react";
import type { Person, Site } from "./data";
import { MONTHS, MONTHS_LONG, fmt, hourLabel, nav, speedLabel } from "./data";
import { AiNotice } from "./AiNotice";
import { CardStudio, rankLine } from "./Card";
import { Logo } from "./Landing";
import { Arrow, Avatar, Bubble, CountUp, FitText } from "./ui";
import "./me.css";

/*
 * "See more": the story, laid flat. Every chapter is one full-bleed poster band in the story's
 * colours (one idea, one huge number, ruled rows instead of boxes), and the sticky bar on top
 * mirrors the story's progress dashes: one dash per chapter, filling as you scroll.
 */

const EASE = [0.16, 1, 0.3, 1] as const;
const rise = {
  initial: { opacity: 0, y: 28 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, amount: 0.2 },
  transition: { duration: 0.7, ease: EASE },
};
/** Bars grow from their base, one after another, once the chart scrolls into view. */
const growY: Variants = { off: { scaleY: 0 }, on: (i: number) => ({ scaleY: 1, transition: { delay: 0.15 + i * 0.035, duration: 0.6, ease: EASE } }) };
const growX: Variants = { off: { scaleX: 0 }, on: (i: number) => ({ scaleX: 1, transition: { delay: 0.1 + i * 0.08, duration: 0.8, ease: EASE } }) };
const fadeN: Variants = { off: { opacity: 0 }, on: (i: number) => ({ opacity: 1, transition: { delay: 0.45 + i * 0.035, duration: 0.3 } }) };
const chart = { initial: "off", whileInView: "on", viewport: { once: true, amount: 0.4 } } as const;

/** A number that counts up the first time it is on screen (CountUp already respects reduced motion). */
function Num({ to }: { to: number }) {
  const ref = useRef<HTMLSpanElement>(null);
  const seen = useInView(ref, { once: true, amount: 0.6 });
  return <span ref={ref} className="me-num"><CountUp to={to} start={seen} ms={1100} /></span>;
}

const Row = ({ k, v, s, stack }: { k: string; v: ReactNode; s?: ReactNode; stack?: boolean }) => (
  <motion.div className={`me-row${stack ? " stack" : ""}`} {...rise}>
    <div className="label k">{k}</div>
    <div className="v">{v}</div>
    {s && <div className="s">{s}</div>}
  </motion.div>
);

/** A very long message is folded to a few lines with a fade, and a button opens the rest. */
function Long({ long, children }: { long: boolean; children: ReactNode }) {
  const [open, setOpen] = useState(false);
  if (!long) return <div className="me-long">{children}</div>;
  return (
    <div className={`me-long folded${open ? " open" : ""}`}>
      {children}
      {!open && <button className="label me-more" onClick={() => setOpen(true)}>Read all <Arrow dir="down" size={12} /></button>}
    </div>
  );
}

type Chapter = { id: string; name: string };

/** One poster band: chapter number + headline on the left (sticky on desktop), content on the right. */
function Band({ ch, n, total, tone, kicker, title, children, refCb }: {
  ch: Chapter; n: number; total: number; tone: string; kicker: string; title: ReactNode; children: ReactNode;
  refCb: (el: HTMLElement | null) => void;
}) {
  return (
    <section ref={refCb} className={`me-band t-${tone}`} aria-labelledby={`me-h-${ch.id}`}>
      <div className="me-in">
        <motion.header className="me-head" {...rise}>
          <div className="label">{String(n).padStart(2, "0")} / {String(total).padStart(2, "0")} · {kicker}</div>
          <h2 id={`me-h-${ch.id}`} className="display">{title}</h2>
        </motion.header>
        <div className="me-body">{children}</div>
      </div>
    </section>
  );
}

/** Fills each progress dash with how far you are through its chapter. Writes CSS vars, no re-renders. */
function useChapterProgress(sections: React.RefObject<(HTMLElement | null)[]>, dashes: React.RefObject<(HTMLElement | null)[]>, roll: string) {
  useEffect(() => {
    dashes.current.forEach((d) => d?.style.setProperty("--p", "0"));
    let raf = 0;
    const update = () => {
      raf = 0;
      const mid = window.innerHeight * 0.35;
      const atEnd = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4;
      sections.current.forEach((el, i) => {
        const d = dashes.current[i];
        if (!el || !d) return;
        const r = el.getBoundingClientRect();
        const last = i === sections.current.length - 1;
        const p = atEnd || (last && r.top <= 64) ? 1 : Math.min(1, Math.max(0, (mid - r.top) / r.height));
        d.style.setProperty("--p", String(p));
      });
    };
    const on = () => { if (!raf) raf = requestAnimationFrame(update); };
    update();
    window.addEventListener("scroll", on, { passive: true });
    window.addEventListener("resize", on);
    return () => { window.removeEventListener("scroll", on); window.removeEventListener("resize", on); cancelAnimationFrame(raf); };
  }, [sections, dashes, roll]);
}

const PLACE = ["1st", "2nd", "3rd"];

/** "1 message", "2 messages". `one` is the singular; the plural adds an s unless given. */
const plural = (n: number, one: string, many = `${one}s`) => `${fmt(n)} ${n === 1 ? one : many}`;
/** Same for an award unit: "39 larp points" / "1 larp point", "1 reaction per message". */
function unitText(n: number, unit: string) {
  if (n !== 1) return `${fmt(n)} ${unit}`;
  const w = unit.split(" ");
  const i = unit.includes(" per ") ? w.indexOf("per") - 1 : w.length - 1;
  w[i] = w[i].replace(/s$/, "");
  return `${fmt(n)} ${w.join(" ")}`;
}

/**
 * The export names fan, bestie, twin and opposite but gives no roll, and two people share a name
 * ("Arafat"). Resolve by name, never to yourself; when several still match, keep the one whose own
 * twin / bestie / opposite points back at you. Still ambiguous: no link and no photo, just the name.
 */
function resolveMate(site: Site, me: Person, name: string, field?: "twin" | "bestie" | "opposite"): Person | null {
  const all = Object.values(site.people).filter((x) => x.name === name && x.roll !== me.roll);
  if (all.length <= 1) return all[0] ?? null;
  const back = field ? all.filter((x) => x[field]?.name === me.name) : [];
  return back.length === 1 ? back[0] : null;
}

const scrollKey = (roll: string) => `me-scroll:${roll}`;
// The saved position is only for coming Back to a page. Back fires popstate just before the hash
// route re-renders, so a page mounting right after one is a Back; anything else starts at the top.
let poppedAt = 0;
if (typeof window !== "undefined") window.addEventListener("popstate", () => { poppedAt = performance.now(); });

/**
 * Twin / opposite names sit in half a column with an arrow after them. Size each name so its
 * longest word fits that column (container units). Glyph advances measured from the display face
 * at wdth 125 with the name's letter-spacing, grouped and rounded up a little. No measuring loop,
 * so no reflow churn. The 26px leaves room for the arrow and its gap.
 */
const glyphEm = (c: string) => (/[ijlI]/.test(c) ? 0.36 : /[frt]/.test(c) ? 0.51 : /[mwMW]/.test(c) ? 1.19 : /[A-Z]/.test(c) ? 0.97 : 0.79);
function nameSize(name: string, max = 48) {
  const em = Math.max(...name.split(/\s+/).map((w) => [...w].reduce((a, c) => a + glyphEm(c), 0)));
  return `min(${max}px, calc((100cqw - 26px) / ${Math.max(em, 1).toFixed(2)}))`;
}

export function MePage({ site, roll }: { site: Site; roll: string }) {
  const p = site.people[roll];
  const h1 = useRef<HTMLHeadingElement>(null);
  // The page is keyed by roll (App.tsx), so this runs once per classmate: back to where you were
  // when you come Back after leaving through a people link, otherwise the top. Focus goes to the name.
  useEffect(() => {
    let y = 0;
    try {
      const back = performance.now() - poppedAt < 1000;
      if (back) y = Number(sessionStorage.getItem(scrollKey(roll))) || 0;
      sessionStorage.removeItem(scrollKey(roll));
    } catch { /* storage blocked */ }
    // The page may still be growing on the first frames (charts, the card), so keep trying briefly.
    let raf = 0, tries = 0;
    const go = () => {
      window.scrollTo(0, y);
      if (y && Math.abs(window.scrollY - y) > 2 && ++tries < 40) raf = requestAnimationFrame(go);
    };
    go();
    h1.current?.focus({ preventScroll: true });
    return () => cancelAnimationFrame(raf);
  }, [roll]);
  const sections = useRef<(HTMLElement | null)[]>([]);
  const cardRef = useRef<HTMLDivElement>(null);
  const dashes = useRef<(HTMLElement | null)[]>([]);
  useChapterProgress(sections, dashes, roll);

  // Everyone's message count, loudest first: the skyline you stand in.
  const skyline = useMemo(() => Object.values(site.people).map((x) => x.messages).sort((a, b) => b - a), [site]);

  if (!p) {
    return (
      <div className="page"><div className="wrap nav"><Logo /></div>
        <main className="wrap" style={{ padding: "60px 24px" }}><h1 className="display" style={{ fontSize: 48 }}>No card for roll {roll}.</h1><a className="btn" href="#/">Back to home</a></main>
      </div>
    );
  }

  const chapters: Chapter[] = [
    { id: "you", name: "You" },
    { id: "numbers", name: "The year in numbers" },
    { id: "when", name: "When you talked" },
    { id: "vibe", name: "What your messages were" },
    { id: "hid", name: "The stuff you hid" },
    { id: "people", name: "Who was around" },
    ...(p.top_messages.length ? [{ id: "bangers", name: "Your most-reacted messages" }] : []),
    { id: "card", name: "Your card" },
  ];
  const total = chapters.length;
  const reg = (i: number) => (el: HTMLElement | null) => { sections.current[i] = el; };
  const smooth = () => (matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth") as ScrollBehavior;
  const jump = (i: number) => sections.current[i]?.scrollIntoView({ behavior: smooth() });
  const toCard = () => cardRef.current?.scrollIntoView({ behavior: smooth() });

  const cardAt = total - 1;
  const silent = p.messages === 0;
  const pad2 = (n: number) => String(n).padStart(2, "0");
  const maxM = Math.max(1, ...p.months);
  const topM = p.months.indexOf(Math.max(...p.months));
  const bn = p.bangla_share;
  const bnPct = bn === null ? 0 : Math.round(bn * 100);
  const vibes: [string, number][] = [["Funny", p.vibe.funny], ["Helpful", p.vibe.helpful], ["Savage", p.vibe.savage], ["Wholesome", p.vibe.wholesome]];
  const noVibe = silent || vibes.every((v) => v[1] === 0);
  const topVibe = vibes.reduce((a, b) => (b[1] > a[1] ? b : a));
  const tied = vibes.filter((v) => v[1] === topVibe[1]).map((v) => v[0].toLowerCase());
  const vibeTitle = tied.length > 2 ? "A bit of everything." : tied.length === 2 ? `${tied[0][0].toUpperCase()}${tied[0].slice(1)} and ${tied[1]}.` : `Mostly ${tied[0]}.`;
  const nobody = !p.twin && !p.opposite && !p.fan && !p.bestie;
  const awards = [...p.awards].sort((a, b) => a.place - b.place).map((a) => {
    const full = site.awards.find((x) => x.title === a.title);
    const row = full?.rows.find((r) => r.pid === p.pid);
    return { ...a, line: full?.line, stat: row && full ? unitText(row.value, full.unit) : null };
  });
  const st = p.stealth;
  const skyMax = Math.max(1, skyline[0] ?? 1);
  // A silent roll is tied with everyone else on zero: light up that whole group, pin its middle.
  const zeroFrom = silent ? skyline.slice(0, p.of).findIndex((v) => v === 0) : -1;
  const zeros = silent ? p.of - zeroFrom : 0;
  const isMe = (i: number) => (silent ? i >= zeroFrom : i === p.rank - 1);
  const pinAt = silent ? (zeroFrom + zeros / 2) / p.of : (p.rank - 0.5) / p.of;
  const barH = (v: number) => Math.max(2, Math.sqrt(v / skyMax) * 100);

  const titles = {
    numbers: silent ? "Not one message. Legend." : <>#{p.rank} loudest of {p.of}.</>,
    when: silent ? "Silent all year." : p.best_month ? <>{MONTHS_LONG[p.best_month - 1]} was your month.</> : "Quiet, all year round.",
    vibe: silent ? "No messages, no vibe." : noVibe ? "Too quiet to read." : vibeTitle,
    hid: st.unsent > 0 ? <>{st.unsent} unsent. We noticed.</> : st.edited > 0 ? <>{st.edited} edited. Second thoughts.</> : "Nothing to hide.",
    people: p.twin ? <>Your chat twin is {p.twin.name}.</> : p.fan ? <>{p.fan.name} was your #1 fan.</> : nobody ? "Flying solo." : "Who was around.",
  };

  /** A classmate: photo + name, linking to their own See more page when we can find them. */
  const Mate = ({ name, field, size = 40, fit }: { name: string; field?: "twin" | "bestie" | "opposite"; size?: number; fit?: boolean }) => {
    const x = resolveMate(site, p, name, field);
    const label = fit ? <span className="display nm" style={{ fontSize: nameSize(name) }}>{name}</span> : <span className="nm">{name}</span>;
    const link = !!x && x.roll !== p.roll;
    const inner = <>{x && <Avatar pid={x.pid} name={name} size={size} />}<span className="nmrow">{label}{link && <Arrow size={14} />}</span></>;
    return link
      ? <a className="who mate" href={`#/me/${x.roll}`} aria-label={`${name}: open their page`}
          onClick={() => { try { sessionStorage.setItem(scrollKey(p.roll), String(window.scrollY)); } catch { /* storage blocked */ } }}>{inner}</a>
      : <span className="who">{inner}</span>;
  };

  return (
    <MotionConfig reducedMotion="user">
      <div className="page me-page">
        {/* Roll 48 (Utsho) is "RUET er Choto Don". */}
        {p.roll === "2303048" && <AiNotice name={p.name} />}
        {/* Sticky chrome, like the story's: back, title, replay, and one dash per chapter. */}
        <div className="me-top">
          <div className="me-bar">
            {/* Back to wherever they came from (the story's card, a classmate's page); home if they opened this page directly. */}
            <a href="#/" className="label me-link" onClick={(e) => { if (nav.moved) { e.preventDefault(); history.back(); } }}>
              <Arrow dir="left" size={14} /><span>{nav.moved ? "Back" : "Home"}</span>
            </a>
            <span className="label me-title">SEC A BOYS · #{p.roll.slice(-2)}</span>
            <a href={`#/story/${roll}`} className="label me-link"><span>Replay story</span><Arrow dir="up" size={14} /></a>
          </div>
          <nav className="me-dashes" aria-label="Chapters">
            {chapters.map((c, i) => (
              <button key={c.id} onClick={() => jump(i)} aria-label={`Jump to ${c.name}`} title={c.name}>
                <i ref={(el) => { dashes.current[i] = el; }} />
              </button>
            ))}
          </nav>
        </div>

        <main>
          {/* 01 · You: who you are on the left; your awards (or your signature emoji) on the right. */}
          <section ref={reg(0)} className="me-band me-intro t-ink" aria-label={p.name}>
            <div className="me-tile a" aria-hidden />
            <div className="me-tile b" aria-hidden />
            <div className="me-in me-hero-in">
              <div className="me-hero-text">
                <motion.div className="me-pills" {...rise}>
                  <span className="label me-pill">01 / {pad2(total)}</span>
                  <span className="label me-pill">Roll {p.roll}</span>
                  <span className="label me-pill lime">{p.messages === 0 ? "Tied last" : `#${p.rank} of ${p.of}`}</span>
                  {p.cr && <span className="label me-pill pink">CR</span>}
                </motion.div>
                <motion.h1 ref={h1} tabIndex={-1} className="display me-name" initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, ease: EASE }}>
                  <span className="me-face"><Avatar pid={p.pid} name={p.name} size={88} /></span>
                  <FitText size="clamp(56px, 15vw, 132px)" lines={2}>{p.name}</FitText>
                </motion.h1>
                <motion.div className="me-sticker" initial={{ opacity: 0, rotate: 4, scale: 0.92 }} animate={{ opacity: 1, rotate: -3, scale: 1 }}
                  transition={{ type: "spring", stiffness: 260, damping: 18, delay: 0.25 }}>
                  <div className="display">{p.archetype.title}</div>
                  {p.archetype.bangla && <div className="label">{p.archetype.bangla}</div>}
                </motion.div>
                {p.archetype.line && <motion.p className="me-line" {...rise}>{p.archetype.line}</motion.p>}
                <motion.div className="me-cta" {...rise}>
                  <button className="btn lime" onClick={toCard}>Get your share card <Arrow dir="down" /></button>
                  <a className="btn ghost" href={`#/story/${roll}`}>Replay story <Arrow /></a>
                </motion.div>
              </div>
              <div className={`me-hero-side${awards.length > 0 && awards.length <= 2 && p.signature ? " with-sig" : ""}`}>
                {awards.length > 0 && (
                  <div className="me-awards">
                    <motion.div className="label me-sub" {...rise}>{awards.length === 1 ? "Your award" : `Your ${awards.length} awards`}</motion.div>
                    {awards.map((a) => (
                      <motion.div key={a.title} className="me-award" {...rise}>
                        <span className={`me-medal p${a.place}`}>{PLACE[a.place - 1]}</span>
                        <div className="me-award-t">
                          <div className="display">{a.title}</div>
                          {a.line && <div className="me-award-l">{a.line}</div>}
                        </div>
                        {a.stat && <div className="label me-award-s">{a.stat}</div>}
                      </motion.div>
                    ))}
                  </div>
                )}
                {/* The signature tile fills the column when there are no awards, and keeps one or two award rows company on desktop. */}
                {p.signature && awards.length <= 2 && (
                  <motion.div className={`me-sig${awards.length ? " extra" : ""}`} initial={{ opacity: 0, rotate: 0, scale: 0.9 }} animate={{ opacity: 1, rotate: -6, scale: 1 }}
                    transition={{ type: "spring", stiffness: 200, damping: 16, delay: 0.35 }}>
                    <div className="label">Your signature</div>
                    <div className="emo">{p.signature.emoji}</div>
                    <div className="label">{Math.round(p.signature.share * 100)}% of the reactions you gave</div>
                  </motion.div>
                )}
              </div>
            </div>
          </section>

          {/* 02 · Numbers: the message count, where it puts you among everyone, then the rest as ruled rows. */}
          <Band ch={chapters[1]} n={2} total={total} tone="lime" kicker="The year in numbers" title={titles.numbers} refCb={reg(1)}>
            <motion.div className="me-hero-num" {...rise} style={{ containerType: "inline-size" }}>
              <div className="display me-big"><Num to={p.messages} /></div>
              <div className="label">{p.messages === 1 ? "message sent" : "messages sent"}</div>
            </motion.div>
            <motion.div className="me-sky" role="img" aria-label={silent ? "Everyone's message count, loudest first. You haven't sent one yet." : `Everyone's message count, loudest first. You are ${rankLine(p)}.`} {...chart}>
              {skyline.slice(0, p.of).map((v, i) => (
                <motion.i key={i} custom={i * 0.25} variants={growY} className={isMe(i) ? "me" : ""}
                  style={{ height: `${barH(v)}%` }} />
              ))}
              {/* The pin stands on your own bar: a stem down to its top, the label just above. */}
              <motion.span className="me-pin label" variants={fadeN} custom={p.of * 0.25}
                style={{ left: `${pinAt * 100}%`, bottom: `max(6px, ${barH(p.messages)}%)` }}>
                <b style={{ translate: pinAt < 0.08 ? "-1px 0" : pinAt > 0.92 ? "calc(-100% - 1px) 0" : "-50% 0" }}>{zeros > 1 ? `You +${zeros - 1}` : "You"}</b>
              </motion.span>
            </motion.div>
            <div className="me-rows two">
              <Row k="Reactions in" v={<Num to={p.reactions_received} />} s={p.top_received.length ? p.top_received.map(([e, n]) => <span key={e} className="me-emo">{e} {n}</span>) : "on your messages"} />
              <Row k="Reactions out" v={<Num to={p.reactions_given} />} s={p.signature ? <>mostly <span className="me-emo">{p.signature.emoji}</span></> : "given to others"} />
              <Row stack={p.reaction_speed === null} k="Reaction speed" v={p.reaction_speed === null ? "Untimed" : speedLabel(p.reaction_speed)} s={p.reaction_speed === null ? "needs 10+ reactions to time" : "typical time to react"} />
              <Row k="Larp moments" v={<Num to={p.larp} />} s={p.larp === 1 ? "big claim spotted" : "big claims spotted"} />
            </div>
            <motion.div className="me-also" {...rise}>
              <span className="label">Also logged</span>
              <span><b className="display"><Num to={p.laughs} /></b>😆 {p.laughs === 1 ? "laugh" : "laughs"} on your messages</span>
              <span><b className="display"><Num to={p.seconds} /></b>{p.seconds === 1 ? "time" : "times"} you seconded someone</span>
            </motion.div>
          </Band>

          {/* 03 · When: the month chart, plus the time-shaped stats. */}
          <Band ch={chapters[2]} n={3} total={total} tone="cobalt" kicker="When you talked" title={titles.when} refCb={reg(2)}>
            {silent ? (
              <motion.p className="me-empty" {...rise}>Twelve months, zero messages. The chart had nothing to draw.</motion.p>
            ) : (
              <motion.div className="me-months" role="img" aria-label={`Messages per month: ${p.months.map((v, i) => `${MONTHS[i]} ${v}`).join(", ")}`} {...chart}>
                {p.months.map((v, i) => (
                  <div className="col" key={i}>
                    <div className="track">
                      <motion.i custom={i} variants={growY} className={i === topM && v > 0 ? "top" : ""} style={{ height: `${(v / maxM) * 100}%` }} />
                      {v > 0 && <motion.span className="n" custom={i} variants={fadeN} style={{ bottom: `${(v / maxM) * 100}%` }}>{v}</motion.span>}
                    </div>
                    <span className="m label">{MONTHS[i][0]}</span>
                  </div>
                ))}
              </motion.div>
            )}
            <div className="me-rows">
              <Row k="Best month" v={p.best_month ? MONTHS_LONG[p.best_month - 1] : "None"} s={p.best_month ? plural(p.months[p.best_month - 1], "message") : "no messages yet"} />
              <Row k="Active days" v={<Num to={p.active_days} />} s={p.active_days === 1 ? "day you said something" : "days you said something"} />
              <Row k="Peak hour" v={p.peak_hour === null ? "None" : hourLabel(p.peak_hour)} s={p.peak_hour === null ? "no busy hour yet" : "your busiest hour"} />
            </div>
          </Band>

          {/* 04 · Vibe: four bars, the winner called out; then Bangla vs Banglish as one split bar. */}
          <Band ch={chapters[3]} n={4} total={total} tone="pink" kicker="What your messages were" title={titles.vibe} refCb={reg(3)}>
            {noVibe ? (
              <motion.p className="me-empty" {...rise}>{silent ? "Nothing sent, so nothing to read. Funny, helpful, savage, wholesome: all still possible." : "Too few messages to call it funny, helpful, savage or wholesome."}</motion.p>
            ) : (
              <motion.div className="me-vibes" {...chart}>
                {vibes.map(([k, v], i) => (
                  <div className={`me-vibe${v === topVibe[1] ? " top" : ""}`} key={k}>
                    <div className="display k">{k}</div>
                    <div className="display pct">{Math.round(v * 100)}%</div>
                    <div className="track"><motion.i custom={i} variants={growX} style={{ width: `${v * 100}%` }} /></div>
                  </div>
                ))}
              </motion.div>
            )}
            <motion.div className="me-lang" {...rise}>
              <div className="label me-sub">Bangla vs Banglish</div>
              {bn === null ? (
                <p className="me-note">Not enough text to tell.</p>
              ) : (
                <>
                  <div className="split">
                    {bnPct > 0 && <i className="bn-part" style={{ flexGrow: bnPct }} />}
                    {bnPct < 100 && <i className="en-part" style={{ flexGrow: 100 - bnPct }} />}
                  </div>
                  <div className="ends">
                    <span><b className="bn">বাংলা</b> {bnPct}%</span>
                    <span><b>Banglish</b> {100 - bnPct}%</span>
                  </div>
                </>
              )}
            </motion.div>
          </Band>

          {/* 05 · Hid: four counts as a ruled 2×2 grid. */}
          <Band ch={chapters[4]} n={5} total={total} tone="tangerine" kicker="The stuff you hid" title={titles.hid} refCb={reg(4)}>
            <div className="me-hid">
              {([
                ["Unsent", st.unsent, st.unsent === 1 ? "message you took back" : "messages you took back", ""],
                ["Edited", st.edited, st.edited === 1 ? "second draft" : "second drafts", ""],
                ["Bumps", st.bumps, st.bumps === 1 ? "old message you dragged back up" : "old messages you dragged back up", ""],
                ["@everyone", st.everyone, `${st.everyone === 1 ? "time" : "times"} you pinged all\u00a0${p.of}`, ""],
              ] as const).map(([k, v, s, cls]) => (
                <motion.div className="cell" key={k} {...rise}>
                  <div className="label">{k}</div>
                  <div className={`display v ${cls}`}><Num to={v} /></div>
                  <div className="s">{s}</div>
                </motion.div>
              ))}
            </div>
          </Band>

          {/* 06 · People: twin versus opposite, then fan and bestie. */}
          <Band ch={chapters[5]} n={6} total={total} tone="paper" kicker="Who was around" title={titles.people} refCb={reg(5)}>
            {nobody ? (
              <motion.p className="me-empty" {...rise}>No messages, no matches. Twin, fan, bestie: all still up for grabs.</motion.p>
            ) : (
              <>
                <motion.div className="me-vs" {...rise}>
                  <div className="side twin">
                    <div className="label">Chat twin</div>
                    {p.twin ? (
                      <>
                        <Mate name={p.twin.name} field="twin" fit />
                        <div className="display pct">{p.twin.match}%</div>
                        <div className="s">same rhythm and emojis</div>
                      </>
                    ) : <div className="s">needs 30+ messages</div>}
                  </div>
                  <div className="side opp">
                    <div className="label">Total opposite</div>
                    {p.opposite ? (
                      <>
                        <Mate name={p.opposite.name} field="opposite" fit />
                        <div className="display pct">{p.opposite.match}%</div>
                        <div className="s">only this alike</div>
                      </>
                    ) : <div className="s">needs 30+ messages</div>}
                  </div>
                </motion.div>
                <div className="me-rows">
                  <Row stack k="#1 fan" v={p.fan ? <Mate name={p.fan.name} size={36} /> : "Nobody yet"} s={p.fan ? `${plural(p.fan.count, "reaction")} on your messages` : "no reactions on your messages"} />
                  <Row stack k="Chat bestie" v={p.bestie ? <Mate name={p.bestie.name} field="bestie" size={36} /> : "Nobody yet"} s={p.bestie ? `${plural(p.bestie.to, "reply", "replies")} from you, ${fmt(p.bestie.from)} back` : "no back-and-forth yet"} />
                </div>
              </>
            )}
          </Band>

          {/* 07 · Bangers: the messages themselves, as chat, ranked. */}
          {p.top_messages.length > 0 && (
            <Band ch={chapters[6]} n={7} total={total} tone="lilac" kicker="Your most-reacted messages" title="The ones that landed." refCb={reg(6)}>
              <ol className="me-bangers">
                {p.top_messages.map((m, i) => (
                  <motion.li key={m.id} {...rise}>
                    <span className="display rank">{i + 1}</span>
                    <Long long={m.text.length > 420}><Bubble m={m} /></Long>
                  </motion.li>
                ))}
              </ol>
            </Band>
          )}

          {/* Last: your card. The share studio lives here at every size; the hero's button jumps down to it. */}
          <section ref={reg(cardAt)} className="me-band me-outro t-ink" aria-labelledby="me-h-card">
            <div className="me-in me-outro-in">
              <motion.div className="me-outro-head" {...rise}>
                <div className="label">{pad2(total)} / {pad2(total)} · Your card</div>
                <h2 id="me-h-card" className="display">That was your 2026,<FitText size="clamp(44px, 8vw, 88px)" lines={2}>{p.name}.</FitText></h2>
                <p className="me-line">Pick a style and a colour, then save it and post it.</p>
              </motion.div>
              {/* Fade only, no slide: the share button scrolls to this box, so it must not move after it lands. */}
              <motion.div ref={cardRef} className="me-card" initial={{ opacity: 0 }} whileInView={{ opacity: 1 }} viewport={{ once: true, amount: 0.1 }} transition={{ duration: 0.6 }}>
                <CardStudio p={p} />
              </motion.div>
              <motion.div className="me-outro-end" {...rise}>
                <div className="acts">
                  <a className="btn ghost" href={`#/story/${roll}`}>Replay story <Arrow /></a>
                  <a className="btn ghost" href="#/">Back to home</a>
                </div>
              </motion.div>
            </div>
          </section>
        </main>
      </div>
    </MotionConfig>
  );
}

