import type { LucideIcon } from 'lucide-react'

export interface Stat {
  label: string
  value: string
  extra?: string
  extraClass?: string
  caption: string
  Icon: LucideIcon
}

export default function StatCard({ label, value, extra, extraClass, caption, Icon }: Stat) {
  return (
    <div className="min-w-0 rounded-xl border border-slate-100 bg-white p-5 shadow-sm">
      <div className="flex items-start justify-between">
        <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
          {label}
        </span>
        <span className="grid size-8 place-items-center rounded-lg bg-indigo-50 text-indigo-700">
          <Icon className="size-4" />
        </span>
      </div>

      <p className="mt-3 flex items-baseline gap-2">
        <span className="text-3xl font-extrabold text-slate-900">{value}</span>
        {extra && <span className={`text-xs font-semibold ${extraClass}`}>{extra}</span>}
      </p>

      <p className="mt-1 text-xs text-slate-500">{caption}</p>
    </div>
  )
}