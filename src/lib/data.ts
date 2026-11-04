// Fictional demo data for CareBridge AI — Chennai, Tamil Nadu.
export type Category = "Food" | "Shelter" | "Healthcare" | "Education" | "Financial Support" | "Emergency Assistance";
export type Priority = "Critical" | "High" | "Medium" | "Low";
export type Status = "Submitted" | "AI Analyzed" | "NGO Matched" | "Accepted" | "Assistance In Progress" | "Completed";
export type Role = "beneficiary" | "ngo" | "volunteer" | "admin";

export const CATEGORIES: Category[] = ["Food", "Shelter", "Healthcare", "Education", "Financial Support", "Emergency Assistance"];
export const STATUSES: Status[] = ["Submitted", "AI Analyzed", "NGO Matched", "Accepted", "Assistance In Progress", "Completed"];
export const PRIORITIES: Priority[] = ["Critical", "High", "Medium", "Low"];
export const LOCATIONS = ["Chennai Central", "T. Nagar", "Anna Nagar", "Velachery", "Adyar", "Tambaram", "Mylapore", "Perambur"];

// Approx coordinates (km grid) for simple distance estimates
export const LOC_XY: Record<string, [number, number]> = {
  "Chennai Central": [0, 0], "T. Nagar": [-1, -6], "Anna Nagar": [-6, 2], Velachery: [1, -13],
  Adyar: [3, -9], Tambaram: [-4, -24], Mylapore: [3, -5], Perambur: [-1, 5],
};
export function distanceKm(a: string, b: string) {
  const p = LOC_XY[a] ?? [0, 0], q = LOC_XY[b] ?? [0, 0];
  return Math.round(Math.hypot(p[0] - q[0], p[1] - q[1]) * 10) / 10;
}

export interface NGO {
  id: string; name: string; short: string; services: Category[]; base: string; areas: string[];
  verified: boolean; capacity: number; available: number; rating: number; responseHrs: number;
  resources: { name: string; qty: number; unit: string }[]; phone: string; email: string; about: string;
}

export const NGOS: NGO[] = [
  { id: "N01", name: "Annam Food Network", short: "AF", services: ["Food"], base: "Chennai Central", areas: ["Chennai Central", "Perambur", "Mylapore"], verified: true, capacity: 400, available: 120, rating: 4.8, responseHrs: 3, resources: [{ name: "Meal kits", qty: 120, unit: "kits" }, { name: "Dry ration", qty: 60, unit: "bags" }], phone: "+91 44 4000 1101", email: "help@annamfood.example", about: "Daily community meal and ration distribution across north and central Chennai." },
  { id: "N02", name: "Kaveri Community Kitchen", short: "KK", services: ["Food", "Emergency Assistance"], base: "Perambur", areas: ["Perambur", "Chennai Central", "Anna Nagar"], verified: true, capacity: 250, available: 80, rating: 4.6, responseHrs: 4, resources: [{ name: "Hot meals/day", qty: 300, unit: "meals" }], phone: "+91 44 4000 1102", email: "kitchen@kaveri.example", about: "Community-run kitchen serving hot meals twice a day." },
  { id: "N03", name: "Sahaya Health Trust", short: "SH", services: ["Healthcare"], base: "Anna Nagar", areas: ["Anna Nagar", "Chennai Central", "T. Nagar"], verified: true, capacity: 150, available: 35, rating: 4.7, responseHrs: 6, resources: [{ name: "Clinic slots", qty: 35, unit: "slots" }, { name: "Medicine kits", qty: 50, unit: "kits" }], phone: "+91 44 4000 1103", email: "care@sahaya.example", about: "Free primary care clinics and mobile health camps." },
  { id: "N04", name: "Vidya Rise Foundation", short: "VR", services: ["Education"], base: "Adyar", areas: ["Adyar", "Velachery", "Mylapore"], verified: true, capacity: 200, available: 64, rating: 4.5, responseHrs: 24, resources: [{ name: "Scholarships", qty: 20, unit: "seats" }, { name: "Study kits", qty: 44, unit: "kits" }], phone: "+91 44 4000 1104", email: "learn@vidyarise.example", about: "School fees, tutoring, and study materials for children." },
  { id: "N05", name: "Nizhal Shelter Home", short: "NS", services: ["Shelter"], base: "Tambaram", areas: ["Tambaram", "Velachery"], verified: true, capacity: 80, available: 12, rating: 4.4, responseHrs: 8, resources: [{ name: "Beds", qty: 12, unit: "beds" }], phone: "+91 44 4000 1105", email: "stay@nizhal.example", about: "Temporary shelter and rehabilitation for families and women." },
  { id: "N06", name: "Chennai Relief Corps", short: "CR", services: ["Emergency Assistance", "Shelter", "Food"], base: "Chennai Central", areas: ["Chennai Central", "T. Nagar", "Perambur", "Mylapore", "Anna Nagar"], verified: true, capacity: 300, available: 90, rating: 4.7, responseHrs: 2, resources: [{ name: "Relief kits", qty: 90, unit: "kits" }, { name: "Response vans", qty: 4, unit: "vans" }], phone: "+91 44 4000 1106", email: "ops@relief.example", about: "Rapid response for floods, fires and urgent crises." },
  { id: "N07", name: "Udhavi Livelihood Fund", short: "UL", services: ["Financial Support", "Education"], base: "T. Nagar", areas: ["T. Nagar", "Mylapore", "Adyar"], verified: true, capacity: 120, available: 30, rating: 4.3, responseHrs: 48, resources: [{ name: "Micro-grants", qty: 30, unit: "grants" }], phone: "+91 44 4000 1107", email: "fund@udhavi.example", about: "Emergency cash grants and livelihood training." },
  { id: "N08", name: "Marina Medical Aid", short: "MM", services: ["Healthcare", "Emergency Assistance"], base: "Mylapore", areas: ["Mylapore", "Adyar", "T. Nagar", "Chennai Central"], verified: true, capacity: 100, available: 0, rating: 4.6, responseHrs: 5, resources: [{ name: "Ambulance", qty: 1, unit: "unit" }, { name: "Clinic slots", qty: 0, unit: "slots" }], phone: "+91 44 4000 1108", email: "aid@marinamed.example", about: "Medical aid and ambulance support in south-central Chennai." },
  { id: "N09", name: "Velachery Seva Sangam", short: "VS", services: ["Food", "Shelter", "Financial Support"], base: "Velachery", areas: ["Velachery", "Adyar", "Tambaram"], verified: true, capacity: 180, available: 55, rating: 4.2, responseHrs: 12, resources: [{ name: "Dry ration", qty: 40, unit: "bags" }, { name: "Beds", qty: 15, unit: "beds" }], phone: "+91 44 4000 1109", email: "seva@vsangam.example", about: "Neighbourhood support collective for south Chennai." },
  { id: "N10", name: "Hope Bridge Collective", short: "HB", services: ["Education", "Healthcare", "Food"], base: "Anna Nagar", areas: ["Anna Nagar", "Perambur"], verified: false, capacity: 90, available: 40, rating: 4.0, responseHrs: 24, resources: [{ name: "Meal kits", qty: 40, unit: "kits" }], phone: "+91 44 4000 1110", email: "hello@hopebridge.example", about: "General community support. Verification pending." },
];

export interface Beneficiary { id: string; name: string; phone: string; location: string; family: number; dependents: number; }
const bNames = ["Lakshmi Murugan", "Ravi Shankar", "Fatima Begum", "Selvi Arumugam", "Joseph Antony", "Meena Kumari", "Karthik Raja", "Anitha Devi", "Suresh Babu", "Priya Natarajan", "Abdul Rahim", "Kavitha Sundaram", "Ganesh Pandian", "Revathi Krishnan", "Mohan Das"];
export const BENEFICIARIES: Beneficiary[] = bNames.map((name, i) => ({
  id: `B${String(i + 1).padStart(2, "0")}`, name, phone: `+91 98400 ${String(10000 + i * 731).slice(0, 5)}`,
  location: LOCATIONS[i % LOCATIONS.length], family: 2 + (i % 5), dependents: i % 4,
}));

export interface Volunteer { id: string; name: string; skills: string[]; location: string; availability: string; active: boolean; completed: number; rating: number; }
const vData: [string, string[], string, string][] = [
  ["Arjun Venkat", ["Driving", "Logistics"], "Chennai Central", "Weekdays"],
  ["Divya Ramesh", ["Nursing", "First aid"], "Anna Nagar", "Weekends"],
  ["Imran Khan", ["Cooking", "Distribution"], "Perambur", "Evenings"],
  ["Nisha Paul", ["Teaching", "Counselling"], "Adyar", "Weekends"],
  ["Vignesh S", ["Driving", "Carpentry"], "Tambaram", "Full-time"],
  ["Sneha Iyer", ["Social work", "Tamil/English"], "T. Nagar", "Weekdays"],
  ["Prakash M", ["Logistics", "Inventory"], "Velachery", "Evenings"],
  ["Ayesha Siddiqui", ["Medical", "Hindi/Urdu"], "Mylapore", "Weekdays"],
  ["Balaji R", ["Distribution", "Driving"], "Chennai Central", "Full-time"],
  ["Deepa Mohan", ["Teaching", "Child care"], "Anna Nagar", "Weekends"],
  ["Hari Krishnan", ["First aid", "Rescue"], "Adyar", "On-call"],
  ["Rosy Thomas", ["Counselling", "Social work"], "Perambur", "Evenings"],
];
export const VOLUNTEERS: Volunteer[] = vData.map(([name, skills, location, availability], i) => ({
  id: `V${String(i + 1).padStart(2, "0")}`, name, skills, location, availability, active: i % 5 !== 4, completed: 6 + ((i * 7) % 23), rating: 4 + ((i * 3) % 10) / 10,
}));

export interface CaseEvent { at: string; text: string; by: string; }
export interface Message { from: string; text: string; at: string; }
export interface AssistRequest {
  id: string; beneficiaryId: string; name: string; phone: string; category: Category; description: string; location: string;
  family: number; dependents: number; priority: Priority; status: Status; ngoId?: string; volunteerId?: string;
  createdAt: string; aiNote: string; consent: boolean; timeline: CaseEvent[]; messages: Message[]; flagged?: string;
}

const descs: Record<Category, string[]> = {
  Food: ["Family has had only one meal a day this week after job loss.", "Elderly couple needs monthly dry ration support.", "My family has not had food for two days."],
  Shelter: ["Our hut was damaged in the rain, need temporary stay.", "Evicted from rented room, two kids with me."],
  Healthcare: ["Mother needs diabetes medicine, cannot afford it.", "Child has high fever for three days, no clinic nearby.", "Need post-surgery dressing support at home."],
  Education: ["Daughter needs school fees for 9th standard.", "Need books and uniform for two children."],
  "Financial Support": ["Lost daily wage work, rent due next week.", "Need small grant to restart vegetable cart."],
  "Emergency Assistance": ["Water entered house after heavy rain, need urgent help.", "Fire in neighbouring houses, family lost belongings."],
};
const prioByCat: Record<Category, Priority[]> = {
  Food: ["High", "Medium", "Critical"], Shelter: ["High", "High"], Healthcare: ["Medium", "Critical", "Medium"],
  Education: ["Low", "Low"], "Financial Support": ["Medium", "Low"], "Emergency Assistance": ["Critical", "High"],
};

const now = new Date("2026-11-04T08:00:00Z").getTime();
const hrs = (h: number) => new Date(now - h * 3600_000).toISOString();

export const REQUESTS: AssistRequest[] = Array.from({ length: 20 }, (_, i) => {
  const cat = CATEGORIES[i % 6];
  const b = BENEFICIARIES[i % 15];
  const d = descs[cat][i % descs[cat].length];
  const priority = prioByCat[cat][i % prioByCat[cat].length];
  const status = STATUSES[(i * 5) % 6];
  const ngo = NGOS.find((n) => n.services.includes(cat) && n.verified)!;
  const idx = STATUSES.indexOf(status);
  const created = 4 + i * 9;
  const timeline: CaseEvent[] = STATUSES.slice(0, idx + 1).map((s, k) => ({ at: hrs(created - k * 2), text: s, by: k === 0 ? b.name : k < 3 ? "AI agents (simulated)" : ngo.name }));
  return {
    id: `CB-${1040 + i}`, beneficiaryId: b.id, name: b.name, phone: b.phone, category: cat, description: d, location: b.location,
    family: b.family, dependents: b.dependents, priority, status, ngoId: idx >= 2 ? ngo.id : undefined,
    volunteerId: idx >= 4 ? VOLUNTEERS[i % 12].id : undefined, createdAt: hrs(created),
    aiNote: `${cat} need in ${b.location}; ${priority.toLowerCase()} priority suggested for human review.`, consent: true, timeline,
    messages: idx >= 3 ? [{ from: ngo.name, text: "We have received your request and are arranging support.", at: hrs(created - 6) }] : [],
    flagged: i === 13 ? "Possible duplicate of CB-1047" : undefined,
  };
});

export interface Activity { id: string; at: string; agent: string; text: string; caseId: string; }
const agentNames = ["Need Understanding", "Priority Assessment", "NGO Matching", "Resource Coordination", "Follow-up & Impact"];
export const ACTIVITIES: Activity[] = Array.from({ length: 30 }, (_, i) => {
  const r = REQUESTS[i % 20];
  const a = agentNames[i % 5];
  const texts = [`Extracted category "${r.category}" and location "${r.location}"`, `Suggested ${r.priority} priority for human review`, `Ranked 3 NGOs for ${r.category} near ${r.location}`, `Proposed volunteer and resource plan`, `Logged follow-up reminder for ${r.id}`];
  return { id: `A${i + 1}`, at: hrs(i * 1.5 + 0.2), agent: a, text: texts[i % 5], caseId: r.id };
});

export const MONTHLY = [
  { month: "Jun", requests: 182, completed: 140 }, { month: "Jul", requests: 214, completed: 171 },
  { month: "Aug", requests: 236, completed: 198 }, { month: "Sep", requests: 268, completed: 225 },
  { month: "Oct", requests: 311, completed: 262 }, { month: "Nov", requests: 96, completed: 71 },
];

export const AUDIT = [
  { at: hrs(0.5), actor: "admin@carebridge.example", action: "Verified NGO N09 Velachery Seva Sangam" },
  { at: hrs(2), actor: "ops@relief.example", action: "Accepted case CB-1045" },
  { at: hrs(3), actor: "system", action: "Flagged CB-1053 as possible duplicate" },
  { at: hrs(5), actor: "care@sahaya.example", action: "Viewed beneficiary contact for CB-1042 (consented)" },
  { at: hrs(9), actor: "admin@carebridge.example", action: "Updated category settings" },
];
