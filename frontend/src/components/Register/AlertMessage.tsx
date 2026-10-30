import { Loader2, CheckCircle2, AlertTriangle } from "lucide-react";
import type { AlertState } from "../../types/auth";

const alertStyles = {
  loading: "bg-indigo-50 border-indigo-100 text-indigo-700",
  success: "bg-emerald-50 border-emerald-100 text-emerald-700",
  warning: "bg-amber-50 border-amber-100 text-amber-700",
} as const;

type AlertMessageProps = { notice: AlertState };

export default function AlertMessage({ notice }: AlertMessageProps) {
  if (!notice) return null;

  return (
    <div
      role="status"
      className={`mb-6 p-4 rounded-2xl text-xs flex items-center space-x-3 border shadow-sm ${alertStyles[notice.kind]}`}
    >
      {notice.kind === "loading" && <Loader2 size={14} className="animate-spin" />}
      {notice.kind === "success" && <CheckCircle2 size={14} />}
      {notice.kind === "warning" && <AlertTriangle size={14} />}
      <span className="font-medium">{notice.text}</span>
    </div>
  );
}