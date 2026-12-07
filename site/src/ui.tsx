import { createContext, useContext, useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode, type SyntheticEvent } from "react";
import type { Media, Msg } from "./data";
import { AVATARS, fmt } from "./data";
import { motion } from "motion/react";
import { createPortal } from "react-dom";

const reduced = () => typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/**
 * A name that shrinks until no word breaks: the widest word fits on one line and the whole
 * thing takes at most `lines` lines. `size` is the largest size (any CSS length, e.g. "88px"
 * or "15cqw"); leave it out to start from the stylesheet's size. Measures the real text, so it
 * holds for wide capitals ("NEON") that a character-count guess gets wrong.
 */
export function FitText({ children, size, lines = 2, min = 10, className = "", style }: {
  children: ReactNode; size?: string; lines?: number; min?: number; className?: string; style?: CSSProperties;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const inner = useRef<HTMLSpanElement>(null);
  useLayoutEffect(() => {
    const el = ref.current, box = inner.current;
    if (!el || !box) return;
    let lastW = -1;
    // Count lines from layout, not from rects: offsetHeight and line-height ignore transforms, so the
    // count is right even while the slide is still rotating in. The inner block holds just the text,
    // so a stretched outer box (grids, flex) doesn't add lines.
    const fits = () => {
      if (el.scrollWidth > el.clientWidth + 1) return false; // a word sticks out
      const cs = getComputedStyle(el);
      const lh = parseFloat(cs.lineHeight) || parseFloat(cs.fontSize) * 1.2;
      return Math.round(box.offsetHeight / lh) <= lines;
    };
    const fit = () => {
      lastW = el.clientWidth;
      el.style.fontSize = size ?? "";
      const max = parseFloat(getComputedStyle(el).fontSize);
      el.style.fontSize = `${max}px`;
      if (fits()) return;
      let lo = min, hi = max;
      while (hi - lo > 0.5) {
        const mid = (lo + hi) / 2;
        el.style.fontSize = `${mid}px`;
        if (fits()) lo = mid; else hi = mid;
      }
      el.style.fontSize = `${lo}px`;
    };
    fit();
    let alive = true;
    document.fonts?.ready.then(() => alive && fit());
    // Refit when the box gets wider or narrower (rotation, the story frame resizing); ignore our own height changes.
    const ro = new ResizeObserver(() => { if (el.clientWidth !== lastW) fit(); });
    ro.observe(el);
    return () => { alive = false; ro.disconnect(); };
  }, [children, size, lines, min]);
  return <div ref={ref} className={`fitname ${className}`} style={style}><span ref={inner} className="fitin">{children}</span></div>;
}

/**
 * Teaser line → reveal line. Both share one grid cell, so the box is as tall as the longer one
 * and nothing below jumps. The teaser drifts up and fades; the reveal fades in just after.
 */
/** Splits a string into words, each in its own clipping mask, so lines can roll word by word. */
function maskWords(x: ReactNode) {
  // Rich content (line breaks, highlights) rolls as one block instead of word by word.
  if (typeof x !== "string") return <span className="sw blk"><span style={{ "--i": 0 } as CSSProperties}>{x}</span></span>;
  let k = 0;
  return x.split(/(\s+)/).map((w, i) => (/^\s*$/.test(w) ? w : <span className="sw" key={i}><span style={{ "--i": k++ } as CSSProperties}>{w}</span></span>));
}

/**
 * Teaser → reveal in one spot: the teaser's words roll up out of their masks, then the reveal's
 * words rise into place one after another.
 */
export function Swap({ on, a, b, className = "", style }: { on: boolean; a: ReactNode; b: ReactNode; className?: string; style?: CSSProperties }) {
  return (
    <div className={`swap${on ? " on" : ""} ${className}`} style={style}>
      <span className="sa" aria-hidden={on}>{maskWords(a)}</span>
      <span className="sb" aria-hidden={!on}>{maskWords(b)}</span>
    </div>
  );
}

/** The story player's "take the next tap" hook, so slides can reveal on tap instead of skipping. */
export const SlideIntercept = createContext<((fn: (() => boolean) | null) => void) | null>(null);

/**
 * Two-phase slides: a teaser first, then the reveal. It comes after 2.6 s, or at once when the
 * viewer taps (or presses →): that tap is used for the reveal, and the next one moves on.
 */
export function useReveal(delay = 2600) {
  const [on, setOn] = useState(reduced());
  const intercept = useContext(SlideIntercept);
  useEffect(() => {
    if (on) return;
    const t = setTimeout(() => setOn(true), delay);
    return () => clearTimeout(t);
  }, [delay, on]);
  useEffect(() => {
    intercept?.(on ? null : () => { setOn(true); return true; });
  }, [on, intercept]);
  return on;
}

export function CountUp({ to, start = true, ms = 1200, decimals = 0 }: { to: number; start?: boolean; ms?: number; decimals?: number }) {
  const [v, setV] = useState(reduced() ? to : 0);
  useEffect(() => {
    if (!start || reduced()) {
      if (reduced()) setV(to);
      return;
    }
    let raf = 0;
    const t0 = performance.now();
    const tick = (t: number) => {
      const p = Math.min(1, (t - t0) / ms);
      setV(to * (1 - Math.pow(1 - p, 4)));
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [to, start, ms]);
  return <>{decimals ? v.toFixed(decimals) : fmt(Math.round(v))}</>;
}

export const R = ({ i = 0, children, className = "", style }: { i?: number; children: ReactNode; className?: string; style?: CSSProperties }) => (
  <div className={`r ${className}`} style={{ ...style, ["--i" as string]: i }}>{children}</div>
);

export function Chips({ reacts, max = 6 }: { reacts: [string, number][]; max?: number }) {
  if (!reacts?.length) return null;
  return (
    <div className="chips">
      {reacts.slice(0, max).map(([e, n]) => (
        <span className="chip" key={e}>{e}{n > 1 ? ` ${n}` : ""}</span>
      ))}
    </div>
  );
}

export function MediaView({ m, onOpen }: { m: Media; onOpen?: () => void }) {
  // width/height give the browser the shape up front, so nothing jumps when the file arrives;
  // the picture then fades in once it has loaded.
  const size = m.w && m.h ? { width: m.w, height: m.h } : {};
  const loaded = (e: SyntheticEvent<HTMLImageElement | HTMLVideoElement>) => e.currentTarget.classList.add("ld");
  if (m.type === "video") return <video src={m.src} muted playsInline preload="metadata" onClick={onOpen} onLoadedData={loaded} className="fadein" {...size} />;
  return <img src={m.src} alt="" decoding="async" className={`fadein${m.type === "sticker" ? " sticker" : ""}`} onClick={onOpen} onLoad={loaded} {...size} />;
}

const AV_BG = ["#FF4FB0", "#2E3BFF", "#FF6A1F", "#39D353", "#C9B3FF", "#D4FF3F"];

/** Round profile photo like Messenger's; a coloured initial when the member has no photo. */
export function Avatar({ pid, name, size = 28 }: { pid: string; name: string; size?: number }) {
  const src = AVATARS[pid];
  const st: CSSProperties = { width: size, height: size, fontSize: size * 0.45 };
  if (src) return <img className="av" src={src} alt="" style={st} loading="lazy" />;
  const bg = AV_BG[[...pid].reduce((a, c) => a + c.charCodeAt(0), 0) % AV_BG.length];
  // Paper text on cobalt (ink on cobalt is too dark to read); ink on every other colour.
  return <span className="av" style={{ ...st, background: bg, ...(bg === "#2E3BFF" ? { color: "#F6F4EE" } : {}) }} aria-hidden>{name.slice(0, 1)}</span>;
}

const ReplyIcon = () => (
  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" aria-hidden style={{ flexShrink: 0 }}>
    <path d="M10 8 5 12.5l5 4.5M5.5 12.5H14a5 5 0 0 1 5 5v1" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

/** Messenger timestamp: "20 Jan 2026, 21:19" → "20 JAN 2026 AT 9:19 PM". */
const msgrTime = (t: string) => {
  const m = t.match(/^(\d+ \w+ \d+), (\d+):(\d+)$/);
  if (!m) return t.toUpperCase();
  const h = +m[2];
  return `${m[1]} at ${h % 12 || 12}:${m[3]} ${h < 12 ? "AM" : "PM"}`.toUpperCase();
};

/** A received message drawn like Messenger: avatar, name (or "X replied to Y" + the quoted message),
 *  grey bubble and the reaction pill hanging off its bottom-right corner. */
export function Bubble({ m, clamp, showMedia = true, hideWho, masked, time = true, compact, style }: {
  m: Msg; clamp?: number; showMedia?: boolean; hideWho?: boolean; time?: boolean; compact?: boolean; style?: CSSProperties;
  /** Quiz mode: same layout, but the sender is a "?" until revealed (so revealing doesn't shift anything). */
  masked?: boolean;
}) {
  const who = masked ? "Who?" : m.who;
  const text = clamp && m.text.length > clamp ? m.text.slice(0, clamp).replace(/\s+\S*$/, "") + "…" : m.text;
  const media = showMedia ? m.media[0] : undefined;
  const emojis = (m.reacts ?? []).slice(0, 3).map(([e]) => e);
  const reacts = m.n > 0 ? <span className="mreact" aria-label={`${m.n} reactions`}>{emojis.join("")}{m.n > 1 && <b>{m.n}</b>}</span> : null;
  return (
    <div className={`msg${compact ? " compact" : ""}${m.n ? " reacted" : ""}`} style={style}>
      {time && !hideWho && <div className="mts">{msgrTime(m.t)}</div>}
      <div className="mrow">
        {!hideWho && (masked
          ? <span className="av masked" style={{ width: compact ? 24 : 28, height: compact ? 24 : 28 }} aria-hidden>?</span>
          : <Avatar pid={m.pid} name={m.who} size={compact ? 24 : 28} />)}
        <div className="mcol">
          {m.reply ? (
            <>
              <div className="mhead"><ReplyIcon />{hideWho ? "Replied to" : `${who} replied to`} {m.reply.who}</div>
              {(m.reply.media || m.reply.text) && (
                <div className={`mquote${m.reply.media ? " has-media" : ""}${!m.reply.media && /^(Unsent message|Removed by Meta|Earlier message)$/.test(m.reply.text) ? " muted" : ""}`}>
                  {m.reply.media && (
                    <div className="mquote-media">
                      {m.reply.media.type === "video" ? (
                        <>
                          <video className="mquote-img" src={m.reply.media.src} muted playsInline preload="metadata" />
                          <span className="mquote-play" aria-hidden>▶</span>
                        </>
                      ) : (
                        <img className={`mquote-img${m.reply.media.type === "sticker" ? " sticker" : ""}`} src={m.reply.media.src} alt="" loading="lazy" />
                      )}
                    </div>
                  )}
                  {m.reply.text && <span className="mquote-in">{m.reply.text}</span>}
                </div>
              )}
            </>
          ) : !hideWho && <div className="mhead">{who}</div>}
          {/* Like Messenger: the text and the attachment are separate bubbles; the reactions sit on the last one. */}
          {text && (
            <div className="mb">
              <div className="mtxt">{text}</div>
              {!media && reacts}
            </div>
          )}
          {media && (
            <div className="mb only-media">
              <MediaView m={media} />
              {reacts}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

/** Messenger's centred grey system line ("Di Pro bumped Palash's message"). */
export const SysLine = ({ children }: { children: ReactNode }) => <div className="msys">{children}</div>;

/** One spring for the shared photo, so opening and closing feel like the same physical move. */
export const GROW = { type: "spring", stiffness: 340, damping: 34, mass: 0.9 } as const;

/**
 * The photo or video itself, tagged with a layoutId. Rendered once in its tile and once in the
 * lightbox: Motion animates between the two boxes, so the picture grows out of its tile and
 * shrinks back into it. The radius is set inline so Motion can keep it round while scaling.
 */
export function SharedMedia({ m, id, radius, style, controls }: { m: Media; id: string; radius: number; style?: CSSProperties; controls?: boolean }) {
  const size = m.w && m.h ? { width: m.w, height: m.h } : {};
  const st = { borderRadius: radius, ...style };
  const loaded = (e: SyntheticEvent<HTMLImageElement | HTMLVideoElement>) => e.currentTarget.classList.add("ld");
  if (m.type === "video")
    return <motion.video layoutId={id} transition={GROW} src={m.src} playsInline style={st} {...size} className={controls ? "ld" : "fadein"} onLoadedData={loaded}
      {...(controls ? { controls: true, autoPlay: true } : { muted: true, preload: "metadata" })} />;
  return <motion.img layoutId={id} transition={GROW} src={m.src} alt="" style={st} {...size} className={controls ? "ld" : "fadein"} onLoad={loaded} draggable={false} />;
}

/**
 * Full-viewport viewer, portalled to <body> so nothing in the story (top bar, slide stacking)
 * can sit on top of it. Wrap the caller's `open &&` in <AnimatePresence> so it can animate out.
 */
export function Lightbox({ m, id, onClose }: { m: Msg; id: string; onClose: () => void }) {
  const ref = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    ref.current?.focus({ preventScroll: true });
    const k = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  }, [onClose]);
  const x = m.media[0];
  const ratio = x?.w && x?.h ? x.w / x.h : 1;
  const fade = { initial: { opacity: 0 }, animate: { opacity: 1 }, exit: { opacity: 0 }, transition: { duration: 0.22 } };
  return createPortal(
    <div className="lightbox" data-no-nav role="dialog" aria-modal="true" aria-label={`Post by ${m.who}`}>
      <motion.div className="lbbg" {...fade} onClick={onClose} />
      <motion.button ref={ref} className="lbclose" aria-label="Close" onClick={onClose} {...fade}><CloseIcon size={16} /></motion.button>
      <div className="media" onClick={onClose}>
        {x && <SharedMedia m={x} id={id} radius={14} controls style={{ width: `min(100cqw, calc(100cqh * ${ratio}))` }} />}
      </div>
      <motion.div className="lbmeta" {...fade}>
        <div className="label">{m.who} · {m.t}</div>
        {m.text && <div className="lbtext">{m.text}</div>}
        <Chips reacts={m.reacts} max={10} />
      </motion.div>
    </div>,
    document.body,
  );
}

export function Tile({ color, style, drift }: { color: string; style?: CSSProperties; drift?: boolean }) {
  return <div className={`tile${drift ? " drift" : ""}`} style={{ background: color, ...style }} aria-hidden />;
}

/** Stroke arrow, same geometry as git-wrapped's back arrow; centred in its box (text glyphs sit off-centre). */
export function Arrow({ dir = "right", size = 18 }: { dir?: "left" | "right" | "up" | "down"; size?: number }) {
  const rot = { right: 0, down: 90, left: 180, up: 270 }[dir];
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden style={{ rotate: `${rot}deg`, flexShrink: 0, display: "block" }}>
      <path d="M5 12h14M13 6l6 6-6 6" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function CloseIcon({ size = 14 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 12 12" fill="none" aria-hidden style={{ display: "block" }}>
      <path d="M2 2l8 8M10 2l-8 8" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  );
}
