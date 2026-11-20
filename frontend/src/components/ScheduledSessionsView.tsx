import { ArrowRight, CalendarDays, CalendarX, CircleX, CalendarPlus, Check, ChevronRight, CircleCheck, Clock, Ellipsis, Plus, RotateCcw, Search, UserRound, Video, X, type LucideIcon } from "lucide-react";
import useLanguages from "../services/languages.API";
import { getLanguageFlags } from "../utils/language-flages";
import type { LanguagesDTO } from "../types/languagesDTO";
import { useSession, useSessionStats } from "../services/sessions.API";
import Loading from "./LoadingData";
import { LoadingError } from "./LoadingError";
import { type sessionsStatsDTO, type sessionsDTO } from "../types/sessionsDTO";
import HeroImage from '../../public/synctalk_sessions_hero_extracted.png'
import { NavLink } from "react-router-dom";
import { useEffect, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { ScheduleSessionButton } from "./scheduleSessionButton";
import { useUserData } from "../services/student.Api";
import { updateSessionStatus } from "../services/updateSessionStatus";
import { subscribe } from "../services/presenceSocket";
import { CallingModal } from "./CallingPartner";
import { invitePartnerToCall, cancelCallInvite } from "../services/CallActions";
import type { AppNotification } from "../types/AppNotification";

interface sessionStatsProps {
    sessionStats : sessionsStatsDTO | undefined;
}

interface HeroSectionCardsProps { 
    label: string;
    value: string | number;
    text: string;
    icon: LucideIcon;
    iconClassName: string;
}

const STATUSES = [
  { key: "upcoming",  label: "Upcoming",  icon: CalendarDays, iconClassName: "text-[#3308e5]",  countClassName: "bg-indigo-100 text-[#3308e5]", apiStatus: "confirmed", title: "Upcoming sessions",   subtitle: "Your confirmed sessions in the coming days." },
  { key: "pending",   label: "Pending",   icon: Clock,        iconClassName: "text-amber-500",  countClassName: "bg-amber-100 text-amber-600",  apiStatus: "pending",   title: "Pending invitations", subtitle: "Sessions that need your response." },
  { key: "completed", label: "Past",      icon: CircleCheck,  iconClassName: "text-[#3308e5]",  countClassName: "bg-indigo-100 text-[#3308e5]", apiStatus: "completed", title: "Past sessions",       subtitle: "Conversations you have already completed." },
  { key: "missed",    label: "Missed",    icon: CalendarX,    iconClassName: "text-rose-500",   countClassName: "bg-rose-100 text-rose-600",    apiStatus: "missed",    title: "Missed sessions",     subtitle: "Sessions that were scheduled but did not take place." },
  { key: "cancelled", label: "Cancelled", icon: CircleX,      iconClassName: "text-rose-500",   countClassName: "bg-rose-100 text-rose-600",    apiStatus: "cancelled", title: "Cancelled sessions",  subtitle: "Sessions that were cancelled by you or your partner." },
] as const;

const SESSION_DURATION_MINUTES = 7;
const READY_EARLY_MS = 5_000;

const STATUS_BADGES: Record<string, { label: string; className: string; dotClassName: string }> = {
  confirmed: { label: "Confirmed", className: "bg-emerald-50 text-emerald-700", dotClassName: "bg-emerald-500" },
  pending:   { label: "Pending",   className: "bg-amber-50 text-amber-600",     dotClassName: "bg-amber-400" },
  completed: { label: "Completed", className: "bg-indigo-50 text-[#3308e5]",    dotClassName: "bg-[#3308e5]" },
  missed:    { label: "Missed",    className: "bg-rose-50 text-rose-600",       dotClassName: "bg-rose-500" },
  cancelled: { label: "Cancelled", className: "bg-slate-100 text-slate-500",    dotClassName: "bg-slate-400" },
};

const EMPTY_STATES: Record<SessionStatus, { icon: LucideIcon; title: string; text: string; showCta: boolean }> = {
    upcoming:  { icon: CalendarDays, title: "No upcoming sessions yet",  text: "Your calendar is free. Find a partner and book a conversation to keep your practice going.", showCta: true },
    pending:   { icon: Clock,        title: "You're all caught up",      text: "There are no invitations waiting for your response right now.", showCta: false },
    completed: { icon: CircleCheck,  title: "No completed sessions yet", text: "Once you finish your first conversation, it will show up here so you can revisit it.", showCta: true },
    missed:    { icon: CalendarX,    title: "No missed sessions",        text: "Great job! You've shown up for every session you scheduled.", showCta: false },
    cancelled: { icon: CircleX,      title: "No cancelled sessions",     text: "None of your sessions have been cancelled.", showCta: false },
};

type SessionStatus = (typeof STATUSES)[number]["key"];

interface ScheduledSessionsListProps {
  status: SessionStatus;
  setStatus: (status: SessionStatus) => void;
  sessionStats: sessionsStatsDTO;
  search: string;
  setSearch: (search: string) => void;
}

interface filteredSessionsPros {
    filteredSessions: sessionsDTO[];
    status: SessionStatus;
    selectedStatusCount: number;
    search: string;
}

function formatSpeakingTime(totalMinutes: number) {
    const hours = Math.floor(totalMinutes / 60);
    const minutes = totalMinutes % 60;
    if (hours === 0) return `${minutes}m`;
    return minutes === 0 ? `${hours}h` : `${hours}h ${minutes}m`;
}

function HeroSectionCards({ label, value, text, icon: Icon, iconClassName }: HeroSectionCardsProps) {
  return (
    <div className="group flex items-center gap-4 rounded-2xl border border-slate-200 bg-white px-5 py-3 shadow-[0_8px_24px_-12px_rgba(51,8,229,0.12)] transition hover:border-indigo-200">
      <span className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full ${iconClassName}`}>
        <Icon className="h-5 w-5" strokeWidth={1.8} />
      </span>
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm text-[#5576b5]">{label}</p>
        <p className="flex items-baseline gap-2 whitespace-nowrap">
          <span className="text-2xl font-bold leading-tight text-[#050548]">{value}</span>
          <span className="truncate text-xs text-[#5576b5]">{text}</span>
        </p>
      </div>
      <ChevronRight className="h-5 w-5 shrink-0 text-[#050548] transition group-hover:translate-x-0.5" />
    </div>
  );
}

function SceduleNewSessionLinkCard() {
    return (
        <NavLink
            to='/partners'
            className="group flex h-full items-center gap-4 rounded-2xl bg-[#3308e5] px-5 py-3 text-white shadow-[0_12px_30px_-10px_rgba(51,8,229,0.55)] transition hover:bg-[#2a06c4]"
        >
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white text-[#3308e5]">
                <Plus className="h-5 w-5" strokeWidth={2.5} />
            </span>
            <div className="min-w-0 flex-1">
                <p className="flex items-center gap-2 text-base font-semibold">
                    Schedule a new session
                    <ArrowRight className="h-5 w-5 transition group-hover:translate-x-1" />
                </p>
                <p className="mt-0.5 text-xs leading-4 text-indigo-100">
                    Find a partner and book a conversation
                    session at your convenience.
                </p>
            </div>
            <span className="hidden h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-white/20 sm:flex">
                <CalendarPlus className="h-6 w-6 text-white" strokeWidth={1.6} />
            </span>
        </NavLink>
    );
}

function HeroSection({sessionStats}: sessionStatsProps) {

    if (!sessionStats) return null;

    const CardsData  = [
        {label: 'Upcoming sessions', value: sessionStats.upcoming, text: sessionStats.upcoming >= 2 ? 'sessions' : 'session', icon: CalendarDays, iconClassName: 'bg-indigo-50 text-[#3308e5]'},
        {label: 'Completed sessions', value: sessionStats.completed, text: 'total', icon: CircleCheck, iconClassName: 'bg-emerald-50 text-emerald-600'},
        {label: 'Total speaking time', value: formatSpeakingTime(sessionStats.totalSpeakingMinutes), text: 'across all sessions', icon: Clock, iconClassName: 'bg-indigo-50 text-[#3308e5]'},
    ];

    return (
        <section className="pb-5">
            <div className="grid items-center gap-6 lg:grid-cols-2">
                <div className="flex min-w-0 flex-col lg:pt-6">
                    <p className="text-[13px] font-medium uppercase tracking-wider text-[#5576b5]">
                        Your sessions
                    </p>
                    <h1 className="mt-1.5 font-display text-4xl font-bold leading-[0.97] tracking-[-0.03em] text-[#050548] sm:text-5xl sm:whitespace-nowrap lg:text-[3.5rem] xl:text-[3.9rem]">
                        Your conversations,
                        <span className="block italic text-[#3308e5]">all in one place.</span>
                    </h1>
                    <p className="mt-2 max-w-xl text-[17px] leading-6 text-[#5576b5]">
                        Manage upcoming sessions, revisit past conversations, and keep
                        your language journey moving.
                    </p>
                </div>

                <div className="min-w-0 lg:justify-self-end">
                    <img
                        src={HeroImage}
                        alt="Two people scheduling a language practice session"
                        className="h-auto w-full max-w-[600px] mix-blend-multiply"
                    />
                </div>
            </div>

            <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-[1fr_1fr_1fr_1.3fr]">
                {CardsData.map((data) => (
                    <HeroSectionCards key={data.label} {...data} />
                ))}
                <SceduleNewSessionLinkCard />
            </div>
        </section>
    );
}

function ScheduledSessionsList({ status, setStatus, sessionStats, search, setSearch }: ScheduledSessionsListProps) {
  return (
    <div className="flex flex-col gap-2 rounded-2xl border border-slate-200 bg-white p-2 shadow-[0_8px_24px_-16px_rgba(51,8,229,0.18)] lg:flex-row lg:items-center">
      <ul role="tablist" className="flex flex-1 gap-1 overflow-x-auto">
        {STATUSES.map(({ key, label, icon: Icon, iconClassName, countClassName }) => {
          const isActive = status === key;
          return (
            <li key={key} className="shrink-0">
              <button
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => setStatus(key)}
                className={`flex items-center gap-2.5 rounded-xl px-4 py-2.5 text-sm transition ${
                  isActive ? "bg-indigo-50 font-medium text-[#3308e5]" : "text-[#2a3470] hover:bg-slate-50"
                }`}
              >
                <Icon className={`h-5 w-5 ${isActive ? "text-[#3308e5]" : iconClassName}`} strokeWidth={1.8} />
                {label}
                <span className={`flex h-6 min-w-6 items-center justify-center rounded-full px-1.5 text-xs font-semibold ${countClassName}`}>
                  {sessionStats[key]}
                </span>
              </button>
            </li>
          );
        })}
      </ul>

      <label className="flex items-center gap-3 rounded-xl border border-slate-200 px-3 transition focus-within:border-indigo-500 focus-within:ring-4 focus-within:ring-indigo-500/10 lg:w-72">
        <Search className="h-5 w-5 shrink-0 text-[#2a3470]" aria-hidden />
        <input
          type="search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search by partner name..."
          className="h-10 w-full bg-transparent text-sm text-[#141c3a] outline-none placeholder:text-[#5576b5]"
        />
      </label>
    </div>
  );
}

function formatSessionDate(date: Date) {
    const today = new Date();
    const isToday = date.toDateString() === today.toDateString();
    const fullDate = date.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
    if (isToday) return { primary: "Today", secondary: fullDate };
    return { primary: `${date.toLocaleDateString("en-US", { weekday: "short" })}, ${fullDate}`, secondary: null };
}

function formatSessionTime(date: Date) {
    const end = new Date(date.getTime() + SESSION_DURATION_MINUTES * 60_000);
    const format = (d: Date) => d.toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" });
    return `${format(date)} – ${format(end)}`;
}

function SessionStatusBadge({ status }: { status: string }) {
    const badge = STATUS_BADGES[status] ?? STATUS_BADGES.cancelled;
    return (
        <span className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-medium ${badge.className}`}>
            {status === "pending"
                ? <Clock className="h-4 w-4" strokeWidth={2} />
                : <span className={`h-2 w-2 rounded-full ${badge.dotClassName}`} />}
            {badge.label}
        </span>
    );
}

function CancelSessionButton({ sessionId, partnerId }: { sessionId: number; partnerId: number }) {
    const queryClient = useQueryClient();
    const handleCancel = () => {
        updateSessionStatus(sessionId, "cancelled")
            .then(() => {
                console.log('Session cancelled successfully');
                queryClient.invalidateQueries({ queryKey: ['session'] });
                queryClient.invalidateQueries({ queryKey: ['sessionStats'] });
            })
            .catch((error) => {
                console.error('Error cancelling session:', error);
            });
        console.log('cancel session', sessionId, partnerId)
    };

    return (
        <button
            type="button"
            className="inline-flex items-center gap-2 rounded-lg border border-rose-200 bg-white px-4 py-2 text-sm font-medium text-rose-600 transition hover:bg-rose-50 disabled:cursor-not-allowed disabled:border-slate-200 disabled:bg-slate-100 disabled:text-slate-400 disabled:hover:bg-slate-100"
            onClick={handleCancel}
        >
            <X className="h-4 w-4" strokeWidth={2} />
            Cancel
        </button>
    );
}

function useIsSessionReady(session: sessionsDTO, onReadyNotification: () => void) {
    const [now, setNow] = useState(() => Date.now());
    const start = new Date(session.start_at).getTime();

    useEffect(() => {
        const delay = start - READY_EARLY_MS - Date.now();
        if (delay <= 0) return;
        const timer = setTimeout(() => setNow(Date.now()), delay + 50);
        return () => clearTimeout(timer);
    }, [start]);

    useEffect(() => {
        return subscribe('notification', (msg) => {
            if (msg.type === 'sessionReady' && String(msg.session_id) === String(session.id)) {
                onReadyNotification();
                setNow(Date.now());
            }
        });
    }, [session.id]);

    return now >= start - READY_EARLY_MS;
}

function SessionActions({ status , session }: { status: string; session: sessionsDTO }) {

    const queryClient = useQueryClient();
    const {data : requester, isLoading: isRequesterLoading, isError: isRequesterError} = useUserData();
    const { partner } = session ;
    const partnerId = session.user_a === requester?.id ? session.user_b : session.user_a;
    const refreshSessions = () => {
        queryClient.invalidateQueries({ queryKey: ['session'] });
        queryClient.invalidateQueries({ queryKey: ['sessionStats'] });
    };

    const isSessionReady = useIsSessionReady(session, refreshSessions);
    const [isCalling, setIsCalling] = useState(false);
    const [callFailed, setCallFailed] = useState(false);
    const [callCancelled, setCallCancelled] = useState(false);

    useEffect(() => {
        if (!isCalling) return;
        return subscribe('notification', (n: AppNotification) => {
            const isAnswer = n.type === 'CallDeclined' || n.type === 'CallAccepted';
            if (isAnswer && Number(n.callerId) === partnerId) {
                setIsCalling(false);
                if (n.type === 'CallDeclined') {
                    setCallCancelled(true);
                    setTimeout(() => setCallCancelled(false), 3000);
                }
            }
        });
    }, [isCalling, partnerId]);

    const handleCancelCall = () => {
        setIsCalling(false);
        if (!requester) return;
        cancelCallInvite(requester.id, partnerId).catch((error) => {
            console.error('Failed to cancel call:', error);
        });
    };

    const handleStartCall = async () => {
        if (!requester) return;
        setIsCalling(true);
        try {
            await invitePartnerToCall(partnerId, requester.id);
        } catch (error) {
            console.error('Failed to send invite:', error);
            setIsCalling(false);
            setCallFailed(true);
        }
    };

    if (isRequesterLoading) {
        return <Loading message="loading user data..." />;
    }

    if (isRequesterError || !requester) {
        return <LoadingError message="Error occurred while fetching user data." />;
    }

    if (status === "confirmed") {
        return (
            <div className="flex gap-2">
                <button type="button" className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#3308e5] px-6 py-2.5 text-sm font-medium text-white shadow-[0_8px_20px_-10px_rgba(51,8,229,0.7)] transition hover:bg-[#2a06c4] disabled:cursor-not-allowed disabled:bg-slate-200 disabled:text-slate-400 disabled:shadow-none disabled:hover:bg-slate-200"
                    disabled={!isSessionReady}
                    title={isSessionReady ? undefined : "Available when the session starts"}
                    onClick={handleStartCall}
                >
                    <Video className="h-4 w-4" strokeWidth={1.8} />
                    Call now
                </button>
                <CancelSessionButton sessionId={session.id} partnerId={partner.userId} />
                <CallingModal partner={isCalling ? partner : null} onCancel={handleCancelCall} />
                {callFailed && (
                    <div role="dialog" aria-modal="true" className="fixed inset-0 z-50 flex items-center justify-center bg-[#050548]/60 p-4 backdrop-blur-xs">
                        <div className="flex w-full max-w-sm flex-col items-center rounded-2xl border border-indigo-100 bg-white p-8 text-center shadow-2xl">
                            <h3 className="font-display text-xl font-bold text-[#141c3a]">Call failed</h3>
                            <p className="mt-1.5 text-sm text-[#5576b5]">The call could not be completed. Please try again later.</p>
                            <button type="button" onClick={() => setCallFailed(false)} className="mt-7 inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-indigo-700 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-800">
                                Close
                            </button>
                        </div>
                    </div>
                )}
                {callCancelled && (
                    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#050548]/60 p-4 backdrop-blur-xs">
                        <div className="flex w-full max-w-sm flex-col items-center rounded-2xl border border-indigo-100 bg-white p-8 text-center shadow-2xl">
                            <h3 className="font-display text-xl font-bold text-[#141c3a]">Call cancelled</h3>
                            <p className="mt-1.5 text-sm text-[#5576b5]">The call was cancelled. Please try again later.</p>
                        </div>
                    </div>
                )}
            </div>
        );
    }
    if (status === "pending" && session.user_a === requester.id) {
        return (
            <CancelSessionButton sessionId={session.id} partnerId={partner.userId} />
        );
    }
    if (status === "pending") {
        return (
            <div className="flex gap-2">
                <button type="button" className="inline-flex items-center gap-2 rounded-lg border border-indigo-200 bg-white px-4 py-2 text-sm font-medium text-[#3308e5] transition hover:bg-indigo-50 disabled:cursor-not-allowed disabled:border-slate-200 disabled:bg-slate-100 disabled:text-slate-400 disabled:hover:bg-slate-100"
                    onClick={() => {
                        updateSessionStatus(session.id, "confirmed")
                        .then(() => {
                            console.log('Session accepted successfully');
                            refreshSessions();
                        })
                        .catch((error) => {
                            console.error('Error accepting session:', error);
                        });
                        console.log('accept session', session.id, partner.userId)
                    }}
                    disabled={session.user_a === requester.id}
                >
                    <Check className="h-4 w-4" strokeWidth={2} />
                    Accept
                </button>
                <button type="button" className="inline-flex items-center gap-2 rounded-lg border border-rose-200 bg-white px-4 py-2 text-sm font-medium text-rose-600 transition hover:bg-rose-50 disabled:cursor-not-allowed disabled:border-slate-200 disabled:bg-slate-100 disabled:text-slate-400 disabled:hover:bg-slate-100"
                    onClick={() => {
                        updateSessionStatus(session.id, "declined")
                        .then(() => {
                            console.log('Session declined successfully');
                            refreshSessions();
                        })
                        .catch((error) => {
                            console.error('Error declining session:', error);
                        });
                        console.log('decline session', session.id, partner.userId)
                    }}
                    disabled={session.user_a === requester.id}
                >
                    <X className="h-4 w-4" strokeWidth={2} />
                    Decline
                </button>
            </div>
        );
    }
    return (
        <ScheduleSessionButton partner={partner} Icon={RotateCcw} children="Reschedule"/>
    );
}

function SessionRow({ session, languages }: { session: sessionsDTO; languages: LanguagesDTO[] | undefined }) {
    const { partner } = session;
    const startAt = new Date(session.start_at);
    const date = formatSessionDate(startAt);

    return (
        <li className="grid grid-cols-1 items-center gap-4 rounded-2xl border border-slate-200 bg-white px-5 py-3 shadow-[0_8px_24px_-16px_rgba(51,8,229,0.18)] transition hover:border-indigo-200 md:grid-cols-[minmax(0,1.4fr)_minmax(0,1.1fr)_minmax(0,1fr)_auto_auto_auto]">
            <div className="flex min-w-0 items-center gap-4">
                <div className="relative shrink-0">
                    <span className="flex h-14 w-14 items-center justify-center overflow-hidden rounded-full bg-indigo-50 text-indigo-700">
                        {partner.pathToProfileImage ? (
                            <img src={partner.pathToProfileImage} alt={`${partner.userName}'s profile`} className="h-full w-full object-cover" />
                        ) : (
                            <UserRound className="h-6 w-6" aria-hidden="true" />
                        )}
                    </span>
                    <span className={`absolute bottom-0 right-0 h-3.5 w-3.5 rounded-full ring-2 ring-white ${partner.is_online ? "bg-emerald-500" : "bg-slate-300"}`} />
                </div>
                <div className="min-w-0">
                    <p className="truncate font-semibold text-[#050548]">{partner.userName}</p>
                    <p className="mt-1 flex items-center gap-2 text-sm text-[#5576b5]">
                        <span className="text-base leading-none">{getLanguageFlags(partner.nativeLanguage, languages)}</span>
                        <span className="truncate">{partner.nativeLanguage} · Native</span>
                    </p>
                </div>
            </div>

            <div className="flex items-start gap-3 text-sm text-[#2a3470]">
                <CalendarDays className="mt-0.5 h-4 w-4 shrink-0 text-[#5576b5]" strokeWidth={1.8} />
                <div>
                    <p>{date.primary}</p>
                    {date.secondary && <p className="text-[#5576b5]">{date.secondary}</p>}
                </div>
            </div>

            <div className="flex items-start gap-3 text-sm text-[#2a3470]">
                <Clock className="mt-0.5 h-4 w-4 shrink-0 text-[#5576b5]" strokeWidth={1.8} />
                <div>
                    <p>{formatSessionTime(startAt)}</p>
                    <p className="text-[#5576b5]">({SESSION_DURATION_MINUTES} minutes)</p>
                </div>
            </div>

            <SessionStatusBadge status={session.status} />

            <button type="button" aria-label="More options" className="hidden h-9 w-9 items-center justify-center rounded-full text-[#2a3470] transition hover:bg-slate-100 md:flex">
                <Ellipsis className="h-5 w-5" />
            </button>

            <div className="md:justify-self-end">
                <SessionActions status={session.status} session={session} />
            </div>
        </li>
    );
}

function NoSessionsFound({ status, search }: { status: SessionStatus; search: string }) {
    const emptyState = EMPTY_STATES[status];
    const { icon: Icon, title, text, showCta } = search
        ? { icon: Search, title: "No matching sessions", text: `No partner matches "${search}" in this tab. Try another name.`, showCta: false }
        : emptyState;

	return (
		<div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-indigo-200 bg-indigo-50/30 px-6 py-16 text-center">
			<span className="flex h-14 w-14 items-center justify-center rounded-full bg-indigo-50 text-[#3308e5]">
				<Icon className="h-6 w-6" strokeWidth={1.8} />
			</span>
			<p className="mt-4 text-lg font-semibold text-[#050548]">{title}</p>
			<p className="mt-1.5 max-w-md text-sm text-[#5576b5]">{text}</p>
			{showCta && (
				<NavLink
					to="/partners"
					className="mt-5 inline-flex items-center gap-2 rounded-lg bg-[#3308e5] px-5 py-2.5 text-sm font-medium text-white shadow-[0_8px_20px_-10px_rgba(51,8,229,0.7)] transition hover:bg-[#2a06c4]"
				>
					<Plus className="h-4 w-4" strokeWidth={2.5} />
					Schedule a session
				</NavLink>
			)}
		</div>
	);
}

function SpecifiedSessionsStatus({status , filteredSessions, selectedStatusCount, search}: filteredSessionsPros) {
    const { data: languages } = useLanguages();
    const { title, subtitle } = STATUSES.find((s) => s.key === status)!;

    return (
        <section className="py-6">
            <h2 className="font-display text-2xl font-bold text-[#050548]">{title}</h2>
            <p className="mt-0.5 text-sm text-[#5576b5]">{subtitle}</p>

            <div className="mt-4">
                {selectedStatusCount === 0 || filteredSessions.length === 0 ? (
                    <NoSessionsFound status={status} search={search} />
                ) : (
                    <ul className="flex max-h-[28rem] flex-col gap-3 overflow-y-auto rounded-xl border border-blue-200 bg-white/50 p-3">
                        {filteredSessions.map((session) => (
                            <SessionRow key={session.id} session={session} languages={languages} />
                        ))}
                    </ul>
                )}
            </div>
        </section>
    );
}

export default function ScheduledSessionsView() {
  const { data: sessions, isLoading: isLoadingSessions, isError: isErrorSessions } = useSession();
  const { data: sessionsStats, isLoading: isLoadingSessionStats, isError: isErrorSessionStats } = useSessionStats();
  const [status, setStatus] = useState<SessionStatus>("upcoming");
  const [search, setSearch] = useState("");

  if (isLoadingSessions || isLoadingSessionStats) {
    return <Loading message="Loading sessions data..." />;
  }
  if (isErrorSessions || isErrorSessionStats || !sessionsStats || !sessions) {
    return <LoadingError message="Error occurred while fetching sessions." />;
  }

  const apiStatus = STATUSES.find((s) => s.key === status)!.apiStatus;
  const filteredSessions = sessions
    .filter((s) => s.status === apiStatus)
    .filter((s) => s.partner.userName.toLowerCase().includes(search.trim().toLowerCase()))
    .sort((a, b) => new Date(a.start_at).getTime() - new Date(b.start_at).getTime());
  const selectedStatusCount = sessionsStats[status];

  return (
    <main className="mx-auto max-w-7xl px-5 sm:px-8">
      <HeroSection sessionStats={sessionsStats} />
      <ScheduledSessionsList status={status} setStatus={setStatus} sessionStats={sessionsStats} search={search} setSearch={setSearch} />
      <SpecifiedSessionsStatus  status={status} selectedStatusCount={selectedStatusCount} filteredSessions={filteredSessions} search={search.trim()} />
    </main>
  );
}