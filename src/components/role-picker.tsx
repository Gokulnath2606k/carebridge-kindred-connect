import { HandHeart, Building2, Users, ShieldCheck } from "lucide-react";
import type { Role } from "@/lib/data";
import { cn } from "@/lib/utils";

export const ROLES: { id: Role; label: string; icon: typeof HandHeart; d: string }[] = [
  { id: "beneficiary", label: "Seeking help", icon: HandHeart, d: "Beneficiary" },
  { id: "ngo", label: "NGO", icon: Building2, d: "Organisation" },
  { id: "volunteer", label: "Volunteer", icon: Users, d: "Give time" },
  { id: "admin", label: "Admin", icon: ShieldCheck, d: "Platform" },
];

export function RolePicker({ value, onChange }: { value: Role; onChange: (r: Role) => void }) {
  return (
    <div className="grid grid-cols-2 gap-2">
      {ROLES.map(({ id, label, icon: I, d }) => (
        <button type="button" key={id} onClick={() => onChange(id)}
          className={cn("flex items-center gap-3 rounded-lg border p-3 text-left transition", value === id ? "border-secondary bg-accent ring-1 ring-secondary" : "hover:bg-muted")}>
          <I className="h-5 w-5 text-secondary" /><span><span className="block text-sm font-semibold text-primary">{label}</span><span className="text-xs text-muted-foreground">{d}</span></span>
        </button>
      ))}
    </div>
  );
}

export const DEMO_NAMES: Record<Role, string> = { beneficiary: "Lakshmi Murugan", ngo: "Annam Food Network", volunteer: "Arjun Venkat", admin: "Platform Admin" };
