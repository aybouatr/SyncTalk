// import { MailIcon } from "lucide-react";
// import { title } from "process";
import Navbar from "../Login/Navbar";
import { useState } from "react";

const INTERESTING = [
    {
        id:"swiming",
        title:"Swiming",
        description:"choise your Intersgin to meet peaple that have same Intersting",
        titleColor:"text-orange-500",
        activeBorder:"border-orange-500 bg-orange-500",
    }
]


function CheckIcon({ className = "" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 20 20"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}>
      <path d="M4 10.5l4 4 8-9" />
    </svg>
  );
}

const classLabile="flex w-full items-center gap-4 rounded-2xl border bg-white px-5 py-5 text-left transition hover:shadow-md active:scale-[0.99] focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500/50"

export default function Interesting() {
    const [selected, setSelected] = useState<string | null>(null);
    const [agreed, setAgreed] = useState(false);
  return (
    <>
      <Navbar />
            <main className="mx-auto w-full max-w-lg px-5 pb-12 pt-28 mt-8">
                <h1 className="mb-8 text-center text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
                Choise your intersting
                </h1>
            <div className="space-y-4">
                {INTERESTING.map((interest) => {
                    const isActive = selected === interest.id;
                
                return (
                    <button
                        key={interest.id}
                        type="button"
                        onClick={() => setSelected(interest.id)}
                        className={`classLabile ${
                            isActive
                            ? `{intrest.activeBorder}`
                            : "border-slate-200 hover:border-slate-300"
                        }`}
                    >
                    <span 
                    className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full border-2 transition ${
                        isActive
                        ?`{intrest.activeBorder}`
                        :"border-slate-200 hover:border-slate-300"
                    
                    }`}
                    >
                    <CheckIcon className="h-3.5 w-3.5" />
                    </span>
                    <div className="flex-1">
                        <p className={`text-base font-semibold ${interest.titleColor}`}>

                        </p>
                        <p className="mt-1 text-sm leading-5 text-slate-700">
                            {interest.description}
                        </p>
                    </div>
                    </button>
                );
                })}
            </div>
            </main>
      </>
  );}