import type { ReactNode } from "react";

export type BoxCardProps = {
  num: string;
  title: string;
  description: string;
  icon: ReactNode;
  iconStyle?: string;
  hoverStyle?: string;
};

export default function BoxCard({ num, title, description, icon, iconStyle = "bg-indigo-100 text-indigo-600", hoverStyle }: BoxCardProps) {
  return (
    <div className={`relative max-w-xs rounded-2xl border border-slate-200 bg-white px-8 py-6 shadow-sm transition-all duration-300 hover:scale-[1.02] hover:shadow-lg ${hoverStyle}`}>
      <span className="absolute right-6 top-6 text-2xl font-bold text-slate-200">{num}</span>
      <div className={`flex h-14 w-14 items-center justify-center rounded-xl ${iconStyle}`}>
        {icon}
      </div>

      <h3 className="mt-8 text-lg font-semibold text-slate-900">{title}</h3>
      <p className="mt-2 text-sm leading-relaxed text-slate-600">{description}</p>
    </div>
  );
}
