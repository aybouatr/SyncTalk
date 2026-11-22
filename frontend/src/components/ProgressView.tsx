import { BookOpen, CalendarDays, ChevronRight, Clock, Lightbulb, MessageCircleMore, MessageSquareText, Mic, Play, Smile, Sparkles, Target } from "lucide-react";
import { NavLink } from "react-router-dom";
import { useUserData } from "../services/student.Api";
import { useLastAiFeedback, type LastAiFeedback } from "../services/last-AI-Feedback.API";
import Loading from "./LoadingData";
import type { userDTO } from "../types/userDTO";

interface HeroSectionCardsProps {
    user : userDTO;
}

interface LastAiFeedbackProps {
    lastAiFeedback? : LastAiFeedback;
}

interface NextFocusCardProps {
    lastAiFeedback : LastAiFeedback;
    user : userDTO;
}

interface FocusSuggestion {
    icon: React.ReactNode;
    iconBg: string;
    title: string;
    description: string;
}

interface PronunciationCardProps {
    pronunciation: {
        score: number;
        summary: string;
        issues: Array<{
            word: string;
            issue: string;
            feedback: string;
            confidence: number;
        }>;
    }
}

interface GrammerCardProps {
    grammar: {
        score: number;
        corrected_text: string;
        issues: Array<{
            original: string;
            corrected: string;
            explanation: string;
        }>;
    };
}

interface EmotionCardProps {
    emotion: {
        primary: string;
        confidence: number;
        explanation: string;
    };
}

const nextActions = [
    { to: "/", icon: MessageSquareText, title: "Find a partner", description: "Have a new conversation" },
    { to: "/sessions", icon: CalendarDays, title: "Schedule a session", description: "Plan your next practice" },
    { to: "/", icon: BookOpen, title: "Explore topics", description: "Practice with new themes" },
];


function HeroSectionCards({user} : HeroSectionCardsProps) {
    const totalHours = Math.floor(user.numberofhours / 60);
    const totalMinutes = Math.floor(user.numberofhours % 60);
    return (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="flex items-center gap-6 rounded-2xl border border-slate-200/80 bg-white px-6 py-6 shadow-sm">
                <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full bg-indigo-50">
                    <MessageCircleMore className="h-8 w-8 fill-indigo-600 text-white" strokeWidth={1.5} />
                </div>
                <div>
                    <p className="text-sm text-slate-600">Conversations</p>
                    <p className="mt-1 text-3xl font-semibold text-[#141c3a]">{user.numberofcallsIntiracte}</p>
                    <p className="mt-1 text-sm text-slate-600">with partners</p>
                </div>
            </div>
            <div className="flex items-center gap-6 rounded-2xl border border-slate-200/80 bg-white px-6 py-6 shadow-sm">
                <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full bg-indigo-50">
                    <Clock className="h-7 w-7 text-indigo-600" />
                </div>
                <div>
                    <p className="text-sm text-slate-600">Total speaking time</p>
                    <p className="mt-1 text-3xl font-semibold text-[#141c3a]">{totalHours}h {totalMinutes}m</p>
                    <p className="mt-1 text-sm text-slate-600">in total</p>
                </div>
            </div>
        </div>
    );
}

function HeroSection({user} : HeroSectionCardsProps) {
    return (
        <section className="mt-10 grid grid-cols-1 items-end gap-8 lg:grid-cols-[1fr_1.3fr]">
            <div>
                <p className="text-sm font-semibold uppercase tracking-wide text-indigo-600">Your progress</p>
                <h1 className="mt-2 font-display text-5xl font-bold leading-[1.05] tracking-[-0.03em] text-[#141c3a] sm:text-6xl">
                    <span className="block">See how you&rsquo;re</span>
                    <span className="block italic text-indigo-600">improving.</span>
                </h1>
                <p className="mt-4 text-lg leading-relaxed text-slate-600">
                    Every conversation helps you speak more confidently. <br className="hidden sm:block" />
                    Here is a summary of your latest activity and AI feedback.
                </p>
            </div>
            <HeroSectionCards user={user}/>
        </section>
    );
}

function getScoreTheme(score: number) {
  if (score >= 80) return {
    card: "border-emerald-100 from-emerald-50/70",
    iconBg: "bg-emerald-100/70",
    icon: "text-emerald-500",
    bar: "bg-emerald-500",
  };
  if (score >= 60) return {
    card: "border-lime-100 from-lime-50/70",
    iconBg: "bg-lime-100/70",
    icon: "text-lime-600",
    bar: "bg-lime-500",
  };
  if (score >= 40) return {
    card: "border-amber-100 from-amber-50/70",
    iconBg: "bg-amber-100/70",
    icon: "text-amber-500",
    bar: "bg-amber-500",
  };
  return {
    card: "border-red-100 from-red-50/70",
    iconBg: "bg-red-100/70",
    icon: "text-red-500",
    bar: "bg-red-500",
  };
}

function PronunciationCard({pronunciation} : PronunciationCardProps) {

    const theme = getScoreTheme(pronunciation.score);

    return (
        <div className={`rounded-2xl border bg-gradient-to-br via-white to-white p-5 shadow-sm ${theme.card}`}>
            <div className="flex items-center justify-between gap-4">
                <div className="flex items-center gap-4">
                    <div className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-full ${theme.iconBg}`}>
                        <Mic className={`h-6 w-6 ${theme.icon}`} />
                    </div>
                    <p className="text-base font-semibold text-[#141c3a]">Pronunciation</p>
                </div>
                <p className="text-slate-500">
                    <span className="text-2xl font-semibold text-[#141c3a]">{pronunciation.score}</span>
                    <span className="ml-1 text-lg">/ 100</span>
                </p>
            </div>

            <div className="mt-4 h-3 w-full overflow-hidden rounded-full bg-slate-100">
                <div
                    className={`h-full rounded-full transition-all duration-500 ${theme.bar}`}
                    style={{ width: `${Math.min(Math.max(pronunciation.score, 0), 100)}%` }}
                />
            </div>

            <p className="mt-4 text-sm leading-relaxed text-slate-600">{pronunciation.summary}</p>

            {pronunciation.issues.length > 0 && (
                <div className="mt-4 rounded-xl border border-slate-100 bg-white/80 p-4">
                    <p className="text-sm font-semibold text-[#141c3a]">Words to practice</p>
                    <ul className="mt-2 max-h-72 divide-y divide-slate-100 overflow-y-auto pr-1">
                        {pronunciation.issues.map((item) => (
                            <li key={item.word}>
                                <button
                                    type="button"
                                    title={item.feedback}
                                    className="group flex w-full items-center gap-4 py-3 text-left"
                                >
                                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-indigo-50">
                                        <Play className="h-4 w-4 text-indigo-600" />
                                    </span>
                                    <span className="min-w-0 flex-1">
                                        <span className="block text-sm font-medium text-[#141c3a]">{item.word}</span>
                                        <span className="block text-xs text-slate-500">{item.issue}</span>
                                    </span>
                                    <ChevronRight className="h-4 w-4 shrink-0 text-slate-400 transition-transform group-hover:translate-x-0.5" />
                                </button>
                            </li>
                        ))}
                    </ul>
                </div>
            )}
        </div>
    );
}

function GrammerCard({grammar}: GrammerCardProps) {

    const theme = getScoreTheme(grammar.score);

    return (
        <div className={`rounded-2xl border bg-gradient-to-br via-white to-white p-5 shadow-sm ${theme.card}`}>
            <div className="flex items-center justify-between gap-4">
                <div className="flex items-center gap-4">
                    <div className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-full ${theme.iconBg}`}>
                        <span className={`text-lg font-bold ${theme.icon}`}>Aa</span>
                    </div>
                    <p className="text-base font-semibold text-[#141c3a]">Grammar</p>
                </div>
                <p className="text-slate-500">
                    <span className="text-2xl font-semibold text-[#141c3a]">{grammar.score}</span>
                    <span className="ml-1 text-lg">/ 100</span>
                </p>
            </div>

            <div className="mt-4 h-3 w-full overflow-hidden rounded-full bg-slate-100">
                <div
                    className={`h-full rounded-full transition-all duration-500 ${theme.bar}`}
                    style={{ width: `${Math.min(Math.max(grammar.score, 0), 100)}%` }}
                />
            </div>

            <p className="mt-4 text-sm leading-relaxed text-slate-600">
                <span className="font-medium text-[#141c3a]">Corrected: </span>
                {grammar.corrected_text}
            </p>

            {grammar.issues.length > 0 && (
                <div className="mt-4 rounded-xl border border-slate-100 bg-white/80 p-4">
                    <p className="text-sm font-semibold text-[#141c3a]">Corrections to remember</p>
                    <ul className="mt-2 max-h-72 divide-y divide-slate-100 overflow-y-auto pr-1">
                        {grammar.issues.map((item) => (
                            <li key={item.original}>
                                <button
                                    type="button"
                                    title={item.explanation}
                                    className="group flex w-full items-center gap-4 py-3 text-left"
                                >
                                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-red-50">
                                        <Play className="h-4 w-4 text-red-500" />
                                    </span>
                                    <span className="min-w-0 flex-1">
                                        <span className="block text-sm font-medium text-[#141c3a]">
                                            {item.original} &rarr; {item.corrected}
                                        </span>
                                        <span className="block text-xs text-slate-500">{item.explanation}</span>
                                    </span>
                                    <ChevronRight className="h-4 w-4 shrink-0 text-slate-400 transition-transform group-hover:translate-x-0.5" />
                                </button>
                            </li>
                        ))}
                    </ul>
                </div>
            )}
        </div>
    );
}

function EmotionCard({emotion}: EmotionCardProps) {
    return (
        <div className="flex flex-col gap-4 rounded-2xl border border-indigo-100/60 bg-indigo-50/40 p-5 sm:flex-row sm:items-center sm:gap-6">
            <div className="flex items-center gap-4 sm:border-r sm:border-slate-200 sm:pr-8">
                <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-white shadow-sm">
                    <Smile className="h-7 w-7 text-indigo-600" />
                </div>
                <div>
                    <p className="text-sm text-slate-600">Overall tone</p>
                    <p className="flex items-center gap-2 text-2xl font-semibold capitalize text-[#141c3a]">
                        {emotion.primary}
                        <span className="h-2.5 w-2.5 rounded-full bg-emerald-500" />
                    </p>
                </div>
            </div>
            <div>
                <p className="text-sm text-[#141c3a]">{emotion.explanation}</p>
                <p className="mt-1 text-xs text-slate-500">
                    The AI detected a {emotion.primary} tone with {Math.round(emotion.confidence * 100)}% confidence.
                </p>
            </div>
        </div>
    );
}

function NoProgressStatYet() {
    return (
        <section className="mt-10 flex flex-col items-center rounded-2xl border border-dashed border-slate-200 bg-gradient-to-br from-indigo-50/60 via-white to-white px-6 py-14 text-center shadow-sm">
            <div className="flex h-16 w-16 items-center justify-center rounded-full bg-indigo-50">
                <Sparkles className="h-8 w-8 text-indigo-600" />
            </div>
            <h2 className="mt-5 font-display text-2xl font-bold text-[#141c3a]">
                No progress stats yet
            </h2>
            <p className="mt-2 max-w-md text-sm leading-relaxed text-slate-600">
                Have your first conversation with a partner and your AI feedback on pronunciation,
                grammar and emotion will show up here.
            </p>
            <NavLink
                to="/"
                className="mt-6 inline-flex items-center gap-2 rounded-full bg-indigo-600 px-6 py-3 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-indigo-700"
            >
                <MessageCircleMore className="h-4 w-4" />
                Start practicing with users
                <ChevronRight className="h-4 w-4" />
            </NavLink>
        </section>
    );
}

function LastAiFeedbackView({lastAiFeedback} : LastAiFeedbackProps) {

    if (!lastAiFeedback) return <NoProgressStatYet /> ;

    return (
        <section className="rounded-3xl border border-slate-200/80 bg-white p-5 shadow-sm sm:p-6">
            <div className="flex items-center gap-4">
                <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-indigo-50">
                    <Sparkles className="h-7 w-7 text-indigo-600" />
                </div>
                <div>
                    <h2 className="font-display text-2xl font-bold text-[#141c3a]">
                        Latest AI feedback
                    </h2>
                    <p className="text-sm text-slate-600">
                        From your most recent conversation.
                    </p>
                </div>
            </div>
            <div className="mt-6 grid grid-cols-1 gap-5 md:grid-cols-2">
                <PronunciationCard pronunciation={lastAiFeedback.pronunciation} />
                <GrammerCard grammar={lastAiFeedback.grammar} />
            </div>
            <div className="mt-5">
                <EmotionCard emotion={lastAiFeedback.emotion} />
            </div>
        </section>
    );
}

function getFocusSuggestions({grammar, pronunciation} : LastAiFeedback) : FocusSuggestion[] {
    const suggestions : FocusSuggestion[] = [];

    if (grammar.issues.length > 0) {
        const examples = grammar.issues
            .slice(0, 2)
            .map((item) => `“${item.original}” → “${item.corrected}”`)
            .join(" and ");
        suggestions.push({
            icon: <span className="text-lg font-bold text-orange-500">Aa</span>,
            iconBg: "bg-orange-50",
            title: "Review your grammar slips",
            description: `Focus on corrections like ${examples}.`,
        });
    }

    if (pronunciation.issues.length > 0) {
        const [first] = pronunciation.issues;
        suggestions.push({
            icon: <Mic className="h-6 w-6 text-emerald-500" />,
            iconBg: "bg-emerald-50",
            title: `Work on “${first.word}”`,
            description: first.feedback,
        });
    }

    return suggestions;
}

function NextFocusCard({lastAiFeedback, user} : NextFocusCardProps) {

    const suggestions = getFocusSuggestions(lastAiFeedback);
    const totalHours = Math.floor(user.numberofhours / 60);
    const totalMinutes = Math.floor(user.numberofhours % 60);

    return (
        <section className="rounded-3xl border border-slate-200/80 bg-white p-5 shadow-sm sm:p-6">
            <div className="flex items-start gap-4">
                <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-indigo-50">
                    <Target className="h-7 w-7 text-indigo-600" />
                </div>
                <div>
                    <h2 className="font-display text-2xl font-bold text-[#141c3a]">
                        Your next focus
                    </h2>
                    <p className="text-sm text-slate-600">
                        Personalized suggestions based on your latest feedback.
                    </p>
                </div>
            </div>

            <ul className="mt-6 space-y-6">
                {suggestions.map((item) => (
                    <li key={item.title} className="flex gap-4">
                        <div className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-full ${item.iconBg}`}>
                            {item.icon}
                        </div>
                        <div className="min-w-0 flex-1">
                            <p className="text-sm font-semibold text-[#141c3a]">{item.title}</p>
                            <p className="mt-1 text-sm leading-relaxed text-slate-600">{item.description}</p>
                            <NavLink
                                to="/"
                                className="group mt-3 flex items-center gap-3 rounded-xl border border-indigo-200 px-4 py-2.5 text-sm font-medium text-indigo-600 transition-colors hover:bg-indigo-50"
                            >
                                <Play className="h-4 w-4 shrink-0" />
                                <span className="flex-1">Practice with a partner</span>
                                <ChevronRight className="h-4 w-4 shrink-0 transition-transform group-hover:translate-x-0.5" />
                            </NavLink>
                        </div>
                    </li>
                ))}
            </ul>

            {user && (
                <div className={`flex gap-4 ${suggestions.length > 0 ? "mt-6 border-t border-slate-100 pt-6" : "mt-6"}`}>
                    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-amber-50">
                        <Lightbulb className="h-6 w-6 text-amber-500" />
                    </div>
                    <div>
                        <p className="text-sm font-semibold text-[#141c3a]">Keep the momentum!</p>
                        <p className="mt-1 text-sm leading-relaxed text-slate-600">
                            You&rsquo;ve had <span className="font-semibold text-[#141c3a]">{user.numberofcallsIntiracte} conversations</span> and{" "}
                            <span className="font-semibold text-[#141c3a]">{totalHours}h {totalMinutes}m</span> of speaking time.
                            Keep practicing to see even more progress.
                        </p>
                    </div>
                </div>
            )}
        </section>
    );
}

function NextActionsCard() {
    return (
        <section className="mt-6 mb-12 flex flex-col gap-5 rounded-3xl border border-slate-200/80 bg-indigo-50/30 p-5 shadow-sm lg:flex-row lg:items-center lg:gap-6 sm:p-6">
            <div className="flex shrink-0 items-center gap-4 lg:border-r lg:border-slate-200 lg:pr-8">
                <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-indigo-50">
                    <Sparkles className="h-7 w-7 text-indigo-600" />
                </div>
                <div>
                    <h2 className="font-display text-xl font-bold text-[#141c3a]">
                        What would you like to do now?
                    </h2>
                    <p className="text-sm text-slate-600">
                        Turn your feedback into action.
                    </p>
                </div>
            </div>
            <div className="grid flex-1 grid-cols-1 gap-3 sm:grid-cols-3">
                {nextActions.map(({to, icon: Icon, title, description}) => (
                    <NavLink
                        key={title}
                        to={to}
                        className="group flex items-center gap-4 rounded-2xl bg-white px-4 py-3 shadow-sm transition-colors hover:bg-indigo-50"
                    >
                        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-indigo-50">
                            <Icon className="h-5 w-5 text-indigo-600" />
                        </span>
                        <span className="min-w-0 flex-1">
                            <span className="block text-sm font-semibold text-[#141c3a]">{title}</span>
                            <span className="block text-xs text-slate-500">{description}</span>
                        </span>
                        <ChevronRight className="h-4 w-4 shrink-0 text-slate-400 transition-transform group-hover:translate-x-0.5" />
                    </NavLink>
                ))}
            </div>
        </section>
    );
}

export function ProgressView() {

    const {data : userData, isLoading: isLoadingUserData} = useUserData();
    const {data : lastAiFeedback, isLoading: isLoadingLastAiFeedback} = useLastAiFeedback();
    
    if (isLoadingUserData || isLoadingLastAiFeedback) return <Loading message="Loading progress..." />
    if (!userData) return <p className="text-center text-red-500">Failed to load user data.</p>

    return (
        <main className="mx-auto max-w-7xl px-5 sm:px-8">
            {userData && <HeroSection user={userData}/>}
            {lastAiFeedback ? (
                <div className="mt-10 grid grid-cols-1 items-start gap-6 lg:grid-cols-[1fr_360px]">
                    <LastAiFeedbackView lastAiFeedback={lastAiFeedback}/>
                    <NextFocusCard lastAiFeedback={lastAiFeedback} user={userData}/>
                </div>
            ) : (
                <NoProgressStatYet />
            )}
            <NextActionsCard />
        </main>
    );
}