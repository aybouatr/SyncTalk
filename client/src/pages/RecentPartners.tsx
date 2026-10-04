import { Link } from 'react-router-dom'
import { useState } from 'react'
import {
  Bookmark,
  Radio,
  Star,
  UserPlus,
  Users,
} from 'lucide-react'
import NavBar from '../components/navBar'
import AppBackground from '../components/app-background'
import StatCard, {type Stat} from '../components/StateCard'
import PartnerCard, {type Partner} from '../components/PartnersCard'
import Footer from '../components/Footer'
import ScheduleModal from '../components/ScheduleModal'

const STATS : Stat[] = [
  {
    label: 'Total Partners',
    value: '28',
    extra: '+4 this mo',
    extraClass: 'text-emerald-600',
    caption: 'Connected WebRTC tandems',
    Icon: Users,
  },
  {
    label: 'Online Now',
    value: '6',
    extra: 'ready to talk',
    extraClass: 'text-emerald-600',
    caption: 'Instant 1-click call enabled',
    Icon: Radio,
  },
  {
    label: 'Favorite Partners',
    value: '8',
    extra: 'bookmarked',
    extraClass: 'text-slate-500',
    caption: 'High practice frequency',
    Icon: Bookmark,
  },
  {
    label: 'Mutual Rating',
    value: '4.9',
    extra: '/ 5.0',
    extraClass: 'text-slate-500',
    caption: 'Across 48 completed calls',
    Icon: Star,
  },
]

const PARTNERS: Partner[] = [
  {
    userName: 'Sofia Larsson',
    is_online: false,
    nativeLanguage: 'French',
    targetLanguage: 'German',
    languageLevel: 'B2',
    mutualRating: 4.5,
    preferredTopicsToDiscuss: 'philosophical ideas, traveling, the future of AI, and so on...',
    interest: ['football', 'AI', 'languages learning', 'hiking'],
  },
  {
    userName: 'Hiroshi Tanaka',
    is_online: true,
    nativeLanguage: 'Japanese',
    targetLanguage: 'English',
    languageLevel: 'C1',
    mutualRating: 4.9,
    preferredTopicsToDiscuss: 'culinary traditions, anime history, photography techniques, and gaming.',
    interest: ['cooking', 'photography', 'anime', 'video games'],
  },
  {
    userName: 'Elena Rostova',
    is_online: true,
    nativeLanguage: 'Russian',
    targetLanguage: 'Spanish',
    languageLevel: 'A2',
    mutualRating: 4.2,
    preferredTopicsToDiscuss: 'classical literature, local folklore, architecture, and art history.',
    interest: ['reading', 'museums', 'painting', 'traveling'],
  },
  {
    userName: 'Mateo Silva',
    is_online: false,
    nativeLanguage: 'Portuguese',
    targetLanguage: 'English',
    languageLevel: 'B1',
    mutualRating: 4.7,
    preferredTopicsToDiscuss: 'climate change solutions, indie music scenes, surfing spots, and psychology.',
    interest: ['surfing', 'guitar', 'environment', 'podcasts'],
  },
  {
    userName: 'Oualid Khiar',
    is_online: true,
    nativeLanguage: 'Arabic',
    targetLanguage: 'French',
    languageLevel: 'C2',
    mutualRating: 5.0,
    preferredTopicsToDiscuss: 'global economics, cryptocurrency trends, startup culture, and mentoring.',
    interest: ['business', 'investing', 'networking', 'chess'],
  },
  {
    userName: 'Lukas Weber',
    is_online: false,
    nativeLanguage: 'German',
    targetLanguage: 'Italian',
    languageLevel: 'B2',
    mutualRating: 4.6,
    preferredTopicsToDiscuss: 'Mediterranean cooking, espresso history, cycling routes, and European politics.',
    interest: ['cycling', 'coffee', 'politics', 'baking'],
  },
  {
    userName: 'Chloe Dubois',
    is_online: true,
    nativeLanguage: 'French',
    targetLanguage: 'Japanese',
    languageLevel: 'A1',
    mutualRating: 4.4,
    preferredTopicsToDiscuss: 'fashion trends, cinema history, graphic novel design, and cafe culture.',
    interest: ['fashion', 'movies', 'drawing', 'cafes'],
  },
  {
    userName: 'Ji-Woo Kim',
    is_online: false,
    nativeLanguage: 'Korean',
    targetLanguage: 'English',
    languageLevel: 'B2',
    mutualRating: 4.8,
    preferredTopicsToDiscuss: 'K-pop industry evolution, skin care routines, artificial intelligence ethics, and urban planning.',
    interest: ['skincare', 'music production', 'tech', 'dancing'],
  }
];

export default function RecentPartners() {

  const [schedulePartner, setSchedulePartner] = useState<string | null>(null)

  return (
    <div>
      <NavBar />
      <AppBackground />

      {/* page header */}
      <header className="mx-6 mt-8 flex flex-wrap items-end justify-between gap-4">
        <div className="max-w-2xl">
          <p className="inline-flex items-center gap-2 text-[11px] font-bold uppercase tracking-wider text-indigo-700">
            <Users className="size-3.5" />
            Community & History • Tandem Log
          </p>
          <h1 className="mt-2 text-4xl font-extrabold text-slate-900">Recent Language Partners</h1>
          <p className="mt-3 text-sm leading-relaxed text-slate-600">
            Reconnect with past tandem conversation partners, review notes taken during exchanges, and schedule
            follow-up sessions.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <Link
            to="/"
            className="inline-flex items-center gap-2 rounded-lg bg-indigo-700 px-4 py-2.5 text-sm font-semibold text-white shadow-md transition-colors hover:bg-indigo-800"
          >
            <UserPlus className="size-4" />
            Find New Partner
          </Link>
        </div>
      </header>

      {/* stats */}
      <section className="mx-6 mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {STATS.map((s) => (
          <StatCard key={s.label} {...s} />
        ))}
      </section>

      {/* Partners */}
      <section className="mx-6 mb-10 mt-6 grid grid-cols-1 gap-5 lg:grid-cols-2">
        {PARTNERS.map((p) => (
          <PartnerCard onSchedule={setSchedulePartner} key={p.userName} {...p} />
        ))}
      </section>
      {/* schedule condition for render */}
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
      <Footer/>
    </div>
  )
}