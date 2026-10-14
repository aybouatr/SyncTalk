import {Users, Radio, Bookmark, Star, type LucideIcon} from 'lucide-react'
import type { ApiStatsResponse } from '../pages/RecentPartners';

export interface StatCardProps {
  label: string;
  value: string;
  extra?: string;
  extraClass?: string;
  caption?: string;
  Icon: LucideIcon;
}

export function formatStatsForUI(data: ApiStatsResponse): StatCardProps[] {
  return [
    {
      label: 'Total Partners',
      value: String(data.totalPartners),
      extra: `+${data.monthlyPartnersGained} this mo`,
      extraClass: 'text-emerald-600',
      caption: 'Connected WebRTC tandems',
      Icon: Users,
    },
    {
      label: 'Online Now',
      value: String(data.onlineNowCount),
      extra: 'ready to talk',
      extraClass: 'text-emerald-600',
      caption: 'Instant 1-click call enabled',
      Icon: Radio,
    },
    {
      label: 'Favorite Partners',
      value: String(data.favoritePartnersCount),
      extra: 'bookmarked',
      extraClass: 'text-slate-500',
      caption: 'High practice frequency',
      Icon: Bookmark,
    },
    {
      label: 'Mutual Rating',
      value: data.mutualRating.toFixed(1),
      extra: '/ 5.0',
      extraClass: 'text-slate-500',
      caption: `Across ${data.totalCompletedCalls} completed calls`,
      Icon: Star,
    },
  ];
}


export function StatCard({ label, value, extra, extraClass, caption, Icon }: StatCardProps) {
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