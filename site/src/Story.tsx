import { useCallback, useEffect, useMemo, useRef, useState, type CSSProperties } from "react";
import type { Site } from "./data";
import { seenRoll } from "./data";
import { buildSlides, type Ctx } from "./slides";
import { Arrow, SlideIntercept } from "./ui";

const NEXT_AFTER = 3500;

const fgFor = (hex: string) => {
  const n = hex.replace("#", "");
  const l = 0.299 * parseInt(n.slice(0, 2), 16) + 0.587 * parseInt(n.slice(2, 4), 16) + 0.114 * parseInt(n.slice(4, 6), 16);
  return l < 140 ? "#F6F4EE" : "#0B0B0B";
};

export function Story({ site, initialRoll, initialSlide }: { site: Site; initialRoll: string | null; initialSlide: string | null }) {
  const [roll, setRollState] = useState<string | null>(initialRoll && site.people[initialRoll] ? initialRoll : null);
  const person = roll ? site.people[roll] : null;
  const slides = useMemo(() => buildSlides(site, person), [site, person]);
  // Reopen the slide named in the URL (a reload or a shared link), else start at the top.
  const [idx, setIdx] = useState(() => Math.max(0, slides.findIndex((x) => x.id === initialSlide)));
  const [prev, setPrev] = useState<number | null>(null);
  const [userPaused, setUserPaused] = useState(false);
  const [slideHold, setSlideHold] = useState(false);
  const [pressHold, setPressHold] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [gen, setGen] = useState(0); // remount key for restart
  const elapsed = useRef(0);
  const fill = useRef<HTMLElement | null>(null);
  const idxRef = useRef(idx);
  idxRef.current = idx;
  const lenRef = useRef(slides.length);
  lenRef.current = slides.length;

  // A slide can take the next tap for itself (the award podium opens on the first tap).
  const intercept = useRef<(() => boolean) | null>(null);
  // Slides push sideways: forward, the new one comes in from the right and the old one leaves to the
  // left; back, the other way. After a swipe both start from where the finger let go (`from`, px).
  const [move, setMove] = useState<{ dir: 1 | -1; from: number }>({ dir: 1, from: 0 });
  const go = useCallback((to: number, from = 0) => {
    const n = Math.max(0, Math.min(lenRef.current - 1, to));
    if (n === idxRef.current) return;
    setMove({ dir: n > idxRef.current ? 1 : -1, from });
    setPrev(idxRef.current);
    setIdx(n);
    setSlideHold(false);
    intercept.current = null;
    elapsed.current = 0;
  }, []);
  const next = useCallback(() => go(idxRef.current + 1), [go]);
  const advance = useCallback(() => { if (!intercept.current?.()) next(); }, [next]);
  const back = useCallback(() => go(idxRef.current - 1), [go]);

  useEffect(() => {
    if (prev === null) return;
    const t = setTimeout(() => setPrev(null), 600);
    return () => clearTimeout(t);
  }, [prev, idx]);

  const ctx: Ctx = useMemo(() => ({
    next,
    hold: (p: boolean) => setSlideHold(p),
    intercept: (fn: (() => boolean) | null) => { intercept.current = fn; },
    setRoll: (r: string) => {
      setRollState(r);
      setSlideHold(false);
      elapsed.current = 0;
    },
    // "Not me": forget the roll. The roll-entry slide sits where the personal intro was, so the
    // viewer lands straight back on it.
    clearRoll: () => {
      seenRoll.clear();
      setRollState(null);
      setSlideHold(false);
      elapsed.current = 0;
    },
    restart: () => { setPrev(null); setIdx(0); elapsed.current = 0; setGen((g) => g + 1); },
  }), [next]);

  const slide = slides[idx];
  // The old slide stays on screen while it slides out, so each slide gets its own ctx that goes quiet
  // once it isn't the current one: its cleanup (an award clearing its tap handler, say) can't undo
  // what the new slide just set up. Cached per slide so the object, and the slide's effects, stay put.
  const keyOf = (id: string) => `${gen}-${id}`;
  const live = useRef("");
  live.current = keyOf(slide.id);
  const ctxs = useRef(new Map<string, Ctx>());
  const ctxFor = (key: string): Ctx => {
    let c = ctxs.current.get(key);
    if (!c) {
      const on = () => live.current === key;
      c = {
        next: () => { if (on()) ctx.next(); },
        hold: (p) => { if (on()) ctx.hold(p); },
        intercept: (fn) => { if (on()) ctx.intercept(fn); },
        setRoll: (r) => { if (on()) ctx.setRoll(r); },
        clearRoll: () => { if (on()) ctx.clearRoll(); },
        restart: () => { if (on()) ctx.restart(); },
      };
      ctxs.current.set(key, c);
    }
    return c;
  };

  // A slide that waits on the viewer (reading a stream, a quiz, the podium) stops the timer. If it
  // stays stopped for a while, a Next button slides up so nobody is stuck guessing how to move on.
  const [showNext, setShowNext] = useState(false);
  useEffect(() => {
    setShowNext(false);
    if (!slideHold || idx >= slides.length - 1) return;
    const t = setTimeout(() => setShowNext(true), NEXT_AFTER);
    return () => clearTimeout(t);
  }, [slideHold, idx, slides.length]);

  // Keep the URL on the current slide. replaceState, so Back leaves the story instead of
  // stepping through every slide, and no hashchange fires to remount the player.
  useEffect(() => {
    const id = slides[idx]?.id;
    if (id) history.replaceState(null, "", `#/story${roll ? `/${roll}` : ""}/${id}`);
  }, [idx, roll, slides]);
  // Reaching their personal slides marks the roll as seen; the home page then offers to skip to its card.
  useEffect(() => {
    if (roll && slides[idx]?.id.startsWith("p-")) seenRoll.set(roll);
  }, [idx, roll, slides]);
  const paused = userPaused || slideHold || pressHold || hidden;

  // progress loop
  useEffect(() => {
    let raf = 0;
    let last = performance.now();
    const tick = (t: number) => {
      const dt = t - last;
      last = t;
      if (!paused && isFinite(slide.duration)) {
        elapsed.current += dt;
        if (elapsed.current >= slide.duration) {
          if (idxRef.current < lenRef.current - 1) next();
          else elapsed.current = slide.duration;
        }
      }
      if (fill.current) fill.current.style.width = isFinite(slide.duration) ? `${Math.min(100, (elapsed.current / slide.duration) * 100)}%` : "100%";
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [paused, slide, next]);

  useEffect(() => {
    const v = () => setHidden(document.hidden);
    document.addEventListener("visibilitychange", v);
    return () => document.removeEventListener("visibilitychange", v);
  }, []);

  useEffect(() => {
    const k = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement)?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA") return;
      if (e.key === "ArrowRight") advance();
      else if (e.key === "ArrowLeft") back();
      else if (e.key === " " && tag !== "BUTTON" && tag !== "A") { e.preventDefault(); setUserPaused((p) => !p); }
    };
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  }, [advance, back]);

  // Tap left/right, press and hold to pause, or swipe: the slide follows the finger sideways, and
  // letting go past a quarter of the width (or with a flick) moves on; otherwise it springs back.
  const frameRef = useRef<HTMLDivElement>(null);
  const curRef = useRef<HTMLDivElement>(null);
  const down = useRef<{ id: number; t: number; x: number; y: number; dx: number; drag: boolean; side: boolean } | null>(null);
  const settle = () => {
    const el = curRef.current;
    if (el) { el.style.transition = "transform .32s var(--ease)"; el.style.transform = ""; }
    if (frameRef.current) frameRef.current.style.background = slide.bg;
  };
  const onDown = (e: React.PointerEvent) => {
    const el = e.target as Element;
    // An area marked data-swipe-x keeps its taps and up/down drags but hands sideways swipes to the story.
    // (The nearest marked area decides, so a no-nav overlay inside one keeps all its gestures.)
    const side = !!el.closest?.("[data-no-nav]")?.hasAttribute("data-swipe-x");
    if ((!side && el.closest?.("[data-no-nav], button, a, input, video, label")) || !e.isPrimary || (e.pointerType === "mouse" && e.button !== 0)) return;
    down.current = { id: e.pointerId, t: performance.now(), x: e.clientX, y: e.clientY, dx: 0, drag: false, side };
    if (!side) setPressHold(true);
  };
  const onMove = (e: React.PointerEvent) => {
    const d = down.current;
    if (!d || e.pointerId !== d.id) return;
    const dx = e.clientX - d.x, dy = e.clientY - d.y;
    if (!d.drag) {
      if (Math.abs(dx) > 10 && Math.abs(dx) > Math.abs(dy) * 1.2) {
        d.drag = true;
        try { e.currentTarget.setPointerCapture(e.pointerId); } catch {}
      } else {
        // Up/down inside a swipe-x area belongs to that area for the rest of the gesture.
        if (d.side && Math.abs(dy) > 10) down.current = null;
        return;
      }
    }
    // Nothing before the first slide or after the last: the slide only gives a little.
    const edge = (dx > 0 && idxRef.current === 0) || (dx < 0 && idxRef.current === lenRef.current - 1);
    d.dx = edge ? dx * 0.25 : dx;
    const el = curRef.current;
    if (el) { el.style.transition = "none"; el.style.transform = `translateX(${d.dx}px)`; }
    // The colour of the slide it would move to shows behind it.
    const peek = slides[idxRef.current + (dx < 0 ? 1 : -1)];
    if (frameRef.current && peek && !edge) frameRef.current.style.background = peek.bg;
  };
  const onUp = (e: React.PointerEvent) => {
    const d = down.current;
    if (!d || e.pointerId !== d.id) return;
    down.current = null;
    setPressHold(false);
    const r = (e.currentTarget as HTMLElement).getBoundingClientRect();
    if (d.drag) {
      const speed = d.dx / Math.max(1, performance.now() - d.t); // px per ms
      const fwd = d.dx < -r.width * 0.25 || (speed < -0.45 && d.dx < -30);
      const bwd = d.dx > r.width * 0.25 || (speed > 0.45 && d.dx > 30);
      const el = curRef.current;
      if (fwd && idxRef.current < lenRef.current - 1 && !intercept.current?.()) {
        if (el) { el.style.transition = ""; el.style.transform = ""; }
        go(idxRef.current + 1, d.dx);
      } else if (bwd && idxRef.current > 0) {
        if (el) { el.style.transition = ""; el.style.transform = ""; }
        go(idxRef.current - 1, d.dx);
      } else settle();
      return;
    }
    if (d.side) return;
    if (performance.now() - d.t > 260) return;
    if (d.x - r.left < r.width * 0.3) back();
    else advance();
  };

  const fg = fgFor(slide.bg);
  const prevSlide = prev !== null ? slides[prev] : null;

  return (
    <div className="stage">
      <button className="navbtn" style={{ left: "calc(50% - 195px - 84px)" }} onClick={back} disabled={idx === 0} aria-label="Previous slide"><Arrow dir="left" size={22} /></button>
      <div ref={frameRef} className="frame" style={{ background: slide.bg, color: fg }} onPointerDown={onDown} onPointerMove={onMove} onPointerUp={onUp}
        onPointerCancel={(e) => { if (!down.current || e.pointerId !== down.current.id) return; if (down.current.drag) settle(); down.current = null; setPressHold(false); }}
        onContextMenu={(e) => { if (!(e.target as Element).closest?.(".lightbox")) e.preventDefault(); }}
        role="region" aria-roledescription="story" aria-label={`Slide ${idx + 1} of ${slides.length}`}>
        {/* The old slide, kept (same key, so the same elements) while it slides out. */}
        {prevSlide && (
          <div key={keyOf(prevSlide.id)} className={`slide leave ${move.dir > 0 ? "to-left" : "to-right"}`} aria-hidden
            style={{ background: prevSlide.bg, color: fgFor(prevSlide.bg), "--from": `${move.from}px` } as CSSProperties}>
            <SlideIntercept.Provider value={ctxFor(keyOf(prevSlide.id)).intercept}>{prevSlide.render(ctxFor(keyOf(prevSlide.id)))}</SlideIntercept.Provider>
          </div>
        )}
        <div key={keyOf(slide.id)} ref={curRef} className={`slide${prev !== null ? ` enter ${move.dir > 0 ? "from-right" : "from-left"}` : ""}`}
          style={{ background: slide.bg, color: fg, "--from": `${move.from}px` } as CSSProperties}>
          <SlideIntercept.Provider value={ctxFor(keyOf(slide.id)).intercept}>{slide.render(ctxFor(keyOf(slide.id)))}</SlideIntercept.Provider>
        </div>
        {showNext && (
          <button key={slide.id} className="nextkick" style={{ background: fg, color: slide.bg }} onClick={next} data-no-nav>
            Next <Arrow />
          </button>
        )}
        <div className="bars" style={{ color: fg }} aria-hidden>
          {slides.map((s, i) => (
            <div key={s.id} className={`bar${i < idx ? " done" : ""}`}>
              {i === idx && <i ref={(el) => { fill.current = el; }} />}
            </div>
          ))}
        </div>
        <div className="topbar" style={{ color: fg }}>
          <a href="#/" className="brand label" style={{ color: fg, textDecoration: "none" }} title="Home" data-no-nav><Arrow dir="left" size={14} />SEC A BOYS</a>
          <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
            {isFinite(slide.duration) ? (
              <button className="pill label" onClick={() => setUserPaused((p) => !p)} aria-pressed={userPaused} data-no-nav>
                {userPaused ? "▶ Play" : "❚❚ Pause"}
              </button>
            ) : (
              <span className="pill label" style={{ opacity: 0.8 }}>{idx + 1}/{slides.length}</span>
            )}
          </div>
        </div>
      </div>
      <button className="navbtn" style={{ left: "calc(50% + 195px + 32px)" }} onClick={advance} disabled={idx >= slides.length - 1} aria-label="Next slide"><Arrow size={22} /></button>
    </div>
  );
}
