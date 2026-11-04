import { useSyncExternalStore } from "react";
import { ACTIVITIES, REQUESTS, VOLUNTEERS, type Activity, type AssistRequest, type Role, type Status, type Volunteer } from "./data";

export interface Notice { id: string; text: string; at: string; read: boolean; }
export interface AppState {
  user: { name: string; email: string; role: Role } | null;
  requests: AssistRequest[];
  activities: Activity[];
  volunteers: Volunteer[];
  notifications: Notice[];
  agentRuns: Record<string, number>;
}

let state: AppState = {
  user: null,
  requests: REQUESTS,
  activities: ACTIVITIES,
  volunteers: VOLUNTEERS,
  notifications: [
    { id: "n1", text: "Annam Food Network accepted your request CB-1046.", at: new Date().toISOString(), read: false },
    { id: "n2", text: "Your request CB-1040 was analysed by AI agents (simulated).", at: new Date().toISOString(), read: true },
  ],
  agentRuns: { need: 1284, priority: 1279, match: 1190, resource: 1022, impact: 864 },
};
const listeners = new Set<() => void>();
const emit = () => listeners.forEach((l) => l());
export function setState(fn: (s: AppState) => Partial<AppState>) { state = { ...state, ...fn(state) }; emit(); }
export function useStore<T>(sel: (s: AppState) => T): T {
  return useSyncExternalStore((l) => (listeners.add(l), () => listeners.delete(l)), () => sel(state), () => sel(state));
}
export const getState = () => state;

const nowIso = () => new Date().toISOString();

export function login(name: string, email: string, role: Role) { setState(() => ({ user: { name, email, role } })); }
export function logout() { setState(() => ({ user: null })); }

export function addRequest(r: AssistRequest) {
  setState((s) => ({
    requests: [r, ...s.requests],
    activities: [
      { id: crypto.randomUUID(), at: nowIso(), agent: "NGO Matching", text: `Ranked NGOs for ${r.category} near ${r.location}`, caseId: r.id },
      { id: crypto.randomUUID(), at: nowIso(), agent: "Priority Assessment", text: `Suggested ${r.priority} priority for human review`, caseId: r.id },
      { id: crypto.randomUUID(), at: nowIso(), agent: "Need Understanding", text: `Structured new request ${r.id}`, caseId: r.id },
      ...s.activities,
    ],
    agentRuns: Object.fromEntries(Object.entries(s.agentRuns).map(([k, v]) => [k, v + 1])),
    notifications: [{ id: crypto.randomUUID(), text: `Request ${r.id} submitted and analysed (simulated AI).`, at: nowIso(), read: false }, ...s.notifications],
  }));
}

export function updateStatus(id: string, status: Status, by: string) {
  setState((s) => ({
    requests: s.requests.map((r) => r.id === id ? { ...r, status, timeline: [...r.timeline, { at: nowIso(), text: status, by }] } : r),
    notifications: [{ id: crypto.randomUUID(), text: `Case ${id} moved to "${status}".`, at: nowIso(), read: false }, ...s.notifications],
    activities: status === "Completed"
      ? [{ id: crypto.randomUUID(), at: nowIso(), agent: "Follow-up & Impact", text: `Recorded completed assistance for ${id}`, caseId: id }, ...s.activities]
      : s.activities,
  }));
}
export function assign(id: string, patch: { ngoId?: string; volunteerId?: string }, by: string) {
  setState((s) => ({
    requests: s.requests.map((r) => r.id === id ? { ...r, ...patch, timeline: [...r.timeline, { at: nowIso(), text: patch.volunteerId ? `Volunteer ${patch.volunteerId} assigned` : `Assigned to ${patch.ngoId}`, by }] } : r),
  }));
}
export function sendMessage(id: string, from: string, text: string) {
  setState((s) => ({ requests: s.requests.map((r) => r.id === id ? { ...r, messages: [...r.messages, { from, text, at: nowIso() }] } : r) }));
}
export function markAllRead() { setState((s) => ({ notifications: s.notifications.map((n) => ({ ...n, read: true })) })); }
export function toggleVolunteer(id: string) { setState((s) => ({ volunteers: s.volunteers.map((v) => v.id === id ? { ...v, active: !v.active } : v) })); }
