import { Check } from "lucide-react";

export default function FeatureList({items}: {items:string[]} )
{
    return (
        <>
        <div>
            {items.map((item) => (
                <li key={item} className="flex items-center gap-3 text-slate-700 light:hover:border-slate-300 light:hover:bg-slate-50 dark:text-slate-300 dark:light:hover:border-slate-500/70 dark:light:hover:bg-slate-950/50">
                    <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-emerald-600 text-white">
                        <Check size={12} strokeWidth={3} />
                    </span>
                    {item}
                </li> 
            ))}
        </div>
        </>
    );
}