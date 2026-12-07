import { useEffect, useState } from "react";
import { loadSite, parseRoll, type Site } from "./data";
import { Landing } from "./Landing";
import { Story } from "./Story";
import { MePage } from "./MePage";

function useHash() {
  const [h, setH] = useState(location.hash);
  useEffect(() => {
    const f = () => setH(location.hash);
    window.addEventListener("hashchange", f);
    return () => window.removeEventListener("hashchange", f);
  }, []);
  return h;
}

/**
 * The whole site is one React island; routes are hash-based so any static host works:
 * #/story, #/story/<slide>, #/story/<roll>, #/story/<roll>/<slide>, #/me/<roll>.
 * A roll in the address can be short, like the search box takes it (43, 043 or 2303043); the
 * address is then rewritten to the full roll.
 */
export default function App() {
  const [site, setSite] = useState<Site | null>(null);
  const [err, setErr] = useState("");
  const hash = useHash();
  useEffect(() => { loadSite().then(setSite, (e) => setErr(String(e))); }, []);
  const story = hash.match(/^#\/story(?:\/(\d+))?(?:\/([\w-]+))?/);
  const me = hash.match(/^#\/me\/(\d+)/);
  const raw = story?.[1] ?? me?.[1];
  const roll = raw ? parseRoll(raw) ?? raw : null; // an unknown roll stays as typed, for the "no card" page
  useEffect(() => {
    if (raw && roll && roll !== raw) history.replaceState(null, "", hash.replace(`/${raw}`, `/${roll}`));
  }, [hash, raw, roll]);
  if (err) return <p style={{ padding: 24 }}>{err}</p>;
  if (!site) return <div className="stage"><div className="label" style={{ color: "#F6F4EE" }}>Loading SEC A BOYS…</div></div>;
  if (story) return <Story key={roll ?? "class"} site={site} initialRoll={roll} initialSlide={story[2] ?? null} />;
  if (me && roll) return <MePage key={roll} site={site} roll={roll} />;
  return <Landing site={site} />;
}

