export type Media = { type: "image" | "video" | "sticker"; src: string; w?: number; h?: number };
export type Msg = {
  id: string;
  who: string;
  pid: string;
  t: string;
  text: string;
  reacts: [string, number][];
  n: number;
  media: Media[];
  reply?: { who: string; text: string; media?: Media };
  pair?: Msg[];
  why?: string;
  sys?: boolean;
};
export type Row = { pid: string; name: string; value: number };
export type Award = { key: string; title: string; line: string; unit: string; rows: Row[]; example: Msg | null };
export type Person = {
  pid: string;
  roll: string;
  name: string;
  cr: boolean;
  messages: number;
  rank: number;
  of: number;
  active_days: number;
  peak_hour: number | null;
  best_month: number | null;
  months: number[];
  reactions_received: number;
  reactions_given: number;
  top_received: [string, number][];
  signature: { emoji: string; share: number } | null;
  banger: Msg | null;
  top_messages: Msg[];
  fan: { name: string; count: number } | null;
  bestie: { name: string; to: number; from: number } | null;
  reaction_speed: number | null;
  bangla_share: number | null;
  stealth: { unsent: number; edited: number; bumps: number; everyone: number };
  vibe: { funny: number; helpful: number; savage: number; wholesome: number };
  larp: number;
  awards: { title: string; place: number }[];
  seconds: number;
  laughs: number;
  twin?: { name: string; match: number };
  opposite?: { name: string; match: number };
  archetype: { key: string; title: string; bangla: string; line: string };
};
export type Site = {
  title: string;
  group_name: string;
  range: string;
  group: {
    totals: { messages: number; text_messages: number; reactions: number; [k: string]: number };
    months: Record<string, number> | [string, number][];
    hours: Record<string, number> | number[];
    days_active: number;
    top_emoji: [string, number][];
    emoji_owners: { emoji: string; pid: string; name: string; share: number; count: number; total: number }[];
    busiest_days: { day: string; messages: number; people: number; leaders: string[]; top: Msg[] }[];
    seconding: { total: number; rows: Row[]; example: Msg | null };
    top_media: Msg[];
    /** Photos added by the admin, not from the chat; mixed into the gallery at random spots. */
    extra_media?: Msg[];
    vital_media: (Msg & { replies: number; after: number })[];
    wave: Msg[];
    larp: Msg[];
    meta_ai: {
      count: number;
      summons_neon: number;
      hero: string;
      victim: string;
      hero_msgs: Msg[];
      stream: Msg[];
    };
    quiz: { quote: Msg; options: { pid: string; name: string }[]; answer: string }[];
    daily: Record<string, number>;
  };
  awards: Award[];
  people: Record<string, Person>;
  avatars: Record<string, string>;
};

/** pid → profile photo path, filled by loadSite (a missing pid means no photo). */
export const AVATARS: Record<string, string> = {};

export async function loadSite(): Promise<Site> {
  const r = await fetch("data/site.json", { cache: "no-cache" });
  if (!r.ok) throw new Error("site.json missing: run `npm run data`");
  const s: Site = await r.json();
  Object.assign(AVATARS, s.avatars ?? {});
  preloadMedia(s);
  return s;
}

/** Media paths in the order the story reaches them, so the next slide's files are usually cached already. */
function mediaInStoryOrder(s: Site): string[] {
  const g = s.group;
  const found: string[] = ["intro-bg.webp"];
  const walk = (o: unknown) => {
    if (typeof o === "string") { if (o.startsWith("media/")) found.push(o); }
    else if (Array.isArray(o)) o.forEach(walk);
    else if (o && typeof o === "object") Object.values(o).forEach(walk);
  };
  [g.top_media, g.vital_media, g.extra_media, g.wave, g.meta_ai, g.larp, g.quiz].forEach(walk);
  found.push(...Object.values(s.avatars ?? {}));
  return [...new Set(found)];
}

/** Warm the HTTP cache in the background, a few files at a time, once the first screen has settled.
 *  Skipped when the visitor has asked to save data or is on a very slow connection. */
function preloadMedia(s: Site) {
  const net = (navigator as Navigator & { connection?: { saveData?: boolean; effectiveType?: string } }).connection;
  if (net?.saveData || /(^|-)2g$/.test(net?.effectiveType ?? "")) return;
  const queue = mediaInStoryOrder(s);
  const one = (src: string) =>
    src.endsWith(".mp4")
      ? fetch(src).then((r) => r.blob()).then(() => undefined, () => undefined)
      : new Promise<void>((done) => { const im = new Image(); im.onload = im.onerror = () => done(); im.src = src; });
  const lane = async () => { for (let src = queue.shift(); src; src = queue.shift()) await one(src); };
  const start = () => { for (let i = 0; i < 3; i++) lane(); };
  if ("requestIdleCallback" in window) requestIdleCallback(start, { timeout: 1500 });
  else setTimeout(start, 600);
}

/** Whether the visitor has moved between pages inside the site, so a Back button can step back
 *  instead of leaving (a page opened straight from a link has nothing of ours behind it). */
export const nav = { moved: false };
if (typeof window !== "undefined") window.addEventListener("hashchange", () => { nav.moved = true; });

/** The roll whose personal slides this browser has reached, so the home page can skip straight to
 *  that card. Storage can be blocked (private mode, previews), so every access is guarded. */
const SEEN_KEY = "secaboys.roll";
export const seenRoll = {
  get(): string | null { try { return localStorage.getItem(SEEN_KEY); } catch { return null; } },
  set(r: string) { try { localStorage.setItem(SEEN_KEY, r); } catch { /* storage blocked */ } },
  clear() { try { localStorage.removeItem(SEEN_KEY); } catch { /* storage blocked */ } },
};

/** "43", "043" and "2303043" all mean roll 2303043. */
export function parseRoll(input: string): string | null {
  const d = input.replace(/\D/g, "");
  if (!d) return null;
  if (d.length === 7 && d.startsWith("2303")) return d;
  if (d.length <= 3) {
    const n = parseInt(d, 10);
    if (n >= 1 && n <= 999) return "2303" + String(n).padStart(3, "0");
  }
  return null;
}

export const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
export const MONTHS_LONG = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

export function hourLabel(h: number | null): string {
  if (h === null) return "-";
  const s = h % 12 === 0 ? 12 : h % 12;
  return `${s} ${h < 12 ? "AM" : "PM"}`;
}

export function speedLabel(sec: number | null): string {
  if (sec === null) return "-";
  if (sec < 90) return `${Math.round(sec)} sec`;
  if (sec < 5400) return `${Math.round(sec / 60)} min`;
  return `${(sec / 3600).toFixed(1)} hr`;
}

export const fmt = (n: number) => n.toLocaleString("en-US");

/** Normalise the months/hours shapes stats.json may use into plain arrays. */
export function monthSeries(m: Site["group"]["months"]): { label: string; value: number }[] {
  const entries: [string, number][] = Array.isArray(m) ? m : Object.entries(m);
  const byMonth = new Map<number, number>();
  for (const [k, v] of entries) {
    const mm = parseInt(String(k).slice(-2), 10);
    if (String(k).startsWith("2026") || String(k).length <= 2) byMonth.set(mm, (byMonth.get(mm) || 0) + v);
  }
  return MONTHS.map((label, i) => ({ label, value: byMonth.get(i + 1) || 0 }));
}

export function hourSeries(h: Site["group"]["hours"]): number[] {
  if (Array.isArray(h)) return h;
  return Array.from({ length: 24 }, (_, i) => h[String(i)] || 0);
}
