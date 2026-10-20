import { Link } from 'react-router-dom'
import { useEffect, useState } from 'react'
import NavBar from '../components/Navbar'
import AppBackground from '../components/app-background'
import PartnerCard, { type Partner } from '../components/PartnersCard'
import Footer from '../components/Footer'
import ScheduleModal from '../components/ScheduleModal'
import Loading from '../components/LoadingData'
import { Users, UserPlus } from 'lucide-react';
import { StatCard, formatStatsForUI, type StatCardProps } from '../components/StateCard'

export interface ApiStatsResponse {
  totalPartners: number;
  monthlyPartnersGained: number;
  onlineNowCount: number;
  favoritePartnersCount: number;
  mutualRating: number;
  totalCompletedCalls: number;
}

export default function RecentPartners() {

  const [schedulePartner, setSchedulePartner] = useState<string | null>(null)
  const [is_loading, setLoading] = useState<boolean>(true);
  const [stats, setStats] = useState<StatCardProps[]>([]);
  const [partners, setPartners] = useState<Partner[]>([]);

  useEffect(() => {
    async function getRecentPageStat() {
      try {
        const response = await fetch('/api/recent-partners/stat');
        const json = await response.json();
        const formattedStats = formatStatsForUI(json);
        setStats(formattedStats);
      }
      catch (error) {
        console.log("Failed to get the recent page stat:", error);
      }
    }
    getRecentPageStat()
  }, []);

  useEffect(() => {
    async function loadPartners() {
      try {
        const response = await fetch('/api/recent-partners/partners');
        const json = await response.json();
        setPartners(json);
      }
      catch (error) {
        console.log('failed to load partners data:', error);
      }
      finally {
        setLoading(false);
      }
    }

    loadPartners();
  }, []);

  if (is_loading) {
    return (
      <Loading />
    );
  };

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
        {stats.map((s) => (
          <StatCard key={s.label} {...s} />
        ))}
      </section>

      {/* Partners */}
      <section className="mx-6 mb-10 mt-6 grid grid-cols-1 gap-5 lg:grid-cols-2">
        {partners.map((p) => (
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
      <Footer />
    </div>
  )
}