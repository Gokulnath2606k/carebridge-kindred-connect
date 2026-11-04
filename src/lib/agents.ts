// SIMULATED multi-agent engine. Deterministic keyword logic — not a real LLM.
// Each agent is a pure function so real model-backed services can replace them later.
import { CATEGORIES, LOCATIONS, NGOS, VOLUNTEERS, distanceKm, type AssistRequest, type Category, type NGO, type Priority } from "./data";

export const AGENTS = [
  { key: "need", name: "Need Understanding Agent", desc: "Turns free-text requests into structured needs." },
  { key: "priority", name: "Priority Assessment Agent", desc: "Suggests urgency and flags cases for human review." },
  { key: "match", name: "NGO Matching Agent", desc: "Ranks verified NGOs by service, area and capacity." },
  { key: "resource", name: "Resource Coordination Agent", desc: "Proposes resources, volunteers and fallbacks." },
  { key: "impact", name: "Follow-up & Impact Agent", desc: "Tracks delivery, delays and outcomes." },
] as const;

const KEYWORDS: Record<Category, string[]> = {
  Food: ["food", "meal", "hungry", "ration", "eat", "rice", "saapadu", "உணவு", "khana"],
  Shelter: ["shelter", "house", "roof", "evicted", "stay", "hut", "homeless", "rent room"],
  Healthcare: ["medicine", "fever", "doctor", "hospital", "clinic", "sick", "health", "surgery", "pain"],
  Education: ["school", "fees", "books", "college", "study", "uniform", "education"],
  "Financial Support": ["money", "rent", "loan", "job", "wage", "grant", "salary", "debt"],
  "Emergency Assistance": ["flood", "fire", "accident", "emergency", "water entered", "collapsed", "urgent rescue"],
};

export interface NeedResult { category: Category; confidence: number; location: string | null; familySize: number | null; days: number | null; missing: string[]; language: string; }
export interface PriorityResult { priority: Priority; score: number; reasons: string[]; escalate: boolean; }
export interface Match { ngo: NGO; score: number; distance: number; reasons: string[]; }
export interface ResourcePlan { ngo: NGO | null; volunteer: (typeof VOLUNTEERS)[number] | null; notes: string[]; }

export function understandNeed(text: string, hintCategory?: Category, hintLocation?: string, hintFamily?: number): NeedResult {
  const t = text.toLowerCase();
  let best: Category = hintCategory ?? "Food"; let bestHits = 0;
  for (const c of CATEGORIES) {
    const hits = KEYWORDS[c].filter((k) => t.includes(k)).length;
    if (hits > bestHits) { best = c; bestHits = hits; }
  }
  const location = LOCATIONS.find((l) => t.includes(l.toLowerCase().replace(".", "")) || t.includes(l.toLowerCase())) ?? hintLocation ?? null;
  const fam = t.match(/(\d+)\s*(people|members|persons|kids|children)/);
  const days = t.match(/(\d+|two|three|four|five)\s*days?/);
  const wordNum: Record<string, number> = { two: 2, three: 3, four: 4, five: 5 };
  const familySize = fam ? Number(fam[1]) : hintFamily ?? null;
  const missing: string[] = [];
  if (!location) missing.push("Exact location");
  if (!familySize) missing.push("Family size");
  const language = /[\u0B80-\u0BFF]/.test(text) ? "Tamil" : /[\u0900-\u097F]/.test(text) ? "Hindi" : "English";
  return { category: best, confidence: bestHits ? Math.min(0.97, 0.7 + bestHits * 0.1) : 0.6, location, familySize, days: days ? Number(days[1]) || wordNum[days[1]] : null, missing, language };
}

export function assessPriority(text: string, need: NeedResult, dependents = 0): PriorityResult {
  const t = text.toLowerCase(); let score = 30; const reasons: string[] = [];
  if (need.category === "Emergency Assistance") { score += 40; reasons.push("Emergency situation described"); }
  if (need.category === "Food" && (need.days ?? 0) >= 2) { score += 35; reasons.push(`No food reported for ${need.days} days`); }
  if (/(child|baby|kids|pregnan|elderly|disabled)/.test(t) || dependents > 0) { score += 12; reasons.push("Vulnerable dependents involved"); }
  if (/(fever|bleeding|unconscious|chest pain|severe)/.test(t)) { score += 30; reasons.push("Possible medical risk"); }
  if (/(urgent|immediately|today|now)/.test(t)) { score += 10; reasons.push("Requester signals urgency"); }
  if (!reasons.length) reasons.push("No immediate risk indicators found");
  score = Math.min(100, score);
  const priority: Priority = score >= 85 ? "Critical" : score >= 60 ? "High" : score >= 40 ? "Medium" : "Low";
  return { priority, score, reasons, escalate: priority === "Critical" || priority === "High" };
}

export function matchNGOs(category: Category, location: string): Match[] {
  return NGOS.map((ngo) => {
    const reasons: string[] = []; let score = 0;
    if (ngo.services.includes(category)) { score += 45; reasons.push(`Provides ${category.toLowerCase()} services`); }
    else score += 5;
    const dist = distanceKm(location, ngo.base);
    if (ngo.areas.includes(location)) { score += 25; reasons.push(`Serves ${location}`); }
    else score += Math.max(0, 15 - dist);
    const avail = ngo.available / ngo.capacity;
    score += Math.round(avail * 20); reasons.push(ngo.available ? `${ngo.available} units of capacity free` : "No capacity right now");
    if (ngo.verified) { score += 8; reasons.push("Verified organisation"); } else reasons.push("Verification pending");
    score += ngo.responseHrs <= 4 ? 4 : 0;
    return { ngo, score: Math.min(98, Math.round(score)), distance: dist, reasons };
  }).sort((a, b) => b.score - a.score);
}

export function coordinate(matches: Match[], location: string): ResourcePlan {
  const ngo = matches.find((m) => m.ngo.available > 0 && m.ngo.verified)?.ngo ?? null;
  const vol = [...VOLUNTEERS].filter((v) => v.active).sort((a, b) => distanceKm(a.location, location) - distanceKm(b.location, location))[0] ?? null;
  const notes: string[] = [];
  const top = matches[0];
  if (top && top.ngo.available === 0) notes.push(`${top.ngo.name} is at capacity — routing to an alternative.`);
  if (ngo) notes.push(`Reserve 1 ${ngo.resources[0].name.toLowerCase()} from ${ngo.name}.`);
  if (vol) notes.push(`${vol.name} (${vol.skills.join(", ")}) is ${distanceKm(vol.location, location)} km away.`);
  notes.push("Awaiting human NGO approval before assignment.");
  return { ngo, volunteer: vol, notes };
}

// Simulated assistant over demo data
export function answerQuery(q: string, requests: AssistRequest[]): { title: string; lines: string[] } {
  const t = q.toLowerCase();
  const cat = CATEGORIES.find((c) => t.includes(c.toLowerCase().split(" ")[0]));
  const loc = LOCATIONS.find((l) => t.includes(l.toLowerCase())) ?? (t.includes("chennai") ? null : undefined);
  if (t.includes("48") || t.includes("waiting")) {
    const old = requests.filter((r) => r.status !== "Completed" && Date.now() - new Date(r.createdAt).getTime() > 48 * 3600_000);
    return { title: `${old.length} open cases waiting over 48 hours`, lines: old.slice(0, 8).map((r) => `${r.id} · ${r.category} · ${r.location} · ${r.status}`) };
  }
  if (t.includes("resource") || t.includes("available")) {
    const list = NGOS.filter((n) => (!cat || n.services.includes(cat)) && n.available > 0);
    return { title: `${list.length} NGOs with available ${cat?.toLowerCase() ?? ""} capacity`, lines: list.map((n) => `${n.name} · ${n.available}/${n.capacity} free · ${n.base}`) };
  }
  if (t.includes("summary") || t.includes("impact")) {
    const done = requests.filter((r) => r.status === "Completed");
    const people = done.reduce((s, r) => s + r.family, 0);
    return { title: "Impact summary (demo data)", lines: [`${requests.length} requests tracked, ${done.length} completed.`, `${people} people supported through completed cases.`, `Most requested: ${topCat(requests)}.`, "Suggestion: add shelter capacity in Tambaram and Velachery."] };
  }
  const prio = t.includes("critical") ? "Critical" : t.includes("high") ? "High" : null;
  const list = requests.filter((r) => (!cat || r.category === cat) && (!loc || r.location === loc) && (!prio || r.priority === prio || (prio === "High" && r.priority === "Critical")));
  return { title: `${list.length} matching requests`, lines: list.slice(0, 10).map((r) => `${r.id} · ${r.priority} · ${r.category} · ${r.location} · ${r.status}`) };
}
function topCat(rs: AssistRequest[]) {
  const c: Record<string, number> = {}; rs.forEach((r) => (c[r.category] = (c[r.category] ?? 0) + 1));
  return Object.entries(c).sort((a, b) => b[1] - a[1])[0]?.[0] ?? "—";
}
