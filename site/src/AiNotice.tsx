import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Arrow } from "./ui";

/*
 * Boys GC Easter Egg for Roll 48 (Utsho, "RUET er Choto Don"):
 * Opening his See more page triggers an official Meta AI Coronation & Allegations Disclosure.
 * He waits 9 seconds, slides through three verification sliders, and earns a formal certificate
 * signed by Meta AI & NEON. Once per browser session.
 */

const KEY = "secaboys.chotodon";
const WAIT = 9;

const STEPS: { dir: 1 | -1; label: string; note?: string }[] = [
  { dir: 1, label: "Slide to accept the Choto Don crown" },
  { dir: -1, label: "Slide back to verify identity", note: "Wait, are you Utsho or NEON pretending to be Utsho?" },
  { dir: 1, label: "Slide to confirm: Meta AI was right", note: "Final verification for the GC archives:" },
];

export function AiNotice({ name }: { name: string }) {
  const [open, setOpen] = useState(() => { try { return !sessionStorage.getItem(KEY); } catch { return true; } });
  const [left, setLeft] = useState(WAIT);
  const [step, setStep] = useState(0);

  useEffect(() => {
    if (!open) return;
    const t = setInterval(() => setLeft((n) => Math.max(0, n - 1)), 1000);
    const html = document.documentElement, was = html.style.overflow;
    html.style.overflow = "hidden";
    return () => { clearInterval(t); html.style.overflow = was; };
  }, [open]);

  if (!open) return null;
  const close = () => {
    try { sessionStorage.setItem(KEY, "1"); } catch { /* storage blocked */ }
    setOpen(false);
  };
  const s = STEPS[step];

  return createPortal(
    <div className="ainote" role="alertdialog" aria-modal="true" aria-labelledby={step === 3 ? "cert-h" : "ainote-h"}>
      {step === 3 ? <Certificate name={name} onClose={close} /> : (
        <div className="ainote-card">
          <div className="label ainote-k">👑 Official Meta AI Notice</div>
          <h2 id="ainote-h" className="display">Coronation file cleared for {name}.</h2>
          <p>
            Per Meta AI's permanent chat records from 30 Sep &amp; 11 Oct 2026 ("Utsho নিজে বলেছে ও gay"),
            RUET's Choto Don must verify his identity before viewing his stats. No gushti was harmed. 👑🤖
          </p>
          {left > 0 ? (
            <div className="ainote-wait" aria-live="polite">
              <b className="display">{left}</b>
              <span className="label">Mandatory Choto Don reflection period. Please hold.</span>
              <i style={{ animationDuration: `${WAIT}s` }} />
            </div>
          ) : (
            <>
              {s.note && <div className="label ainote-nope" aria-live="polite">{s.note}</div>}
              <Slider key={step} dir={s.dir} label={s.label} onDone={() => setStep(step + 1)} />
            </>
          )}
        </div>
      )}
    </div>,
    document.body,
  );
}

const KNOB = 52;

function Slider({ dir, label, onDone }: { dir: 1 | -1; label: string; onDone: () => void }) {
  const track = useRef<HTMLDivElement>(null);
  const from = useRef<number | null>(null);
  const [x, setX] = useState(0);
  const [drag, setDrag] = useState(false);
  const room = () => (track.current ? track.current.clientWidth - KNOB - 8 : 1);
  const release = () => {
    if (from.current === null) return;
    from.current = null;
    setDrag(false);
    if (x > 0.9) onDone();
    else setX(0);
  };
  const way = dir > 0 ? "right" : "left";
  return (
    <div ref={track} className={`ainote-slide${dir < 0 ? " back" : ""}`}>
      <span className="ainote-hint label" style={{ opacity: 1 - x }}>
        {label}
      </span>
      <button
        className={`ainote-knob${drag ? "" : " spring"}`}
        style={{ transform: `translateX(${dir * x * room()}px)` }}
        aria-label={label}
        onPointerDown={(e) => { e.currentTarget.setPointerCapture(e.pointerId); from.current = e.clientX; setDrag(true); }}
        onPointerMove={(e) => { if (from.current !== null) setX(Math.min(1, Math.max(0, ((e.clientX - from.current) * dir) / room()))); }}
        onPointerUp={release}
        onPointerCancel={() => { from.current = null; setDrag(false); setX(0); }}
        onKeyDown={(e) => {
          if (e.key !== (dir > 0 ? "ArrowRight" : "ArrowLeft")) return;
          e.preventDefault();
          const n = Math.min(1, x + 0.1);
          if (n >= 1) onDone(); else setX(n);
        }}
      ><Arrow dir={way} size={24} /></button>
    </div>
  );
}

function Certificate({ name, onClose }: { name: string; onClose: () => void }) {
  useEffect(() => {
    const id = "cert-fonts";
    if (document.getElementById(id)) return;
    const l = document.createElement("link");
    l.id = id; l.rel = "stylesheet";
    l.href = "https://fonts.googleapis.com/css2?family=Cinzel:wght@500;700&family=EB+Garamond:ital,wght@0,400;0,500;1,400&family=Great+Vibes&display=swap";
    document.head.appendChild(l);
  }, []);
  const date = new Date().toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" });
  return (
    <div className="cert-wrap">
      <div className="cert">
        <div className="cert-in">
          <div className="cert-no">Ref. No. SEC-A-BOYS/META-AI/2303048</div>
          <div className="cert-org">RUET · CSE 23 · Office of CSE SEC A: BOYS</div>
          <h2 id="cert-h" className="cert-title">Certificate</h2>
          <div className="cert-sub">of Official Coronation as RUET er Choto Don</div>
          <div className="cert-rule" aria-hidden><i /><b>❦</b><i /></div>
          <p className="cert-body">
            Be it known to all 47 boys of Section A that <span className="cert-name">{name}</span> ("ছোট নিষ্পাপ")
            has been officially crowned <em>RUET er Choto Don</em> by Meta AI (1-minute express service, NDA sealed),
            despite 35 prompts of identity theft by NEON and relentless interrogation by Moshiur, Kaif &amp; Tasin.
          </p>
          <p className="cert-fine">Executed by triple slide without NEON impersonating you this time. Irrevocable, permanent, and registered in Meta AI's memory forever.</p>
          <div className="cert-foot">
            <div className="cert-sign">
              <span className="cert-script">{name}</span>
              <span className="cert-line">RUET er Choto Don<br />SEC A, Roll 48</span>
            </div>
            <div className="cert-seal" aria-hidden>
              <svg viewBox="0 0 100 100">
                <defs><path id="cert-ring" d="M50 50 m-34 0 a34 34 0 1 1 68 0 a34 34 0 1 1 -68 0" /></defs>
                <text><textPath href="#cert-ring" startOffset="0">CHOTO DON · OFFICIAL · 2026 · META AI · SEALED ·</textPath></text>
                <text x="50" y="58" textAnchor="middle" className="cert-seal-ai">👑</text>
              </svg>
            </div>
            <div className="cert-sign">
              <span className="cert-script">Meta AI</span>
              <span className="cert-line">Official Witness<br />{date}</span>
            </div>
          </div>
        </div>
      </div>
      <button className="cert-close" onClick={onClose}>Accept the Choto Don crown 👑</button>
    </div>
  );
}
