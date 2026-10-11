
const links = [
  { label: "Privacy Policy", href: "/privacy" },
  { label: "Terms of Service", href: "/terms" },
  { label: "Contact", href: "/contact" },
];

export default function Footer() {
  return (
    <footer className="border-t border-slate-200 bg-white px-4 py-12 text-sm text-slate-500 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-400">
      <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-6 sm:flex-row">
        <div className="flex flex-wrap items-center justify-center gap-3 sm:justify-start">
           <div className="max-w-7xl mx-auto px-6 h-20 flex justify-between items-center">
          {/* logo */}
            <div className="h-10 w-10 rounded-xl bg-gradient-to-br from-indigo-600 to-indigo-700 flex items-center justify-center text-white font-extrabold text-sm shadow-md shadow-indigo-600/25 group-hover:scale-105 transition-transform">
              ST
            </div>
            <div>
              <span className="text-2xl font-bold tracking-tight text-slate-900 block leading-none dark:text-slate-100">
                SyncTalk
              </span>
            </div>
            </div>
          <span className="font-bold text-slate-900 dark:text-slate-100">SyncTalk</span>
          <span className="text-xs text-slate-400">
            © {new Date().getFullYear()} SyncTalk Inc. All rights reserved.
          </span>
        </div>

        <nav aria-label="Footer" className="flex items-center gap-6 text-xs">
          {links.map((l) => (
            <a
              key={l.href}
              href={l.href}
              className="transition-colors hover:text-slate-900 dark:hover:text-slate-100"
>
              {l.label}
            </a>
          ))}
        </nav>
      </div>
    </footer>
  );
}