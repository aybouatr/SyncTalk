import {
  Calendar, Eye, EyeOff, Flag, Globe, Info, Laptop, Layers, Lock,
  MessageSquare, Pencil, Phone, Plane, Target, Trophy, User,
  type LucideIcon,
} from "lucide-react";
import { useState } from "react";
export const EMPTY = "—";
export const card = "rounded-2xl border border-indigo-100 bg-white shadow-sm";
export const TOPIC_OPTIONS = ["Technology", "Culture", "Travel", "Sports"];

export const TOPIC_ICONS: Record<string, string> = {
  technology: "laptop",
  culture: "globe",
  travel: "plane",
  sports: "trophy",
};

export const formatDate = (value: string | null) =>
  value
    ? new Date(value).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })
    : EMPTY;

const ICONS: Record<string, LucideIcon> = {
  calendar: Calendar, user: User, globe: Globe, pencil: Pencil, lock: Lock,
  message: MessageSquare, eye: Eye, eyeOff: EyeOff, flag: Flag, phone: Phone,
  target: Target, layers: Layers, laptop: Laptop, plane: Plane, trophy: Trophy, info: Info,
};

export function Icon({ name, className = "h-5 w-5" }: { name: string; className?: string }) {
  const Component = ICONS[name] ?? MessageSquare;
  return <Component aria-hidden className={className} />;
}

function IconBox({ name }: { name: string }) {
  return (
    <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
      <Icon name={name} />
    </span>
  );
}

export function StatCard({ icon, label, children }: { icon: string; label: string; children: React.ReactNode }) {
  return (
    <div className={`${card} flex items-center gap-4 p-4`}>
      <IconBox name={icon} />
      <div>
        <p className="text-xs text-slate-500">{label}</p>
        <div className="flex items-center gap-2 text-lg font-bold text-indigo-950">{children}</div>
      </div>
    </div>
  );
}

export function InfoRow({ icon, label, value, hint }: { icon: string; label: string; value: React.ReactNode; hint?: boolean }) {
  return (
    <div className="grid grid-cols-[1fr_1.4fr] items-center gap-3 border-b border-indigo-50 py-3 text-sm last:border-b-0 sm:grid-cols-[200px_1fr]">
      <div className="flex items-center gap-3 font-semibold text-indigo-950">
        <Icon name={icon} className="h-4 w-4 text-slate-600" />
        <span>{label}</span>
        {hint && <Icon name="info" className="h-4 w-4 text-slate-400" />}
      </div>
      <div className="text-slate-700">{value}</div>
    </div>
  );
}

export function CardHeader({ icon, title, subtitle, action }: { icon: string; title: string; subtitle: string; action?: React.ReactNode }) {
  return (
    <div className="flex items-start gap-3">
      <IconBox name={icon} />
      <div className="flex-1">
        <h2 className="text-lg font-bold text-indigo-950">{title}</h2>
        <p className="text-sm text-slate-500">{subtitle}</p>
      </div>
      {action}
    </div>
  );
}

export function PasswordField({ label, value, onChange }: { label: string; value: string; onChange: (v: string) => void }) {
  const [visible, setVisible] = useState(false);
  return (
    <label className="grid items-center gap-2 text-sm font-semibold text-indigo-950 sm:grid-cols-[130px_1fr]">
      {label}
      <span className="relative block">
        <input
          type={visible ? "text" : "password"}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="w-full rounded-xl border border-indigo-100 px-4 py-2.5 pr-11 font-normal text-slate-800 outline-none focus:border-indigo-400 focus:ring-2 focus:ring-indigo-200"
        />
        <button
          type="button"
          onClick={() => setVisible((v) => !v)}
          aria-label={visible ? "Hide password" : "Show password"}
          className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-indigo-600"
        >
          <Icon name={visible ? "eyeOff" : "eye"} className="h-5 w-5" />
        </button>
      </span>
    </label>
  );
}

export type Tab = "overview" | "edit" | "password" | "interests";

export const TABS: { id: Tab; label: string; icon: string }[] = [
  { id: "overview", label: "Overview", icon: "calendar" },
  { id: "edit", label: "Edit Profile", icon: "pencil" },
  { id: "password", label: "Change Password", icon: "lock" },
  { id: "interests", label: "Interests", icon: "star" },
];

export const FLAG_BOX =
  "grid size-10 shrink-0 place-items-center rounded-xl bg-white text-xl leading-none shadow-sm ring-1 ring-slate-100";

export function Stat({ icon, label, children }: { icon: string; label: string; children: React.ReactNode }) {
  return (
    <div className="flex items-center gap-3 px-6 py-4">
      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white text-indigo-600 shadow-sm">
        <Icon name={icon} className="h-5 w-5" />
      </span>
      <div>
        <p className="text-xs text-slate-500">{label}</p>
        <div className="flex items-center gap-2 text-base font-bold text-indigo-950">{children}</div>
      </div>
    </div>
  );
}
