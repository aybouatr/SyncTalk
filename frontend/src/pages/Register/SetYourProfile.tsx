import Navbar from "../Login/Navbar";
import StepProgress from "../../components/Register/StepProgress";

const MONTHS = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];

const DAYS = Array.from({ length: 31 }, (_, i) => i + 1);

const currentYear = new Date().getFullYear();
const YEARS = Array.from({ length: 100 }, (_, i) => currentYear - i);

export default function SetYourProfile()
{
    return (
        <>
        <Navbar />
        <main className="mx-auto w-full max-w-lg px-5 pt-28 pb-12">
            <header className="mb-8 space-y-4">
                <StepProgress current={2} total={3} />
                <h1 className=" mb-3 text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-100 sm:text-4xl">
                set your profile
                </h1>

                <div className="space-y-1 text-sm leading-6 text-slate-500 dark:text-slate-400">
                    <p>SyncTalk is a community built on safety and trust.</p>
                    <p>Please enter accurate information.</p>
                </div>
            </header>
            <fieldset
            </div>
        </main>
        </>
    );
}