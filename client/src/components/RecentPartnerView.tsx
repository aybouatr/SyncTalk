import HeroImage from '../../public/synctalk_partners_hero_crop.png'
import { Search, Globe, ChartNoAxesColumn, Video,ChevronDown, ArrowLeftRight, Flag, UserSearch, CalendarClock, UserRound } from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import useLanguages from '../services/languages.API'
import { usePartnersCount } from '../services/user-partners.API'
import { usePartnersByPages } from '../services/user-partners.API'
import { NavLink } from 'react-router-dom'
import { useState } from 'react'
import Loading from './LoadingData'
import type { partnerDTO } from '../types/partnerDTO'
import { getLanguageFlags } from './language-flages'
import  ScheduleModal from './ScheduleModal'

type FilterSelectProps = {
    icon: LucideIcon
    label: string
    options: string[]
}

interface PartnerCardProps {
    partner : partnerDTO
}

interface PartnerCallButtonProps {
    is_online: boolean,
}

function HeroSection() {
    return (
        <section className="grid items-start gap-6 pb-5 lg:grid-cols-2">
            <div className="flex min-w-0 flex-col lg:pt-6">
                <p className="text-[13px] font-medium uppercase tracking-wider text-[#5576b5]">
                    Language Partners
                </p>
                <h1 className="mt-1.5 font-display text-4xl font-bold leading-[0.97] tracking-[-0.03em] text-[#050548] sm:text-5xl sm:whitespace-nowrap lg:text-[3.5rem] xl:text-[3.9rem]">
                    Find your next
                    <span className="block italic text-[#3308e5]">conversation.</span>
                </h1>
                <p className="mt-2 max-w-lg text-[17px] leading-6 text-[#5576b5]">
                    Connect with people from around the world who are learning and
                    teaching languages. Practice together, build your confidence, and
                    reach your goals.
                </p>
            </div>

            <div className="min-w-0 lg:justify-self-end">
                <img
                    src={HeroImage}
                    alt="Two people on a language practice video call"
                    className="h-auto w-full max-w-[600px] mix-blend-multiply"
                />
            </div>
        </section>
    )
}

function FilterSelect({ icon: Icon, label, options = [] }: FilterSelectProps) {

    return (
        <div className="relative sm:w-60">
            <Icon
                className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-indigo-700"
                aria-hidden
            />
            <select
                aria-label={label}
                className="h-11 w-full appearance-none rounded-lg border border-blue-200 bg-white pl-12 pr-10 text-[15px] text-[#2a3470] outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
            >
                <option value="">All {label.toLowerCase()}</option>
                {options.map((option) => (
                    <option key={option}>{option}</option>
                ))}
            </select>
            <ChevronDown
                className="pointer-events-none absolute right-4 top-1/2 h-4 w-4 -translate-y-1/2 text-[#2a3470]"
                aria-hidden
            />
        </div>
    );
}

function SearchBar() {

    const {data : languages = [], isLoading : languagesLoading} = useLanguages();

    if (languagesLoading) {
        return (<Loading />);
    }

    return (
        <div
            role="search"
            className="flex flex-col gap-2 rounded-xl border border-blue-200 bg-white p-1.5 shadow-[0_1px_3px_rgba(30,40,120,0.06)] sm:flex-row sm:items-center"
        >
            <label className="flex min-w-0 flex-1 items-center gap-3 rounded-lg border border-transparent px-3 transition-colors focus-within:border-indigo-500 focus-within:bg-indigo-50/50 focus-within:ring-4 focus-within:ring-indigo-500/10">
                <Search className="h-5 w-5 shrink-0 text-[#2a3470] transition-colors group-focus-within:text-indigo-600" aria-hidden />
                <input
                    type="search"
                    placeholder="Search by name, language or level..."
                    className="h-11 w-full bg-transparent text-[15px] text-[#141c3a] outline-none placeholder:text-[#5576b5]"
                />
            </label>

            <FilterSelect
                icon={Globe}
                label="Languages"
                options={languages}
            />
            <FilterSelect
                icon={ChartNoAxesColumn}
                label="Level"
                options={['Any level', 'Beginner', 'Intermediate', 'Advanced', 'Native']}
            />
        </div>
    )
}

function NoPartnersYet() {
    return (
        <div className="flex flex-col items-center rounded-2xl border border-dashed border-slate-200 bg-white px-6 py-14 text-center">
            <span className="grid size-14 place-items-center rounded-full bg-indigo-50 text-indigo-700">
                <UserSearch size={24} />
            </span>

            <h2 className="mt-5 font-display text-2xl font-bold tracking-[-0.02em] text-[#141c3a]">
                No partners yet
            </h2>
            <p className="mt-2 max-w-sm text-sm leading-relaxed text-slate-500">
                Once you complete a session, your partners will show up here.
                Ready to meet someone new?
            </p>

            <NavLink
                to="/"
                className="group mt-6 inline-flex cursor-pointer items-center gap-2 rounded-xl bg-indigo-700 px-5 py-3 text-sm font-semibold text-white shadow-sm transition duration-200 hover:bg-indigo-800 hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2"
            >
                <UserSearch size={16} />
                Find a partner
            </NavLink>
        </div>
    )
}

function PartnerCallButton({ is_online }: PartnerCallButtonProps) {
    return (
        <button
            type="button"
            disabled={!is_online}
            className="inline-flex flex-1 items-center justify-center gap-2 rounded-lg bg-indigo-700 px-4 py-2.5 text-xs font-semibold text-white shadow-sm transition-colors duration-200 enabled:cursor-pointer enabled:hover:bg-indigo-800 disabled:cursor-not-allowed disabled:bg-slate-100 disabled:text-slate-400 disabled:shadow-none"
        >
            <Video className="size-4" aria-hidden="true" />
            Call now
        </button>
    )
}

function ScheduleSessionButton({ partner }: PartnerCardProps) {
    const [schedulePartner, setSchedulePartner] = useState<string | null>(null)

    return (
        <>
            <button
                type="button"
                onClick={() => setSchedulePartner(partner.userName)}
                className="inline-flex flex-1 cursor-pointer items-center justify-center gap-2 rounded-lg border border-indigo-200 bg-white px-4 py-2.5 text-xs font-semibold text-indigo-700 transition-colors duration-200 hover:bg-indigo-50"
            >
                <CalendarClock className="size-4" aria-hidden="true" />
                Schedule
            </button>

            {schedulePartner && (
                <ScheduleModal
                    partner={schedulePartner}
                    onClose={() => setSchedulePartner(null)}
                    onSubmit={({ startAtISO }) => {
                        console.log('schedule request', schedulePartner, startAtISO)
                        setSchedulePartner(null)
                    }}
                />
            )}
        </>
    )
}

function LanguagePill({ flag, label }: { flag: string; label: string }) {
    return (
        <span className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-full bg-indigo-50 px-2.5 py-1 text-[11px] font-medium text-slate-600">
            <span className="text-sm leading-none">{flag}</span>
            {label}
        </span>
    )
}

function PartnerCard({ partner }: PartnerCardProps) {
    return (
        <article className="flex h-full flex-col rounded-xl border border-slate-200 bg-white p-4 shadow-sm transition-shadow duration-200 hover:shadow-md">
            {/* Header: avatar + name + status */}
            <div className="flex items-start gap-3">
                <div className="relative shrink-0">
                    <span className="flex size-16 items-center justify-center overflow-hidden rounded-full bg-indigo-50 text-indigo-700">
                        {partner.pathToProfileImage ? (
                            <img
                                src={partner.pathToProfileImage}
                                alt={`${partner.userName}'s profile`}
                                className="size-full object-cover"
                            />
                        ) : (
                            <UserRound size={28} aria-hidden="true" />
                        )}
                    </span>
                    <span
                        className={`absolute bottom-0.5 right-0.5 size-3.5 rounded-full ring-2 ring-white ${
                            partner.is_online ? 'bg-emerald-500' : 'bg-slate-300'
                        }`}
                    />
                </div>

                <div className="min-w-0 flex-1 pt-1">
                    <div className="flex items-center justify-between gap-2">
                        <h3 className="truncate text-sm font-semibold text-[#141c3a]">
                            {partner.userName}
                        </h3>
                        <span
                            className={`inline-flex shrink-0 items-center gap-1 text-[11px] font-medium ${
                                partner.is_online ? 'text-emerald-600' : 'text-slate-400'
                            }`}
                        >
                            <span
                                className={`size-1.5 rounded-full ${
                                    partner.is_online ? 'bg-emerald-500' : 'bg-slate-300'
                                }`}
                            />
                            {partner.is_online ? 'Online' : 'Offline'}
                        </span>
                    </div>
                    <p className="mt-2 flex items-center gap-1.5 text-xs text-slate-500">
                        <Flag size={13} aria-hidden="true" />
                        {partner.nationality}
                    </p>
                </div>
            </div>

            {/* Languages */}
            <div className="mt-4 flex flex-wrap items-center gap-2">
                <LanguagePill
                    flag={getLanguageFlags(partner.nativeLanguage)}
                    label={`${partner.nativeLanguage} · Native`}
                />
                <ArrowLeftRight size={12} className="shrink-0 text-slate-400" aria-hidden="true" />
                <LanguagePill
                    flag={getLanguageFlags(partner.targetLanguage)}
                    label={`${partner.targetLanguage} · ${partner.languageLevel}`}
                />
            </div>

            {/* Bio */}
            <p className="mt-4 line-clamp-3 text-sm leading-relaxed text-[#5576b5]">
                {partner.preferredTopicsToDiscuss}
            </p>

            {/* Actions, pinned to the bottom so all cards line up */}
            <div className="mt-auto flex gap-3 pt-5">
                <PartnerCallButton is_online={partner.is_online} />
                <ScheduleSessionButton partner={partner} />
            </div>
        </article>
    )
}

function PartnersSectionView() {
    const { data: partnersCount, isLoading: isLoadingPartnersCount } = usePartnersCount()
    const { data: partners, isLoading: isLoadingPartnersProfile } = usePartnersByPages(1)

    if (isLoadingPartnersCount || isLoadingPartnersProfile) {
        return <Loading />
    }

    if (partnersCount === 0 || !partners?.length) {
        return <NoPartnersYet />
    }

    return (
        <section className="py-8">
            <div>
                <h2 className="font-display text-2xl font-bold tracking-[-0.02em] text-indigo-950">
                    Available partners
                </h2>
                <p className="mt-1.5 max-w-lg text-sm leading-6 text-[#5576b5]">
                    Find someone online now or schedule a session at your convenience.
                </p>
            </div>

            <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                {partners.map((partner: partnerDTO) => (
                    <PartnerCard key={partner.id} partner={partner} />
                ))}
            </div>
        </section>
    )
}

export default function RecentPartnersView() {
    return (
        <main className="mx-auto max-w-7xl px-5 sm:px-8">
            <HeroSection />
            <SearchBar />
            <PartnersSectionView />
        </main>
    );
}