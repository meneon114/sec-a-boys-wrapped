import { forwardRef, useEffect, useLayoutEffect, useMemo, useRef, useState, type CSSProperties, type ReactNode } from "react";
import type { Person } from "./data";
import { MONTHS_LONG, fmt, hourLabel } from "./data";
import { Arrow, CloseIcon, FitText, GROW } from "./ui";
import { AnimatePresence, motion } from "motion/react";
import { createPortal } from "react-dom";
import { Swiper, SwiperSlide } from "swiper/react";
import { Mousewheel, Virtual } from "swiper/modules";
import type { Swiper as SwiperT } from "swiper";
import "swiper/css";
import "swiper/css/virtual";

/* Share card studio. Like git-wrapped's share sheet: several card styles, a colour theme per style,
   and two export sizes. Cards are laid out at 360 px wide and exported at 3x (1080 px). */

export type Format = { id: "story" | "square"; label: string; w: number; h: number };
export const FORMATS: Format[] = [
  { id: "story", label: "Story", w: 360, h: 640 },
  { id: "square", label: "Square", w: 360, h: 360 },
];

type Theme = { name: string; bg: string; fg: string; accent: string; tiles: string[] };
const INK = "#0B0B0B", PAPER = "#F6F4EE", LIME = "#D4FF3F", PINK = "#FF4FB0", COBALT = "#2E3BFF",
  TANG = "#FF6A1F", GREEN = "#39D353", LILAC = "#C9B3FF";

type CardProps = { p: Person; f: Format; t: Theme };
type Style = { id: string; label: string; themes: Theme[]; Card: (x: CardProps) => ReactNode };

/** Rank in the class; nobody is "#54" with zero messages, they are all tied last. */
export const rankLine = (p: Person) => (p.messages === 0 ? "tied last" : `#${p.rank} of ${p.of}`);
const s1 = (n: number, one: string, many: string) => (n === 1 ? one : many);

const topAward = (p: Person) => [...p.awards].sort((a, b) => a.place - b.place)[0];
const placeText = (n: number) => ["1st", "2nd", "3rd"][n - 1] ?? `${n}th`;

function Poster({ p, f, t }: CardProps) {
  const sq = f.id === "square";
  // Every award they placed in, best first. More than one wraps the chips onto extra rows and pushes
  // the stats up: the tiles lift to stay off the rule, and from three awards the small one steps aside.
  const aw = [...p.awards].sort((a, b) => a.place - b.place);
  const lift = !sq && aw.length > 1 ? 40 : 0;
  const twoTiles = sq || aw.length < 3;
  return (
    <div className={`cv poster ${f.id}`} style={{ background: t.bg, color: t.fg }}>
      <i className="deco" style={{ background: t.tiles[0], right: -34, top: sq ? 130 : 210 - lift, rotate: "-10deg" }} />
      {twoTiles && <i className="deco" style={{ background: t.tiles[1], right: 40, top: sq ? 196 : 300 - lift, width: 54, height: 54, rotate: "12deg" }} />}
      <div className="row label"><span>SEC A BOYS · 2026</span><span>#{p.roll.slice(-2)}</span></div>
      <FitText className="display nm" size={sq ? "70px" : "88px"} style={{ marginTop: sq ? 18 : 34 }}>{p.name}</FitText>
      <div className="stk label" style={{ background: INK, color: t.accent }}>{p.archetype.title}{p.archetype.bangla && <small>{p.archetype.bangla}</small>}</div>
      {!sq && p.archetype.line && <div className="sub">{p.archetype.line}</div>}
      <div className="grow" />
      <div className="big3">
        <div><b>{fmt(p.messages)}</b><span>{s1(p.messages, "message", "messages")} · {rankLine(p)}</span></div>
        <div><b>{p.active_days}</b><span>{s1(p.active_days, "day active", "days active")}</span></div>
        {!sq && <div><b>{fmt(p.reactions_received)}</b><span>{s1(p.reactions_received, "reaction received", "reactions received")}</span></div>}
      </div>
      {!sq && aw.length > 0 && (
        <div className="aws">{aw.map((a) => <span key={a.title} style={{ background: INK, color: t.accent }}>#{a.place} {a.title}</span>)}</div>
      )}
      <div className="row label foot"><span>RUET CSE 23 · SEC A BOYS</span><span className="sig">{p.signature?.emoji}</span></div>
    </div>
  );
}

function Bento({ p, f, t }: CardProps) {
  const sq = f.id === "square";
  const a = topAward(p);
  const tile = (i: number): CSSProperties => ({ background: t.tiles[i % t.tiles.length], color: [INK, COBALT, "#006D32", "#0E4429"].includes(t.tiles[i % t.tiles.length]) ? PAPER : INK });
  return (
    <div className={`cv bento ${f.id}`} style={{ background: t.bg, color: t.fg }}>
      <div className="row label" style={{ padding: "0 4px" }}><span>SEC A BOYS · 2026</span><span>Roll {p.roll}</span></div>
      <div className="bg">
        <div className="tl span2" style={tile(0)}>
          <FitText className="display nm" size="58px" lines={1}>{p.name}</FitText>
          <div className="label" style={{ marginTop: 8, opacity: 0.85 }}>{p.archetype.title}</div>
        </div>
        <div className="tl" style={tile(1)}><span className="label">Messages</span><b>{fmt(p.messages)}</b><small>{rankLine(p)}</small></div>
        <div className="tl emo" style={tile(2)}><span className="label">Signature</span><b>{p.signature?.emoji ?? "-"}</b></div>
        <div className="tl" style={tile(3)}><span className="label">Active days</span><b>{p.active_days}</b><small>{p.peak_hour === null ? "quiet year" : `peak ${hourLabel(p.peak_hour)}`}</small></div>
        <div className="tl" style={tile(4)}><span className="label">Reactions</span><b>{fmt(p.reactions_received)}</b><small>received</small></div>
        {!sq && (
          <>
            <div className="tl span2 duo" style={tile(5)}>
              <div><span className="label">#1 fan</span><b>{p.fan?.name ?? "-"}</b></div>
              <div><span className="label">Chat bestie</span><b>{p.bestie?.name ?? "-"}</b></div>
            </div>
            <div className="tl span2" style={tile(0)}>
              <span className="label">{a ? `${placeText(a.place)} place` : "Best month"}</span>
              <b style={{ fontSize: 26 }}>{a ? a.title : p.best_month ? MONTHS_LONG[p.best_month - 1] : "-"}</b>
            </div>
          </>
        )}
      </div>
      <div className="row label" style={{ padding: "0 4px", opacity: 0.7 }}><span>RUET CSE 23 · SEC A BOYS</span></div>
    </div>
  );
}

export const STYLES: Style[] = [
  {
    id: "poster", label: "Poster", Card: Poster, themes: [
      { name: "Lime", bg: LIME, fg: INK, accent: LIME, tiles: [PINK, COBALT] },
      { name: "Hot pink", bg: PINK, fg: INK, accent: PINK, tiles: [LIME, COBALT] },
      { name: "Cobalt", bg: COBALT, fg: PAPER, accent: LIME, tiles: [LIME, PINK] },
    ],
  },
  {
    id: "bento", label: "Bento", Card: Bento, themes: [
      { name: "Festival on ink", bg: INK, fg: PAPER, accent: LIME, tiles: [LIME, PINK, PAPER, TANG, LILAC, COBALT] },
      { name: "Festival on paper", bg: PAPER, fg: INK, accent: INK, tiles: [COBALT, LIME, PINK, GREEN, TANG, LILAC] },
      { name: "Chat greens", bg: "#0E1A12", fg: PAPER, accent: GREEN, tiles: [GREEN, "#9BE9A8", PAPER, "#26A641", "#40C463", "#006D32"] },
    ],
  },
];

export const ShareCard = forwardRef<HTMLDivElement, { p: Person; style: number; theme: number; format: Format }>(function ShareCard({ p, style, theme, format }, ref) {
  const st = STYLES[style];
  const Card = st.Card;
  return (
    <div ref={ref} className="cv-root" style={{ width: format.w, height: format.h }}>
      <Card p={p} f={format} t={st.themes[theme % st.themes.length]} />
    </div>
  );
});

/* snapdom draws the card; it keeps the fonts it embedded between saves, so only the first save pays
   for them. Loaded once the studio is on screen, so the first tap on Save doesn't wait for it. */
const loadSnapdom = () => import("@zumer/snapdom");
async function renderPng(el: HTMLElement) {
  const { snapdom } = await loadSnapdom();
  // 360 px card at 3x = 1080 px wide. dpr 1, or a 3x phone screen would multiply it again.
  const blob = await snapdom.toBlob(el, { scale: 1080 / 360, dpr: 1, format: "png", embedFonts: true });
  if (!blob) throw new Error("Could not draw the card.");
  return blob;
}

/** Scales a fixed-size card to fit its box (transform, so the export is not affected). */
function Fit({ w, h, children, max = 1, layoutId, hidden }: { w: number; h: number; children: ReactNode; max?: number; layoutId?: string; hidden?: boolean }) {
  const box = useRef<HTMLDivElement>(null);
  const [s, setS] = useState(0.5);
  useLayoutEffect(() => {
    const el = box.current;
    if (!el) return;
    // Layout size, not getBoundingClientRect: that includes transforms, and a card measured while
    // shrunk in the carousel's "next" position would keep the small size once it is on top.
    const ro = new ResizeObserver(() => {
      setS(Math.max(0.2, Math.min(max, el.clientWidth / w, el.clientHeight / h)));
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, [w, h, max]);
  return (
    <div ref={box} className="fit">
      <CardBox w={w} h={h} s={s} layoutId={layoutId} hidden={hidden}>{children}</CardBox>
    </div>
  );
}

/** The card drawn at scale `s`. With a layoutId it is a shared element: the same id in the card
 *  viewer makes Motion grow the card out of this box and shrink it back, like the gallery's photos.
 *  The radius and shadow are inline so Motion keeps them true while it scales the box. */
function CardBox({ w, h, s, layoutId, hidden, children }: { w: number; h: number; s: number; layoutId?: string; hidden?: boolean; children: ReactNode }) {
  const style: CSSProperties = { width: w * s, height: h * s, position: "relative", borderRadius: 14 * s, overflow: "hidden", boxShadow: "0 0 0 1px rgba(255,255,255,.16), 0 18px 50px rgba(0,0,0,.35)" };
  // While the viewer has it, a same-sized blank holds the card's place (as the gallery's spacer does).
  if (hidden) return <div style={{ width: w * s, height: h * s }} />;
  return (
    <motion.div layoutId={layoutId} transition={GROW} style={style}>
      <div style={{ width: w, height: h, transform: `scale(${s})`, transformOrigin: "0 0", position: "absolute", left: 0, top: 0 }}>{children}</div>
    </motion.div>
  );
}

/** Full-screen card viewer for the story's card slide, built like the gallery's lightbox. */
function CardViewer({ id, w, h, onClose, children }: { id: string; w: number; h: number; onClose: () => void; children: ReactNode }) {
  const close = useRef<HTMLButtonElement>(null);
  // Sized from the window up front, so Motion measures the final box on the first frame.
  const fit = () => Math.min((window.innerWidth - 32) / w, (window.innerHeight - 68 - 40) / h);
  const [s, setS] = useState(fit);
  useEffect(() => {
    close.current?.focus({ preventScroll: true });
    const k = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    const r = () => setS(fit());
    window.addEventListener("keydown", k);
    window.addEventListener("resize", r);
    return () => { window.removeEventListener("keydown", k); window.removeEventListener("resize", r); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [onClose]);
  const fade = { initial: { opacity: 0 }, animate: { opacity: 1 }, exit: { opacity: 0 }, transition: { duration: 0.22 } };
  return createPortal(
    <div className="lightbox cardview" data-no-nav role="dialog" aria-modal="true" aria-label="Card">
      <motion.div className="lbbg" {...fade} onClick={onClose} />
      <motion.button ref={close} className="lbclose" aria-label="Close" onClick={onClose} {...fade}><CloseIcon size={16} /></motion.button>
      <div className="media" onClick={onClose}>
        <CardBox w={w} h={h} s={s} layoutId={id}>{children}</CardBox>
      </div>
    </div>,
    document.body,
  );
}

/*
 * The story's card slide scrolls through the class: your card in the middle of a long virtual
 * strip, then every classmate once, in an order shuffled fresh on each visit, then you again, round
 * and round (swiping up walks the same loop backwards). So scrolling reaches everyone, and swiping
 * back shows the same card again; Swiper's Virtual module keeps only a few in the DOM.
 */
// 1000 swipes either way: endless in practice, and small enough for the browser to lay out
// (offsets in the tens of millions of px break).
const SPAN = 2000, HOME = SPAN / 2;
function shuffled<T>(list: T[]): T[] {
  const a = [...list];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/* Feed scaling: a card shrinks the further it sits from the middle, so the neighbours peeking in
   above and below read as "next", and a card grows to full size as it arrives. */
const PEEK_SCALE = 0.84;
const RAIL_ROOM = 12;
/** Taps right of this fraction of the strip go to the next card. */
const NEXT_ZONE = 0.66;
function scaleByDistance(sw: SwiperT) {
  sw.slides.forEach((el) => {
    const pr = (el as HTMLElement & { progress: number }).progress;
    const d = Math.min(1, Math.abs(pr));
    const inner = el.firstElementChild as HTMLElement | null;
    if (!inner) return;
    // Shrink towards the middle card (top edge for the card below, bottom edge for the one above),
    // so the neighbours stay close instead of drifting away as they shrink.
    inner.style.transformOrigin = pr < 0 ? "50% 0" : "50% 100%";
    inner.style.transform = `scale(${1 - (1 - PEEK_SCALE) * d})`;
  });
}
function easeScale(sw: SwiperT, ms: number) {
  sw.slides.forEach((el) => {
    const inner = el.firstElementChild as HTMLElement | null;
    if (inner) inner.style.transitionDuration = `${ms}ms`;
  });
}

const PosterIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden><rect x="5" y="2.5" width="14" height="19" rx="2.5" stroke="currentColor" strokeWidth="2.2" /><path d="M8.5 8h7M8.5 12h4.5" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" /></svg>
);
const BentoIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden><rect x="3" y="3" width="8" height="10" rx="2" stroke="currentColor" strokeWidth="2.2" /><rect x="13" y="3" width="8" height="6" rx="2" stroke="currentColor" strokeWidth="2.2" /><rect x="3" y="15" width="8" height="6" rx="2" stroke="currentColor" strokeWidth="2.2" /><rect x="13" y="11" width="8" height="10" rx="2" stroke="currentColor" strokeWidth="2.2" /></svg>
);
const ShareIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden><path d="M12 15V3m0 0L7.5 7.5M12 3l4.5 4.5M5 12v7a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-7" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" /></svg>
);

/** Card picker + export. `compact` is the last story slide; the full one is the See more page. */
export function CardStudio({ p, compact, extra, people }: {
  p: Person; compact?: boolean; extra?: ReactNode | ((cur: Person) => ReactNode);
  /** Story only: the class, for the swipe-through carousel. */
  people?: Person[];
}) {
  const [style, setStyle] = useState(0);
  const [theme, setTheme] = useState(0);
  const [busy, setBusy] = useState<"" | "share" | "save">("");
  const [msg, setMsg] = useState("");
  const ref = useRef<HTMLDivElement>(null);
  const strip = useRef<HTMLDivElement>(null);
  const format = FORMATS[0]; // Story only: the square size was removed at the admin's request
  const st = STYLES[style];
  // you, then the class in a random order; position i walks this ring from HOME
  // (keyed on the roll and class size: the story passes a fresh people array on every render)
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const ring = useMemo(() => [p, ...shuffled(people?.filter((x) => x.roll !== p.roll) ?? [])], [p.roll, people?.length]);
  const carousel = !!compact && ring.length > 1;
  const at = (i: number) => ring[(((i - HOME) % ring.length) + ring.length) % ring.length];
  const [pos, setPos] = useState(HOME);
  // The card open in the full-screen viewer (story feed only): its slot index, or null.
  const [open, setOpen] = useState<number | null>(null);
  // Feed: size each slot to the card's height (the card is often limited by the strip's width), so
  // the neighbours above and below always peek in by the same amount.
  const [spv, setSpv] = useState(1.32);
  // The middle card's on-screen size, so the side rail can sit on top of its lower right corner.
  const [cardBox, setCardBox] = useState({ w: 0, h: 0 });
  useLayoutEffect(() => {
    const el = strip.current;
    if (!el) return;
    const ro = new ResizeObserver(() => {
      const w = el.clientWidth, h = el.clientHeight;
      if (!w || !h) return;
      // Leave room on both sides for the rail, which straddles the card's right edge.
      const cardH = Math.min((w - RAIL_ROOM * 2) * (format.h / format.w), h * 0.78);
      setSpv(Math.max(1.2, h / (cardH + 8)));
      setCardBox({ w: cardH * (format.w / format.h), h: cardH });
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, [carousel, format.w, format.h]);
  // A new slot size moves every slide; re-measure and re-scale once Swiper has taken it.
  const sw = useRef<SwiperT | null>(null);
  useEffect(() => {
    const x = sw.current;
    if (!x || x.destroyed) return;
    x.update();
    x.updateProgress();
    scaleByDistance(x);
  }, [spv]);
  const cur = carousel ? at(pos) : p;
  const fileName = `sec-a-boys-wrapped-${cur.roll}-${st.id}.png`;
  // The card on screen: in the carousel that is the active slide's card, not the first one rendered.
  const card = () => (carousel ? strip.current?.querySelector<HTMLElement>(".swiper-slide-active .cv-root") : ref.current) ?? null;
  useEffect(() => { loadSnapdom().catch(() => {}); }, []);
  const [canShare, setCanShare] = useState(false);
  useEffect(() => {
    try {
      const f = new File([new Blob([], { type: "image/png" })], "x.png", { type: "image/png" });
      setCanShare(typeof navigator.share === "function" && !!navigator.canShare?.({ files: [f] }));
    } catch { setCanShare(false); }
  }, []);
  useEffect(() => { if (msg) { const t = setTimeout(() => setMsg(""), 2600); return () => clearTimeout(t); } }, [msg]);

  const save = async () => {
    const el = card();
    if (!el || busy) return;
    setBusy("save");
    try {
      const blob = await renderPng(el);
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url; a.download = fileName; document.body.appendChild(a); a.click(); a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 4000);
      setMsg("Saved. Post it before someone else does.");
    } catch { setMsg("Could not save the card. Try again."); }
    finally { setBusy(""); }
  };
  const share = async () => {
    const el = card();
    if (!el || busy) return;
    setBusy("share");
    try {
      const blob = await renderPng(el);
      await navigator.share({ files: [new File([blob], fileName, { type: "image/png" })], text: "My SEC A BOYS Wrapped 2026" });
    } catch (e) {
      if ((e as Error)?.name !== "AbortError") setMsg("Sharing did not work. Use Save instead.");
    } finally { setBusy(""); }
  };

  const swatch = (t: Theme) => `linear-gradient(135deg, ${t.bg} 50%, ${t.tiles[0] ?? t.accent} 50%)`;
  const more = typeof extra === "function" ? extra(cur) : extra;

  if (carousel) {
    // Cards cycle through the style's colour themes by position, so the neighbours above and below
    // are always a different colour; the colour button shifts the whole cycle by one.
    const n = st.themes.length;
    const themeAt = (i: number) => (((theme + i - HOME) % n) + n) % n;
    const th = st.themes[themeAt(pos)];
    return (
      <div className="studio compact" data-no-nav data-swipe-x style={{ "--cw": `${cardBox.w}px`, "--ch": `${cardBox.h}px` } as CSSProperties}>
        <div className="cstrip" ref={strip}>
          {/* A vertical feed: the card in the middle full size, the ones above and below peeking in
              smaller. A card grows to full size as it reaches the middle. */}
          <Swiper modules={[Virtual, Mousewheel]} direction="vertical" virtual={{ addSlidesBefore: 2, addSlidesAfter: 2 }} initialSlide={HOME}
            slidesPerView={spv} centeredSlides spaceBetween={8} watchSlidesProgress
            mousewheel={{ forceToAxis: true, thresholdDelta: 12 }} grabCursor
            onProgress={scaleByDistance} onSetTranslate={scaleByDistance} onSwiper={(x: SwiperT) => { sw.current = x; }} onAfterInit={scaleByDistance} onUpdate={scaleByDistance} onResize={scaleByDistance} onVirtualUpdate={scaleByDistance} onSetTransition={easeScale}
            onSlideChange={(sw: SwiperT) => setPos(sw.activeIndex)} className="cswiper">
            {Array.from({ length: SPAN }, (_, i) => (
              <SwiperSlide key={i} virtualIndex={i}>
                {/* A tap on the right side moves to the next card, like the story's tap-right; a tap
                    anywhere else on the middle card opens the viewer. Plain clicks: Swiper's own click
                    event doesn't fire for touch taps on phones, but it does cancel the click that ends a
                    swipe, so a swipe never does either. */}
                <div className="cscale" onClick={(e) => {
                  const x = sw.current, box = strip.current?.getBoundingClientRect();
                  if (!x || x.allowClick === false || !box) return;
                  if (e.clientX > box.left + box.width * NEXT_ZONE) x.slideNext();
                  else if (i === x.activeIndex) setOpen(i);
                }}><Fit w={format.w} h={format.h} layoutId={`card-${i}`} hidden={open === i}><ShareCard p={at(i)} style={style} theme={themeAt(i)} format={format} /></Fit></div>
              </SwiperSlide>
            ))}
          </Swiper>
          <AnimatePresence>
            {open !== null && (
              <CardViewer key={open} id={`card-${open}`} w={format.w} h={format.h} onClose={() => setOpen(null)}>
                <ShareCard p={at(open)} style={style} theme={themeAt(open)} format={format} />
              </CardViewer>
            )}
          </AnimatePresence>
          <div className="smsg" role="status">{msg}</div>
        </div>
        {/* Side rail, like a short-video app: straddles the middle card's right edge, lower half;
            each button cycles or acts on that card. */}
        <div className="rail">
          <button className="rbtn" onClick={() => { setStyle((style + 1) % STYLES.length); setTheme(0); }} aria-label={`Card style: ${st.label}. Tap for the next style`}>
            <span className="rico">{st.id === "bento" ? <BentoIcon /> : <PosterIcon />}</span>
            <span className="rlab">{st.label}</span>
          </button>
          <button className="rbtn" onClick={() => setTheme((theme + 1) % st.themes.length)} aria-label={`Colours: ${th.name}. Tap for the next colours`}>
            <span className="rico swatch" style={{ background: swatch(th) }} />
            <span className="rlab">Colour</span>
          </button>
          {canShare && (
            <button className="rbtn" onClick={share} disabled={!!busy} aria-label="Share card">
              <span className="rico"><ShareIcon /></span>
              <span className="rlab">{busy === "share" ? "…" : "Share"}</span>
            </button>
          )}
          <button className="rbtn" onClick={save} disabled={!!busy} aria-label="Save image">
            <span className="rico"><Arrow dir="down" /></span>
            <span className="rlab">{busy === "save" ? "Saving" : "Save"}</span>
          </button>
          {more}
        </div>
      </div>
    );
  }

  return (
    <div className="studio" data-no-nav>
      <Fit w={format.w} h={format.h}>
        <ShareCard ref={ref} p={p} style={style} theme={theme} format={format} />
      </Fit>
      <div className="ctl">
        <div className="seg" role="tablist" aria-label="Card style">
          {STYLES.map((s, i) => (
            <button key={s.id} role="tab" aria-selected={i === style} className={i === style ? "on" : ""} onClick={() => { setStyle(i); setTheme(0); }}>{s.label}</button>
          ))}
        </div>
        <div className="swatches" role="radiogroup" aria-label="Card colours">
          {st.themes.map((t, i) => (
            <button key={t.name} role="radio" aria-checked={i === theme} aria-label={t.name} title={t.name} className={i === theme ? "on" : ""}
              onClick={() => setTheme(i)} style={{ background: swatch(t) }} />
          ))}
          {!compact && <span className="label tname">{st.themes[theme].name}</span>}
        </div>
      </div>
      <div className="acts">
        {canShare && <button className="btn lime" onClick={share} disabled={!!busy}>{busy === "share" ? "Preparing…" : "Share card"}</button>}
        <button className={`btn ${canShare ? "ghost" : "lime"}`} onClick={save} disabled={!!busy}>{busy === "save" ? "Saving…" : <>Save image <Arrow dir="down" /></>}</button>
        {more}
      </div>
      <div className="smsg" role="status">{msg}</div>
    </div>
  );
}
