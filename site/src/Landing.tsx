import { useMemo, useState } from "react";
import type { Site } from "./data";
import { MONTHS_LONG, fmt, hourLabel, hourSeries, monthSeries, seenRoll } from "./data";
import { Arrow } from "./ui";

export function Logo() {
  return (
    <a href="#/" className="logo"><i>A</i>SEC A BOYS <small>2026</small></a>
  );
}

function Heat({ daily }: { daily: Record<string, number> }) {
  const cells = useMemo(() => {
    const start = new Date("2026-01-01T00:00:00");
    const out: number[] = Array(start.getDay()).fill(-1);
    for (let d = new Date(start); d.getFullYear() === 2026; d.setDate(d.getDate() + 1)) {
      const k = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
      out.push(daily[k] ?? 0);
    }
    return out;
  }, [daily]);
  const lvl = (v: number) => (v <= 0 ? "" : v < 10 ? "l1" : v < 30 ? "l2" : v < 80 ? "l3" : "l4");
  return (
    <div className="heat" aria-label="Messages per day in 2026" role="img">
      {cells.map((v, i) => <i key={i} className={lvl(v)} style={v < 0 ? { visibility: "hidden" } : undefined} title={v >= 0 ? `${v} messages` : undefined} />)}
    </div>
  );
}

/** Home: no roll box. Everyone watches the class story first; the roll is asked at the end. */
export function Landing({ site }: { site: Site }) {
  const g = site.group;
  const names = useMemo(() => Object.values(site.people).filter((p) => p.messages > 0).map((p) => p.name).sort(), [site]);
  const hs = hourSeries(g.hours);
  const peak = hs.indexOf(Math.max(...hs));
  const ms = monthSeries(g.months);
  const best = ms.reduce((a, b, i) => (b.value > ms[a].value ? i : a), 0);
  // Skip the class story: straight to your card if this browser has seen it, else to the roll box.
  const [seen] = useState(() => { const r = seenRoll.get(); return r && site.people[r] ? r : null; });
  const skipTo = seen ? `#/story/${seen}/p-card` : "#/story/your-turn";
  const cards = [
    { bg: "var(--cobalt)", fg: "var(--paper)", k: "Awards", v: `${site.awards.length}`, s: "nobody voted, the data decided" },
    { bg: "var(--tangerine)", fg: "var(--ink)", k: "Loudest month", v: MONTHS_LONG[best].slice(0, 3), s: `${fmt(ms[best].value)} messages` },
    { bg: "var(--ink)", fg: "var(--lime)", k: "Peak hour", v: hourLabel(peak).replace(" ", ""), s: "when the boys come alive" },
    { bg: "var(--pink)", fg: "var(--ink)", k: "Messages", v: fmt(g.totals.messages), s: "and some unsent" },
  ];
  return (
    <div className="page landing">
      <div className="wrap nav"><Logo /><a href="#/story" className="navcta label">Play <Arrow size={14} /></a></div>
      <main className="wrap lhero">
        <div className="lcopy">
          <div className="label kicker">{site.group_name} · {site.range}</div>
          <h1 className="display">One year.<br />Zero filter.</h1>
          <p className="lead">Every savage roast, <b>@Meta AI</b> interrogation, gay allegation and 2 AM meltdown from 2026, packed into one story. Your own card waits at the end.</p>
          <div className="lctas">
            <a href="#/story" className="btn big">Unwrap 2026 <Arrow /></a>
            <a href={skipTo} className="btn ghost big2">Skip to my card</a>
          </div>
          <div className="label hint">Takes about 4 minutes · tap to skip</div>
        </div>
        <a href="#/story" className="fan" aria-label="Play the class story">
          {cards.map((c, i) => (
            <div key={c.k} className={`mini m${i}`} style={{ background: c.bg, color: c.fg }}>
              <div className="bars"><i /><i /><i /><i /></div>
              <div className="label">{c.k}</div>
              <div className="display v">{c.v}</div>
              <div className="body s">{c.s}</div>
            </div>
          ))}
          {/* A round play button on desktop; on phones the fan comes first and the main button sits below
              the fold, so this one carries the full label. */}
          <span className="play" aria-hidden><span className="playlab">Unwrap 2026</span><Arrow size={26} /></span>
        </a>
      </main>
      <section className="lstats wrap">
        <div><b className="display">{fmt(g.totals.messages)}</b><span>messages sent (and some unsent)</span></div>
        <div><b className="display">{fmt(g.totals.reactions)}</b><span>reactions tapped</span></div>
        <div><b className="display">{g.days_active}</b><span>days the chat refused to stay quiet</span></div>
      </section>
      <section className="band">
        <div className="wrap">
          <div className="label" style={{ color: "var(--lime)" }}>Every day of 2026</div>
          <p className="sub">One square per day. The brighter it is, the louder we were.</p>
          <Heat daily={g.daily} />
        </div>
        <div className="names" aria-hidden>{[...names, ...names].map((n, i) => <span key={i}>{n}</span>)}</div>
      </section>
      <footer className="wrap footer">
        Data from CSE SEC A: BOYS, {site.range}.
      </footer>
    </div>
  );
}
