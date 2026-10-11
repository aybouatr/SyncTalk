import BoxCard, { type BoxCardProps } from "../../components/dashboard/Card";
import AiFeedback from "./AiFeedbackLog";
import { Compass, WandSparkles, MessagesSquare, Handshake } from "lucide-react";

const cards: BoxCardProps[] = [
    {
        num: "01",
        title: "Discover People",
        description: "Browse profiles filtered by your exact hobbies, professional passions, and conversational goals.",
        icon: <Compass />,
        iconStyle: "bg-indigo-100 text-indigo-600",
        hoverStyle: "hover:border-indigo-300 hover:bg-indigo-50 dark:hover:border-indigo-500/70 dark:hover:bg-indigo-950/50",
    },
    {
        num: "02",
        title: "Get Matched",
        description: "Our intelligent matching engine pairs you with compatible conversation partners within seconds.",
        icon: <WandSparkles />,
        iconStyle: "bg-cyan-100 text-cyan-600",
        hoverStyle: "hover:border-cyan-300 hover:bg-cyan-50 dark:hover:border-cyan-500/70 dark:hover:bg-cyan-950/50",
    },
    {
        num: "03",
        title: "Talk 1-to-1",
        description: "Engage in structured, high-quality audio conversations designed to bypass small talk.",
        icon: <MessagesSquare />,
        iconStyle: "bg-emerald-100 text-emerald-600",
        hoverStyle: "hover:border-emerald-300 hover:bg-emerald-50 dark:hover:border-emerald-500/70 dark:hover:bg-emerald-950/50",
    },
    {
        num: "04",
        title: "Connect & Grow",
        description: "Exchange permanent connections, build your network, and level up with AI communication feedback.",
        icon: <Handshake />,
        iconStyle: "bg-purple-100 text-purple-600",
        hoverStyle: "hover:border-purple-300 hover:bg-purple-50 dark:hover:border-purple-500/70 dark:hover:bg-purple-950/50",
    },
];



export default function Explore()
{
    return (
        <section id="explore" className="min-h-screen border-b border-slate-200 bg-white px-6 dark:border-slate-700 dark:bg-slate-900 lg:px-16">
            <div className="text-center py-20">
                  <p className="text-sm font-semibold uppercase tracking-wide text-indigo-600 mt-4">Seamless Journey</p>
                  <h2 className="mb-3 text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-100 sm:text-4xl">How SyncTalk Works</h2>
                  <p className="text-slate-600 text-lg dark:text-slate-300">From finding kindred spirits to meaningful conversations in four simple steps.</p>
            </div>

            <div className="mx-auto grid max-w-7xl grid-cols-1 gap-6 px-4 sm:grid-cols-2 lg:grid-cols-4">
                {cards.map((i) => (
                    <BoxCard 
                        key={i.num}
                        num={i.num}
                        title={i.title}
                        description={i.description}
                        icon={i.icon}
                        iconStyle={i.iconStyle}
                        hoverStyle={i.hoverStyle}
                    />
                ))}
            </div>
            <div className="py-12 flex items-center justify-center">
                <AiFeedback />
            </div>
        </section>
    );
}