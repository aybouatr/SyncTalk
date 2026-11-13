import type { userDTO } from '../types/userDTO'
import type {partnerDTO} from '../types/partnerDTO'
import { ArrowLeftRight, ArrowRight, MessageSquareText, TrendingUp, UserRound, Video } from 'lucide-react'
import HeroImage from '../../public/hero-image.png'
import { NavLink } from 'react-router-dom'
import AiFeedback from './ai-feedback'
import { useEffect, useState } from 'react'
import { getLanguageFlags } from '../utils/language-flages'
import Loading from './LoadingData'
import useLanguages from '../services/languages.API'
import { LoadingError } from './LoadingError'
import { useInterestNames } from '../services/interestsAPI'
import type { MatchRequestDTO } from '../types/MatchReqRes'
import VideoCall from './VideoCall'
import { fetchWithRefresh } from '../services/fetchWithRefresh'
import { queryClient } from '../App'

interface HomeDashboardViewProps {
    user: userDTO,
    partner?: partnerDTO | null | undefined
}

interface LanguageCardProps {
    nativeLanguage : string | null,
    TargetLanguage : string | null,
    TargetLanguageLevel: string | null
}

function LanguageCard({ nativeLanguage, TargetLanguage, TargetLanguageLevel }: LanguageCardProps) {

    const {data: languages, isLoading, isError} = useLanguages();

    if (isLoading)
        return (
            <Loading message="Loading languages..." />
        );
        
    if (isError) {
        return <LoadingError message="Error loading languages" />;
    }

    const nativeLanguageFlag = getLanguageFlags(nativeLanguage, languages);
    const targetLanguageFlag = getLanguageFlags(TargetLanguage, languages);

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
    );
}

function WaitingUi() {
    return (
        <div className="fixed inset-0 z-[55] grid place-items-center bg-black/60 p-4">
            <div
                role="status"
                aria-live="polite"
                className="flex w-full max-w-sm flex-col items-center gap-5 rounded-2xl bg-white p-8 text-center shadow-2xl"
            >
                <span
                    aria-hidden="true"
                    className="size-14 animate-spin rounded-full border-4 border-green-100 border-t-green-600 motion-reduce:animate-none"
                />
                <div>
                    <h3 className="text-lg font-bold text-green-700">
                        Waiting for your AI feedback
                    </h3>
                    <p className="mt-1 text-sm text-slate-600">
                        This usually takes a few seconds.
                    </p>
                </div>
            </div>
        </div>
    )
}

async function addNewPartner(partnerId: number): Promise<string> {
    const params = new URLSearchParams({
        PartnerStudentId: partnerId.toString(),
    })

    const response = await fetchWithRefresh(`/api/AddMatchInteraction?${params}`, {
        method: 'POST',
    })

    if (!response.ok) {
        throw new Error(`Add match interaction failed: ${response.status} ${await response.text()}`)
    }

    return response.text()
}

function FindPartnerButton({user}: {user: userDTO}) {
    const { interests, isLoading, error } = useInterestNames(user.interest);
    const [partnerId, setPartnerId] = useState<number | null>(null);
    const [isCallOpen, setIsCallOpen] = useState(false);
    const [isAifeedbackOpen, setIsAifeedbackOpen] = useState(false)
    const [waitingForFeedback, setWaitingForFeedback] = useState(false)

    useEffect(() => {

        if (!isAifeedbackOpen || !partnerId || !user) return
        addNewPartner(partnerId)
        .then(() => {
            queryClient.invalidateQueries({ queryKey: ['partners'] })
            queryClient.invalidateQueries({ queryKey: ['partnersCount'] })
        })
        .catch((error) => console.error('Error adding match interaction:', error))
        .finally(() => setPartnerId(null))

    }, [isAifeedbackOpen, user, partnerId])


    if (isLoading) {
        return <Loading message='loading interests...'/>
    }

    if (error && !isCallOpen) {
        return <LoadingError message='Failed to load interests. Please try again later.' />
    }

    const requestData: MatchRequestDTO = {
        student_id: user.id,
        target_language: user.targetLanguage,
        level_rank: 50,
        interests: interests,
        recent_partner_ids:[],
    }

    return (
        <>
            <button
                type="button"
                className="mt-4 inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-indigo-700 py-4 text-sm font-semibold text-white shadow-sm transition duration-200 hover:bg-indigo-800 hover:shadow-md active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2"
                onClick={() => setIsCallOpen(true)}
            >
                <Video size={18} />
                Find a partner
                <ArrowRight size={16} className="transition-transform duration-200 group-hover:translate-x-1" />
            </button>
            {
                isCallOpen && 
                <VideoCall 
                matchRequest={requestData} 
                onClose={() => setIsCallOpen(false)} 
                onPartnerSelected={(id) => setPartnerId(id)}
                openFeedback={() => setIsAifeedbackOpen(true)} 
                onWaitingChange={setWaitingForFeedback} 
                />
            }
            {waitingForFeedback && <WaitingUi />}
            {isAifeedbackOpen && <AiFeedback onClose={() => setIsAifeedbackOpen(false)} />}
        </>
    )
}

function PracticeHero({ user }: { user: userDTO}) {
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
                <FindPartnerButton user={user}/>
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

function QuickLinksContainer({ partner, numberofhours }: { partner: partnerDTO | null | undefined; numberofhours: number }) {

    const [isAiFeedbackOpen, setIsAiFeedbackOpen] = useState(false);

    const partnerName = partner?.userName || 'No partner yet'
    const partnerDescription = partner
        ? `${partner.nativeLanguage || 'Language'} native · Practicing ${partner.targetLanguage || 'a language'}`
        : 'Find a language partner to start practicing.'

    const totalHours = Math.floor(numberofhours / 60);
    const totalMinutes = Math.floor(numberofhours % 60);

    return (
        <section className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <div className="flex flex-col gap-2 rounded-xl border border-slate-200 bg-white p-4 shadow-sm hover:bg-slate-100">
                <div className="flex items-start gap-3">
                    <span className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-indigo-50 text-indigo-700">
                        <MessageSquareText size={20} aria-hidden="true" />
                    </span>
                    <div>
                        <h3 className="text-sm font-semibold text-slate-900">Your last AI feedback</h3>
                        <p className="mt-1 text-sm text-slate-500">Review the feedback you received from the AI.</p>
                    </div>
                </div>
                <button
                    onClick={() => setIsAiFeedbackOpen(true)}
                    type="button"
                    className="mt-auto inline-flex items-center gap-1 text-sm font-semibold text-indigo-700 hover:text-indigo-800 cursor-pointer"
                >
                    Review feedback
                    <ArrowRight size={16} />
                </button>
            </div>
            <div className="flex flex-col gap-2 rounded-xl border border-slate-200 bg-white p-4 shadow-sm hover:bg-slate-100">
                <div className="flex items-start gap-3">
                    <span className="flex size-10 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-indigo-50 text-indigo-700">
                        {partner?.pathToProfileImage ? (
                            <img
                                src={partner.pathToProfileImage}
                                alt={`${partnerName}'s profile`}
                                className="size-full object-cover"
                            />
                        ) : (
                            <UserRound size={20} aria-hidden="true" />
                        )}
                    </span>
                    <div>
                        <h3 className="text-sm font-semibold text-slate-900">{partnerName}</h3>
                        <p className="mt-1 text-sm text-slate-500">{partnerDescription}</p>
                    </div>
                </div>
                <NavLink
                    to="/partners"
                    className="mt-auto inline-flex items-center gap-1 text-sm font-semibold text-indigo-700 hover:text-indigo-800"
                >
                    Go to partner
                    <ArrowRight size={16} />
                </NavLink>
            </div>
            <div className="flex flex-col gap-2 rounded-xl border border-slate-200 bg-white p-4 shadow-sm hover:bg-slate-100">
                <div className="flex items-start gap-3">
                    <span className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-indigo-50 text-indigo-700">
                        <TrendingUp size={20} aria-hidden="true" />
                    </span>
                    <div>
                        <h3 className="text-sm font-semibold text-slate-900">Your practice progress</h3>
                        {numberofhours > 0 ? (
                            <>
                                <p className="mt-1 text-2xl font-semibold text-indigo-700">
                                    {totalHours}h {totalMinutes}m <span className="text-sm font-medium text-slate-500">hours practiced</span>
                                </p>
                                <p className="text-sm text-slate-500">Keep up the great work!</p>
                            </>
                        ) : (
                            <p className="mt-1 text-sm text-slate-500">Start practicing to track your progress.</p>
                        )}
                    </div>
                </div>
                <NavLink
                    to="/progress"
                    className="mt-auto inline-flex items-center gap-1 text-sm font-semibold text-indigo-700 hover:text-indigo-800"
                >
                    Go to progress
                    <ArrowRight size={16} />
                </NavLink>
            </div>
            {isAiFeedbackOpen && <AiFeedback onClose={() => setIsAiFeedbackOpen(false)} />}
        </section>
    );
}



function QuickLinks({ partner, numberofhours }: { partner: partnerDTO | null | undefined; numberofhours: number }) {

    return (
        <section>
            <h2 className="mt-6 text-2xl font-semibold text-slate-900">Pick up where you left off</h2>
            <QuickLinksContainer partner={partner} numberofhours={numberofhours} />
        </section>
    );
}

function Benefits() {
    return (
        <section className="mt-12 grid grid-cols-1 gap-8 lg:grid-cols-3 mb-12">
            <div className="flex flex-col gap-2 rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
                <h3 className="text-sm font-semibold text-slate-900">Practice with a partner</h3>
                <p className="mt-1 text-sm text-slate-500">
                    Connect with someone who is also learning your target language.
                </p>
            </div>
            <div className="flex flex-col gap-2 rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
                <h3 className="text-sm font-semibold text-slate-900">Get instant AI feedback</h3>
                <p className="mt-1 text-sm text-slate-500">
                    After each session, receive instant feedback on your pronunciation, grammar, and overall fluency to help you improve faster.
                </p>
            </div>
            <div className="flex flex-col gap-2 rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
                <h3 className="text-sm font-semibold text-slate-900">Track your progress</h3>
                <p className="mt-1 text-sm text-slate-500">
                    Monitor your learning journey with detailed statistics and insights on your practice sessions and improvements over time.
                </p>
            </div>
        </section>
    );
}

export default function HomeDashboardView({ user, partner }: HomeDashboardViewProps) {
    return (
        <main className="mx-auto max-w-7xl px-5 sm:px-8">
            <PracticeHero user={user} />
            <QuickLinks partner={partner} numberofhours={user.numberofhours} />
            <Benefits />
        </main>
    );
}