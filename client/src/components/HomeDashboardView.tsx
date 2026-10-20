import type { userDTO } from '../types/userDTO'
import type {partnerDTO} from '../types/partnerDTO'
import { ArrowLeftRight, ArrowRight, Video } from 'lucide-react'
import HeroImage from '../../public/hero-image.png'

interface HomeDashboardViewProps {
    user: userDTO,
    partner: partnerDTO
}

interface LanguageCardProps {
    nativeLanguage : string | null,
    TargetLanguage : string | null,
    TargetLanguageLevel: string | null
}

const LanguageFlags =  {
    English: '🇬🇧',
    French: '🇫🇷',
    Spanish: '🇪🇸',
    German: '🇩🇪',
    Italian: '🇮🇹',
    Japanese: '🇯🇵',
    Arabic: '🇸🇦',
    Russian: '🇷🇺',
    Korean: '🇰🇷',
    Portuguese: '🇵🇹',
    Latin: '🇻🇦',
    Chinese: '🇨🇳',
}

type Language = keyof typeof LanguageFlags

const getLanguageFlags = (language : string | null) => LanguageFlags[language as Language] ?? '🌐';

function LanguageCard({ nativeLanguage, TargetLanguage, TargetLanguageLevel }: LanguageCardProps) {
    const nativeLanguageFlag = getLanguageFlags(nativeLanguage)
    const targetLanguageFlag = getLanguageFlags(TargetLanguage)

    return (
        <div className="mt-8 flex items-center gap-3 rounded-xl border border-slate-200 bg-white p-3 shadow-sm">
            <div className="flex flex-1 items-center gap-3 px-2">
                <span className="text-2xl">{nativeLanguageFlag}</span>
                <div>
                    <div className="text-[10px] font-medium uppercase tracking-wider text-slate-400">
                        I speak
                    </div>
                    <div className="text-sm font-semibold text-slate-900">
                        {nativeLanguage}
                        <span className="ml-1 font-normal text-slate-400">· Native</span>
                    </div>
                </div>
            </div>

            <ArrowLeftRight size={16} className="shrink-0 text-slate-400" />

            <div className="flex flex-1 items-center gap-3 px-2">
                <span className="text-2xl">{targetLanguageFlag}</span>
                <div>
                    <div className="text-[10px] font-medium uppercase tracking-wider text-slate-400">
                        Practicing
                    </div>
                    <div className="text-sm font-semibold text-slate-900">
                        {TargetLanguage}
                        <span className="ml-1 font-normal text-slate-400">· {TargetLanguageLevel}</span>
                    </div>
                </div>
            </div>
        </div>
    )
}

function FindPartnerButton() {
    return (
        <button
            type="button"
            className="mt-4 inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-indigo-700 py-4 text-sm font-semibold text-white shadow-sm transition duration-200 hover:bg-indigo-800 hover:shadow-md active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2"
        >
            <Video size={18} />
            Find a partner
            <ArrowRight size={16} className="transition-transform duration-200 group-hover:translate-x-1" />
        </button>
    )
}

function PracticeHero({ user }: { user: userDTO }) {
    return (
        <section className="grid items-center gap-8 border-b border-slate-200 pb-14 pt-8 lg:grid-cols-2 lg:gap-10">
            <div className="min-w-0">
                <p className="mb-3 text-sm text-slate-700">Hey {user.firstName} 👋</p>

                <h1 className="font-display text-4xl font-bold leading-[1.05] tracking-[-0.03em] text-[#141c3a] sm:text-5xl sm:whitespace-nowrap xl:text-[3.5rem]">
                    <span className="block">Practice a language</span>
                    <span className="block">with someone who</span>
                    <span className="block italic text-indigo-700">wants the same.</span>
                </h1>

                <p className="mt-4 max-w-md text-base leading-relaxed text-slate-500">
                    7 minutes, 1-on-1 with someone practicing the same language, then 7 minutes
                    in the other one. Instant AI feedback at the end.
                </p>

                <LanguageCard
                    nativeLanguage={user.nativeLanguage}
                    TargetLanguage={user.targetLanguage}
                    TargetLanguageLevel={user.levelTargetLanguage}
                />
                <FindPartnerButton />
            </div>

            <div className="min-w-0">
                <img
                    src={HeroImage}
                    alt="Two people on a language practice video call"
                    className="h-auto w-full"
                />
            </div>
        </section>
    )
}

// const data {
//     title:"last feedback"
//     description:"Grammer Ve"
// }

import { Link } from 'react-router-dom'
import { MessageSquare, TrendingUp, Users, type LucideIcon } from 'lucide-react'

type Lead =
    | { type: 'avatar'; text: string }
    | { type: 'stat'; text: string }

interface QuickLinkItem {
    to: string
    label: string
    icon: LucideIcon
    iconClass: string // background + text color of the icon circle
    lead?: Lead
    title?: string
    description: string
}

function QuickLinkCard({ to, label, icon: Icon, iconClass, lead, title, description }: QuickLinkItem) {
    return (
        <Link
            to={to}
            className="group relative flex min-h-28 cursor-pointer gap-4 rounded-xl border border-slate-100 bg-white p-5 shadow-sm transition duration-200 hover:-translate-y-0.5 hover:shadow-md"
        >
            <div className="flex shrink-0 flex-col items-start gap-2">
                <span className={`grid size-9 place-items-center rounded-full ${iconClass}`}>
                    <Icon size={16} />
                </span>

                {lead?.type === 'avatar' && (
                    <span className="grid size-11 place-items-center rounded-full bg-red-50 text-sm font-semibold text-red-500">
                        {lead.text}
                    </span>
                )}
                {lead?.type === 'stat' && (
                    <span className="font-display text-4xl font-bold leading-none tracking-tight text-[#141c3a]">
                        {lead.text}
                    </span>
                )}
            </div>

            <div className="min-w-0 self-center">
                <p className="text-[10px] font-medium uppercase tracking-wider text-slate-400">{label}</p>
                {title && <p className="mt-1.5 text-base font-semibold text-slate-900">{title}</p>}
                <p className={`text-sm leading-snug ${title ? 'mt-0.5 text-xs text-slate-500' : 'mt-1.5 text-slate-700'}`}>
                    {description}
                </p>
            </div>

            <ArrowRight
                size={14}
                className="absolute right-4 top-4 text-slate-400 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:text-indigo-700"
            />
        </Link>
    )
}

function QuickLinks({ partner }: { partner: partnerDTO }) {
    const sessionsThisWeek = 4 // replace with real data

    const items: QuickLinkItem[] = [
        {
            to: '/user-progress',
            label: 'Last feedback',
            icon: MessageSquare,
            iconClass: 'bg-indigo-50 text-indigo-700',
            description: 'Grammar, vocabulary and fluency notes from your latest session.',
        },
        {
            to: '/recent-partners',
            label: 'Recent partner',
            icon: Users,
            iconClass: 'bg-emerald-50 text-emerald-600',
            lead: { type: 'avatar', text: `${partner.firstName[0]}${partner.lastName?.[0] ?? ''}` },
            title: partner.firstName,
            description: `Native ${partner.nativeLanguage} · yesterday`,
        },
        {
            to: '/user-progress',
            label: 'This week',
            icon: TrendingUp,
            iconClass: 'bg-indigo-50 text-indigo-700',
            lead: { type: 'stat', text: `+${sessionsThisWeek}` },
            description: 'sessions completed',
        },
    ]

    return (
        <section className="py-10">
            <div className="mb-5 flex items-center justify-between">
                <h2 className="font-display text-2xl font-bold tracking-[-0.02em] text-[#141c3a]">
                    Pick up where you left off
                </h2>
                <Link
                    to="/scheduled-sessions"
                    className="inline-flex items-center gap-1 text-xs font-medium text-indigo-700 hover:underline"
                >
                    View all
                    <ArrowRight size={12} />
                </Link>
            </div>

            <div className="grid gap-4 md:grid-cols-3">
                {items.map((item) => (
                    <QuickLinkCard key={item.label} {...item} />
                ))}
            </div>
        </section>
    )
}

export default function HomeDashboardView({ user, partner }: HomeDashboardViewProps) {
    return (
        <main className="mx-auto max-w-7xl px-5 sm:px-8">
            <PracticeHero user={user} />
            <QuickLinks user={user} partner={partner} />
            {/* <Benefits /> */}
        </main>
    );
}