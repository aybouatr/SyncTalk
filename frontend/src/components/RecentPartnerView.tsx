import HeroImage from '../../public/synctalk_partners_hero_crop.png'
import type { LucideIcon } from 'lucide-react'
import useLanguages from '../services/languages.API'
import { usePartnersCount } from '../services/user-partners.API'
import { usePartnersByPages } from '../services/user-partners.API'
import { NavLink } from 'react-router-dom'
import { useEffect, useState } from 'react'
import Loading from './LoadingData'
import type { partnerDTO } from '../types/partnerDTO'
import { getLanguageFlags } from '../utils/language-flages'
import { ScheduleSessionButton } from './scheduleSessionButton'
import { Search,
    TargetIcon,
    Pencil,
    Clock,
    ChevronLeft, 
    ChevronRight, 
    Globe, 
    ChartNoAxesColumn, 
    Video, 
    ChevronDown, 
    ArrowLeftRight, 
    Flag, 
    UserSearch, 
    UserRound, 
    Star,
    CalendarClock
} from 'lucide-react'
import { useUserData } from '../services/student.Api'
import { LoadingError } from './LoadingError'
import type { userDTO } from '../types/userDTO'
import type { LanguagesDTO } from '../types/languagesDTO'
import { CallingModal } from './CallingPartner'
import { invitePartnerToCall } from '../services/CallActions'
import { subscribe } from '../services/presenceSocket'
import type { AppNotification } from '../types/AppNotification'

type PaginationProps = {
    page: number
    totalPages: number
    onChange: (page: number) => void
}

type FilterOption = string | { value: string; label: string; flag?: string }

type FilterSelectProps = {
    icon: LucideIcon | string
    label: string
    options: FilterOption[]
    onChange?: (value: string) => void
}

interface PartnerCardProps {
    partner: partnerDTO
    languages: LanguagesDTO[] | null | undefined
    onStartCall: (partner: partnerDTO) => void
}

interface PartnerCallButtonProps {
    partner: partnerDTO
    onStartCall: (partner: partnerDTO) => void
}

interface MatchingPreferencesProps {
    userData: userDTO;
    languages: LanguagesDTO[] | null | undefined;
}

const PAGE_SIZE = 4;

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

function FilterSelect({ icon: Icon, label, options = [], onChange }: FilterSelectProps) {
    const [selected, setSelected] = useState('');

    return (
        <div className="relative sm:w-60">
            {typeof Icon === 'string' ? (
                <span
                    className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-lg leading-none"
                    aria-hidden
                >
                    {Icon}
                </span>
            ) : (
                <Icon
                    className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-indigo-700"
                    aria-hidden
                />
            )}
            <select
                aria-label={label}
                className="h-11 w-full appearance-none rounded-lg border border-blue-200 bg-white pl-12 pr-10 text-[15px] text-[#2a3470] outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
                value={selected}
                onChange={(e) => {
                    setSelected(e.target.value);
                    onChange?.(e.target.value);
                }}
            >
                <option value=""> {label.toLowerCase() === 'level' ? 'Any' : 'All' } {label.toLowerCase()}</option>
                {options.map((option) => {
                    const { value, label: text, flag } =
                        typeof option === 'string' ? { value: option, label: option, flag: undefined } : option;
                    return (
                        <option key={value} value={value}>
                            {flag && value !== selected ? `${flag}  ${text}` : text}
                        </option>
                    );
                })}
            </select>
            <ChevronDown
                className="pointer-events-none absolute right-4 top-1/2 h-4 w-4 -translate-y-1/2 text-[#2a3470]"
                aria-hidden
            />
        </div>
    );
}

function SearchBar({ languages, searchQuery, setSearchQuery }: { languages: LanguagesDTO[] | null | undefined; searchQuery: string; setSearchQuery: (query: string) => void }) {
    const [selectedLanguage, setSelectedLanguage] = useState<string>('');

    const languageOptions = (languages ?? []).map((lang) => ({
        value: lang.language,
        label: lang.language,
        flag: lang.flag,
    }));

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
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                />
            </label>

            <FilterSelect
                icon={selectedLanguage ? getLanguageFlags(selectedLanguage, languages) : Globe}
                label="Languages"
                options={languageOptions}
                onChange={(value) => {
                    setSelectedLanguage(value)
                    setSearchQuery(value)
                }}
            />
            <FilterSelect
                icon={ChartNoAxesColumn}
                label="Level"
                options={['Beginner', 'Intermediate', 'Advanced', 'Native']}
            />
        </div>
    );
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
    );
}

function PartnerCallButton({ partner, onStartCall }: PartnerCallButtonProps) {
    return (
        <button
            onClick={() => onStartCall(partner)}
            type="button"
            disabled={!partner.is_online}
            className="inline-flex flex-1 items-center justify-center gap-2 rounded-lg bg-indigo-700 px-4 py-2.5 text-xs font-semibold text-white shadow-sm transition-colors duration-200 enabled:cursor-pointer enabled:hover:bg-indigo-800 disabled:cursor-not-allowed disabled:bg-slate-100 disabled:text-slate-400 disabled:shadow-none"
        >
            <Video className="size-4" aria-hidden="true" />
            Call now
        </button>
    );
}

function LanguagePill({ flag, label }: { flag: string; label: string }) {
    return (
        <span className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-full bg-indigo-50 px-2.5 py-1 text-[11px] font-medium text-slate-600">
            <span className="text-sm leading-none">{flag}</span>
            {label}
        </span>
    );
}

const getImageUrl = (path?: string) => {
    if (!path) return '/profile.png';
    if (path.startsWith('http') || path.startsWith('blob')) return path;
    return path.startsWith('/') ? path : `/${path}`;
};

function PartnerCard({ partner, languages, onStartCall }: PartnerCardProps) {
    return (
        <article className="flex h-full flex-col rounded-xl border border-slate-200 bg-white p-4 shadow-sm transition-shadow duration-200 hover:shadow-md">
            <div className="flex items-start gap-3">
                <div className="relative shrink-0">
                    <span className="flex size-16 items-center justify-center overflow-hidden rounded-full bg-indigo-50 text-indigo-700">
                        {partner.pathToProfileImage ? (
                            <img
                                src={getImageUrl(partner.pathToProfileImage)}
                                alt={`${partner.userName}'s profile`}
                                className="size-full object-cover"
                                onError={(e) => {
                                    e.currentTarget.style.display = 'none';
                                }}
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
                    <div className="mt-2 flex items-center gap-3 text-xs text-slate-500">
                        <span className="flex items-center gap-1.5">
                            <Flag size={13} aria-hidden="true" />
                            {partner.nationality}
                        </span>
                        {partner.mutualRating != null && (
                            <span
                                className="inline-flex items-center gap-1 font-medium text-amber-600"
                                title="Mutual rating"
                            >
                                <Star size={13} className="fill-amber-400 text-amber-400" aria-hidden="true" />
                                {partner.mutualRating.toFixed(1)}
                            </span>
                        )}
                    </div>
                </div>
            </div>

            <div className="mt-4 flex flex-wrap items-center gap-2">
                <LanguagePill
                    flag={getLanguageFlags(partner.nativeLanguage, languages)}
                    label={`${partner.nativeLanguage} · Native`}
                />
                <ArrowLeftRight size={12} className="shrink-0 text-slate-400" aria-hidden="true" />
                <LanguagePill
                    flag={getLanguageFlags(partner.targetLanguage, languages)}
                    label={`${partner.targetLanguage} · ${partner.languageLevel}`}
                />
            </div>

            <p className="mt-4 line-clamp-3 text-sm leading-relaxed text-[#5576b5]">
                {partner.preferredTopicsToDiscuss}
            </p>

            <div className="mt-auto flex gap-3 pt-5">
                <PartnerCallButton partner={partner} onStartCall={onStartCall} />
                <ScheduleSessionButton partner={partner} Icon={CalendarClock} children='Schedule' />
            </div>
        </article>
    );
}

function Pagination({ page, totalPages, onChange}: PaginationProps) {
    if (totalPages <= 1) 
        return null

    const base = 'grid h-8 w-8 place-items-center rounded-md border text-sm font-semibold transition-colors focus-visible:ring-2 focus-visible:ring-indigo-500'
    const idle = 'border-[#dde3f4] text-[#2a3470] hover:bg-slate-50'

    return (
        <nav aria-label="Pagination" className="mt-8 flex items-center justify-center gap-2">
            <button
                type="button"
                aria-label="Previous page"
                disabled={page === 1}
                onClick={() => onChange(page - 1)}
                className={`${base} ${idle} disabled:opacity-40 disabled:hover:bg-transparent`}
            >
                <ChevronLeft className="h-4 w-4" aria-hidden />
            </button>

            {Array.from({ length: totalPages }, (_, i) => i + 1).map((n) => (
                <button
                    key={n}
                    type="button"
                    aria-current={n === page ? 'page' : undefined}
                    onClick={() => onChange(n)}
                    className={`${base} ${n === page ? 'border-indigo-600 bg-indigo-600 text-white' : idle}`}
                >
                    {n}
                </button>
            ))}

            <button
                type="button"
                aria-label="Next page"
                disabled={page === totalPages}
                onClick={() => onChange(page + 1)}
                className={`${base} ${idle} disabled:opacity-40 disabled:hover:bg-transparent`}
            >
                <ChevronRight className="h-4 w-4" aria-hidden />
            </button>
        </nav>
    );
}

function PartnersSectionView({ languages, searchQuery, onStartCall }: { languages: LanguagesDTO[] | null | undefined; searchQuery: string; onStartCall: (partner: partnerDTO) => void }) {
    const [page, setPage] = useState(1);
    const { data: partnersCount, isLoading: isLoadingPartnersCount } = usePartnersCount()
    const { data: partners, isLoading: isLoadingPartnersProfile } = usePartnersByPages(partnersCount ?? 0, page, PAGE_SIZE)

    const filteredPartners = partners?.filter((partner) => {
        const query = searchQuery.toLowerCase();
        return (
            partner.userName.toLowerCase().includes(query) ||
            partner.nativeLanguage.toLowerCase().includes(query) ||
            partner.targetLanguage.toLowerCase().includes(query) ||
            partner.languageLevel.toLowerCase().includes(query)
        );
    });

    if (isLoadingPartnersCount || isLoadingPartnersProfile) {
        return <Loading message="Loading partners..." />
    }

    if (!partnersCount || partnersCount === 0 || !partners?.length ) {
        return <NoPartnersYet />
    }

    const totalPages = Math.ceil(partnersCount / PAGE_SIZE);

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
                {filteredPartners?.map((partner: partnerDTO) => (
                    <PartnerCard key={partner.userId} partner={partner} languages={languages} onStartCall={onStartCall} />
                ))}
            </div>
            
            <Pagination page={page} totalPages={totalPages} onChange={setPage} />
        </section>
    );
}

function PrefItem({ icon, label, value }: { icon: React.ReactNode; label: string; value: string }) {
    return (
        <div className="flex items-center gap-3 px-6 py-2">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-white shadow-sm ring-1 ring-slate-100">
                {icon}
            </div>
            <div className="flex flex-col">
                <span className="text-sm font-medium text-slate-800">{label}</span>
                <span className="text-sm text-slate-500">{value}</span>
            </div>
        </div>
    );
}

function MatchingPreferences({ userData, languages }: MatchingPreferencesProps) {
    return (
        <article className="mb-10 flex w-full flex-col gap-6 rounded-2xl border border-indigo-100 bg-indigo-50/40 p-6 lg:flex-row lg:items-center lg:gap-0">
            <div className="flex items-center gap-5 lg:flex-1 lg:pr-6">
                <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full bg-indigo-100/70 text-indigo-600">
                    <TargetIcon />
                </div>
                <div>
                    <h2 className="font-serif text-xl font-bold text-indigo-950">
                        Your matching preferences
                    </h2>
                    <p className="mt-1 max-w-sm text-sm text-slate-500">
                        These preferences help us find the best partner for you. You can
                        update them anytime in your profile.
                    </p>
                </div>
            </div>

            <div className="flex flex-col divide-y divide-slate-200 lg:flex-row lg:divide-x lg:divide-y-0 lg:border-l lg:border-r lg:border-slate-200">
                <PrefItem
                    icon={getLanguageFlags(userData.nativeLanguage, languages)}
                    label="I speak"
                    value={`${userData.nativeLanguage} · Native`}
                />
                <PrefItem
                    icon={getLanguageFlags(userData.targetLanguage, languages)}
                    label="I'm practicing"
                    value={`${userData.targetLanguage} · ${userData.levelTargetLanguage}`}
                />
                <PrefItem
                    icon={<Clock className="h-5 w-5 text-indigo-600" />}
                    label="Availability"
                    value="Flexible"
                />
            </div>

            <div className="lg:pl-6">
                <NavLink
                    to="/profile"
                    className="inline-flex items-center gap-2 rounded-lg border border-indigo-500 bg-white px-4 py-2.5 text-sm font-medium text-indigo-600 transition hover:bg-indigo-50"
                >
                    <Pencil className="h-4 w-4" />
                    Edit preferences
                    <ChevronRight className="h-4 w-4" />
                </NavLink>
            </div>
        </article>
    );
}

function CallFailedModal({ isOpen, onClose }: { isOpen: boolean; onClose: () => void }) {
    if (!isOpen) return null;

    return (
        <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="call-failed-modal-title"
            className="fixed inset-0 z-50 flex items-center justify-center bg-[#050548]/60 p-4 backdrop-blur-xs"
        >
            <div className="flex w-full max-w-sm flex-col items-center rounded-2xl border border-indigo-100 bg-white p-8 text-center shadow-2xl">
                <h3
                    id="call-failed-modal-title"
                    className="font-display text-xl font-bold text-[#141c3a]"
                >
                    Call failed
                </h3>
                <p className="mt-1.5 text-sm text-[#5576b5]">
                    The call could not be completed. Please try again later.
                </p>

                <button
                    type="button"
                    onClick={onClose}
                    className="mt-7 inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-indigo-700 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2"
                >
                    Close
                </button>
            </div>
        </div>
    );
}

export default function RecentPartnersView() {
    const { data: languages = [], isLoading: languagesLoading, error: languagesError } = useLanguages();
    const { data: userData, isLoading: isLoadingUserData, error: userError } = useUserData();
    const [callFailed, setCallFailed] = useState(false);
    const [searchQuery, setSearchQuery] = useState('');
    const [callCancelled, setCallCancelled] = useState(false);
    const [callingPartner, setCallingPartner] = useState<partnerDTO | null>(null);

    useEffect(() => {
        if (!callingPartner) return;
        return subscribe('notification', (n: AppNotification) => {
            const isAnswer = n.type === 'CallDeclined' || n.type === 'CallAccepted';
            if (isAnswer && Number(n.callerId) === callingPartner.userId) {
                setCallingPartner(null);
            
                if (n.type === 'CallDeclined') {
                    setCallCancelled(true);
                    setTimeout(() => setCallCancelled(false), 3000);
                }
            }
        });
    }, [callingPartner]);

    const handleStartCall = async (partner: partnerDTO) => {
        if (!userData) return;
        setCallingPartner(partner);
        try {
            await invitePartnerToCall(partner.userId, userData.id);
        } catch (error) {
            console.error('Failed to send invite:', error);
            setCallingPartner(null);
            setCallFailed(true);
        }
    };

    if (languagesLoading || isLoadingUserData) {
        return (<Loading message="Loading user data..." />);
    }

    if (languagesError) {
        return (<LoadingError message="Failed to load languages" />);
    }

    if (userError) {
        return (<LoadingError message="Failed to load user data" />);
    }

    if (!userData) {
        return (<LoadingError message="User data not found" />);
    }

    return (
        <main className="mx-auto max-w-7xl px-5 sm:px-8">
            <HeroSection />
            <SearchBar languages={languages} searchQuery={searchQuery} setSearchQuery={setSearchQuery} />
            <PartnersSectionView 
                languages={languages} 
                searchQuery={searchQuery}
                onStartCall={handleStartCall}
            />
            <MatchingPreferences userData={userData} languages={languages} />
            <CallingModal partner={callingPartner} onCancel={() => setCallingPartner(null)}
            />
            <CallFailedModal isOpen={callFailed} onClose={() => setCallFailed(false)} />
            {callCancelled && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#050548]/60 p-4 backdrop-blur-xs">
                    <div className="flex w-full max-w-sm flex-col items-center rounded-2xl border border-indigo-100 bg-white p-8 text-center shadow-2xl">
                        <h3 className="font-display text-xl font-bold text-[#141c3a]">
                            Call cancelled
                        </h3>
                        <p className="mt-1.5 text-sm text-[#5576b5]">
                            The call was cancelled. Please try again later. or schedule a session with your partner.
                        </p>
                    </div>
                </div>
            )}
        </main>
    );
}