import HeroImage from '../../public/hero-image.png'
import { Search, Globe, ChartNoAxesColumn, ChevronDown } from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import useLanguages from '../services/languages.API'

type FilterSelectProps = {
    icon: LucideIcon
    label: string
    options: string[]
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

    const {data : languages = [], isLoading} = useLanguages();

    if (isLoading) return <div>Loading...</div>;

    console.log('data arived ', languages[0][0]);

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

interface PartnerCardProps {

}

function PartnerCard() {
    return (
        <div>

        </div>
    );
}

function PartnersSectionView() {

    return (
        <section>
            <div>
                <h1 className='text-indigo-900 text-2xl pt-3 font-bold'>
                    Available partners
                </h1>
                <p className='mt-2 max-w-lg text-[17px] leading-6 text-[#5576b5]'>
                    Find someone online or schedule a session at your convenience.
                </p>
            </div>

        </section>
    );
}

export default function RecentPartnersView() {
    return (
        <main className="mx-auto max-w-7xl px-5 sm:px-8">
            <HeroSection />
            <SearchBar />
            <PartnersSectionView />
        </main>
    )
}