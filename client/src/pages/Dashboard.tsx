import { useEffect, useState } from 'react'
import NavBar from '../components/navBar'
import Button from '../components/Button'
import Footer from '../components/Footer'
import AppBackground from '../components/app-background'
import second_logo from '../../public/logo.png'
import Container from '../components/Container'
import VideoCallHomeImage from '../../public/vedio-call-home-image.jpg'
import HighlightCard from '../components/high-light-card'
import DeviceField from '../components/device-failed'
import CardLink from '../components/card-link'
import { ArrowRight, CheckCircle2, DoorOpen, Hash, MessagesSquare, Mic, 
  ShieldCheck, SlidersHorizontal, Timer, 
  TrendingUp, Video, Volume2, Zap } from 'lucide-react'

interface DashboardData {
  username: string;
  memberStatus: string;
  languages: { learning: string; native: string };
  onlinePartnersCount: number;
  matchTime: string;
  availableLanguages: string;
  deviceInfo: {
    camera: { status: string; value: string };
    microphone: { status: string; value: string };
    sensitivityDb: string;
    activeBars: number;
  };
  highlights: {
    speakingPractice: { sessionsDone: number; spokenTime: string; badgeText: string };
    recentPartner: { name: string; languages: string; time: string; duration: string; avatarInitials: string };
    telemetry: { latency: string; protocol: string };
  };
}

export default function Dashboard() {
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [onlineUsers, setOnlineUsers] = useState<string>('0');

  useEffect(() => {
    async function getOnlineUsersCount() {
      try {
        const response = await fetch('/api/notification/online-users');
        const json = await response.json();
        setOnlineUsers(json.onlineUsers);
      }
      catch(error) {
        console.log("Failed to get the online users count:", error);
      }
    }

    getOnlineUsersCount();
  }, []);

  useEffect(() => {
    async function getDashboardData() {
      try {
        const response = await fetch('/api/dashboard');
        const json = await response.json();
        setData(json);
      } catch (error) {
        console.error("Failed to load dashboard data:", error);
      } finally {
        setLoading(false);
      }
    }

    getDashboardData();
  }, []);

  const controls = [
    { Icon: Mic, label: 'Microphone' },
    { Icon: Video, label: 'Camera' },
    { Icon: Volume2, label: 'Speaker' },
  ]

  if (loading || !data) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <p className="text-slate-500 font-medium">Loading your dashboard...</p>
      </div>
    );
  }

  return (
    <div>
      <NavBar />
      <AppBackground />

      {/* welcome card */}
      <Container className="mx-6 mt-6 flex items-center justify-between gap-4 rounded-xl border border-slate-100 bg-white px-6 py-5 shadow-sm">
        <div className="flex min-w-0 items-center gap-4">
          <div className="shrink-0 rounded-lg bg-indigo-50 p-1.5">
            <img src={second_logo} alt="second-logo" className="size-10 rounded-md bg-slate-900 p-2" />
          </div>

          <div className="min-w-0">
            <div className="flex items-center gap-3">
              <h1 className="text-xl font-bold text-slate-900">Welcome back, {data.username}</h1>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-indigo-100 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-indigo-700">
                <span className="size-1.5 rounded-full bg-indigo-700" />
                {data.memberStatus}
              </span>
            </div>
            <p className="mt-1 truncate text-sm text-slate-600">
              Practicing:{' '}
              <strong className="font-semibold text-slate-900">{data.languages.learning} & {data.languages.native}</strong>
              {' '}• Connect 1-on-1 with native speakers worldwide for 15-minute speaking practice sessions
            </p>
          </div>
        </div>

        <span className="hidden shrink-0 items-center gap-2 rounded-full border border-emerald-100 bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-slate-700 sm:inline-flex">
          <span className="size-2 rounded-full bg-emerald-600" />
          Camera & Mic Ready
        </span>
      </Container>

      {/* two cards: 3/5 + 2/5, same height */}
      <div className="mx-6 my-6 grid grid-cols-1 gap-5 lg:grid-cols-5">
        {/* LEFT */}
        <Container className="min-w-0 rounded-xl border border-slate-100 bg-white p-8 shadow-sm lg:col-span-3">
          <h2 className="text-[11px] font-bold uppercase tracking-wider text-indigo-700">
            Instant Language Exchange
          </h2>
          <h3 className="mt-3 max-w-xl text-4xl font-extrabold leading-tight text-slate-900">
            Practice Speaking with a Native Speaker
          </h3>
          <p className="mt-4 max-w-lg text-[15px] leading-relaxed text-slate-600">
            Connect instantly with a fluent peer. Split your 15-minute session equally (7.5 min each) to practice natural conversation, build vocabulary, and gain fluency.
          </p>

          {/* status banner */}
          <div className="mt-6 flex flex-wrap items-center gap-x-2 gap-y-1 rounded-lg border border-indigo-100 bg-indigo-50 px-4 py-3 text-xs text-slate-600">
            <span className="size-2 rounded-full bg-emerald-600" />
            <span className="font-bold text-slate-900">{onlineUsers} partners online</span>
            <span>•</span>
            <span>{data.availableLanguages}</span>
            <span className="rounded-full bg-indigo-100 px-2 py-0.5 font-semibold text-indigo-700">
              Avg match time: {data.matchTime}
            </span>
          </div>

          {/* main button */}
          <Button
            type="button"
            className="group mt-4 flex w-full cursor-pointer items-center justify-center gap-3 rounded-lg bg-indigo-700 px-6 py-3.5 text-sm font-semibold tracking-wide text-white shadow-md transition-all duration-200 hover:bg-indigo-800 hover:shadow-lg"
          >
            Match & Start Conversation
            <ArrowRight className="size-5 transition-transform group-hover:translate-x-1" />
          </Button>

          <div className="mt-3 flex items-center justify-between text-xs text-slate-500">
            <span className="inline-flex items-center gap-1.5">
              <CheckCircle2 className="size-3.5 text-emerald-600" />
              15-minute structured exchange
            </span>
            <span>Camera & mic start ready</span>
          </div>

          {/* divider */}
          <div className="my-6 flex items-center gap-4">
            <div className="h-px flex-1 bg-slate-200" />
            <span className="text-[10px] font-semibold uppercase tracking-widest text-slate-400">
              Or enter invite code
            </span>
            <div className="h-px flex-1 bg-slate-200" />
          </div>

          {/* invite row */}
          <div className="flex gap-3">
            <div className="relative flex-1">
              <Hash className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                placeholder="Enter private room invitation code"
                className="w-full rounded-lg border border-indigo-100 bg-indigo-50 py-2.5 pl-9 pr-3 text-sm text-slate-700 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>
            <Button
              type="button"
              className="inline-flex shrink-0 cursor-pointer items-center gap-2 rounded-lg border border-indigo-100 bg-indigo-50 px-4 py-2.5 text-sm font-semibold text-slate-800 transition-colors hover:bg-indigo-100"
            >
              <DoorOpen className="size-4" />
              Join Practice Room
            </Button>
          </div>
        </Container>

        {/* RIGHT */}
        <Container className="min-w-0 rounded-xl border border-slate-100 bg-white p-6 shadow-sm lg:col-span-2">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <Video className="size-5 text-indigo-700" />
              <h2 className="text-sm font-bold text-slate-900">AV & Device Check</h2>
            </div>
            <span className="rounded-full border border-indigo-100 bg-indigo-50 px-2.5 py-1 text-[10px] font-semibold text-indigo-700">
              Speaking Preview
            </span>
          </div>

          {/* preview with overlays */}
          <div className="relative mt-4 overflow-hidden rounded-lg border border-slate-100">
            <img src={VideoCallHomeImage} alt="video-call-home-image" className="h-56 w-full object-cover" />

            <span className="absolute left-3 top-3 inline-flex items-center gap-1.5 rounded-md bg-slate-900/70 px-2 py-1 text-[10px] font-semibold text-white backdrop-blur-sm">
              <span className="size-1.5 rounded-full bg-emerald-400" />
              1080p @ 60fps
            </span>
            <span className="absolute right-3 top-3 rounded-md bg-white/90 px-2 py-1 text-[10px] font-semibold text-slate-700 backdrop-blur-sm">
              Local Video (You)
            </span>

            <div className="absolute bottom-3 left-1/2 flex -translate-x-1/2 items-center gap-2 rounded-full bg-white/90 px-3 py-2 shadow-md backdrop-blur-sm">
              {controls.map(({ Icon, label }) => (
                <button
                  key={label}
                  type="button"
                  aria-label={label}
                  className="grid size-8 place-items-center rounded-full bg-indigo-50 text-indigo-700 transition-colors hover:bg-indigo-100"
                >
                  <Icon className="size-4" />
                </button>
              ))}
            </div>
          </div>

          {/* device fields */}
          <div className="mt-5 space-y-4">
            <DeviceField id="camera" label="Camera source" status={data.deviceInfo.camera.status} value={data.deviceInfo.camera.value} />
            <DeviceField id="mic" label="Audio input (microphone)" status={data.deviceInfo.microphone.status} value={data.deviceInfo.microphone.value} />

            {/* sensitivity */}
            <div className="rounded-lg border border-slate-100 bg-indigo-50/60 px-3 py-3">
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-2 text-xs font-semibold text-slate-600">
                  <SlidersHorizontal className="size-3.5 text-slate-400" />
                  Input Sensitivity
                </span>
                <span className="text-xs font-bold text-emerald-700">{data.deviceInfo.sensitivityDb}</span>
              </div>
              <div className="mt-2 flex gap-1">
                {Array.from({ length: 8 }).map((_, i) => (
                  <span
                    key={i}
                    className={`h-1.5 flex-1 rounded-full ${i < data.deviceInfo.activeBars ? 'bg-emerald-700' : 'bg-slate-300'}`}
                  />
                ))}
              </div>
            </div>
          </div>
        </Container>
      </div>

      {/* Session Context & Highlights */}
      <section className="mx-6 mt-10">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-sm font-bold text-slate-900">Session Context & Highlights</h2>
          <span className="text-xs font-semibold text-slate-500">Instant telemetry snapshots</span>
        </div>

        <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
          {/* 1. speaking practice */}
          <HighlightCard
            className=''
            icon={<TrendingUp className="size-5" />}
            iconClass="bg-indigo-100 text-indigo-700"
            aside={
              <span className="rounded-full bg-emerald-50 px-2.5 py-1 text-[10px] font-bold text-emerald-700">
                {data.highlights.speakingPractice.badgeText}
              </span>
            }
            title="Speaking Practice"
            description="Consistent peer immersion tracks your path toward active fluency."
          >
            <div className="mt-4 grid grid-cols-2 gap-4 rounded-lg bg-indigo-50/60 px-4 py-3">
              <div>
                <p className="text-2xl font-bold text-slate-900">{data.highlights.speakingPractice.sessionsDone}</p>
                <p className="text-[11px] font-semibold text-slate-500">Sessions Done</p>
              </div>
              <div>
                <p className="text-2xl font-bold text-slate-900">{data.highlights.speakingPractice.spokenTime}</p>
                <p className="text-[11px] font-semibold text-slate-500">Spoken Time</p>
              </div>
            </div>
            <CardLink>View Full Progress</CardLink>
          </HighlightCard>

          {/* 2. recent partner */}
          <HighlightCard
            className=''
            icon={<MessagesSquare className="size-5" />}
            iconClass="bg-indigo-100 text-indigo-700"
            aside={<span className="text-xs font-semibold text-slate-500">{data.highlights.recentPartner.time}</span>}
            title="Recent Tandem Partner"
            description="Reconnect with familiar peers or pick up where your talk left off."
          >
            <div className="mt-4 flex items-center gap-3 rounded-lg bg-indigo-50/60 px-3 py-3">
              <div className="grid size-10 shrink-0 place-items-center rounded-full bg-gradient-to-br from-amber-500 to-orange-700 text-xs font-bold text-white">
                {data.highlights.recentPartner.avatarInitials}
              </div>
              <div className="min-w-0">
                <p className="text-sm font-bold text-slate-900">{data.highlights.recentPartner.name}</p>
                <p className="truncate text-xs text-slate-600">{data.highlights.recentPartner.languages}</p>
              </div>
              <span className="ml-auto shrink-0 text-[11px] font-semibold text-slate-500">{data.highlights.recentPartner.duration}</span>
            </div>
            <CardLink>View Partner History</CardLink>
          </HighlightCard>

          {/* 3. timers */}
          <HighlightCard
            className=''
            icon={<Timer className="size-5" />}
            iconClass="bg-emerald-100 text-emerald-700"
            aside={
              <span className="rounded-full bg-indigo-50 px-2.5 py-1 text-[10px] font-bold text-indigo-700">
                Fair Exchange
              </span>
            }
            title="Structured 50/50 Timers"
            description="Automated halfway chimes signal language swaps so both participants get equal speaking practice."
          >
            <div className="mt-4 space-y-2 rounded-lg bg-indigo-50/60 px-4 py-3 text-xs font-semibold text-slate-700">
              <p className="flex items-center gap-2">
                <ShieldCheck className="size-4 text-indigo-700" />
                {data.highlights.telemetry.protocol}
              </p>
              <p className="flex items-center gap-2">
                <Zap className="size-4 text-indigo-700" />
                {data.highlights.telemetry.latency}
              </p>
            </div>
            <p className="mt-auto flex items-center gap-2 pt-4 text-xs text-slate-600">
              <span className="size-2 rounded-full bg-emerald-600" />
              Zero install peer-to-peer browser call
            </p>
          </HighlightCard>
        </div>
      </section>

      <Footer />
    </div>
  );
}