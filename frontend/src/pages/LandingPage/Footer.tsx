
import type { LegalPage } from "../PrivacyPolicy/PrivacyPolicy";

const links = [
  { label: "Privacy Policy", page: "privacy" as const, href: "/privacy" },
  { label: "Terms of Service", page: "terms" as const, href: "/terms" },
  { label: "Contact", href: "/contact" },
];

export default function Footer({ onOpenLegal }: { onOpenLegal?: (page: LegalPage) => void }) {
  return (
    <footer className="border-t border-slate-200 bg-white px-4 py-12 text-sm text-slate-500">
      <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-6 sm:flex-row">
        <div className="flex flex-wrap items-center justify-center gap-3 sm:justify-start">
           <div className="max-w-7xl mx-auto px-6 h-20 flex justify-between items-center">
          {/* logo */}
            <div className="h-10 w-10 rounded-xl bg-gradient-to-br from-indigo-600 to-indigo-700 flex items-center justify-center text-white font-extrabold text-sm shadow-md shadow-indigo-600/25 group-hover:scale-105 transition-transform">
              ST
            </div>
            <div>
              <span className="text-2xl font-bold tracking-tight text-slate-900 block leading-none">
                SyncTalk
              </span>
            </div>
            </div>
          <span className="font-bold text-slate-900">SyncTalk</span>
          <span className="text-xs text-slate-400">
            © {new Date().getFullYear()} SyncTalk Inc. All rights reserved.
          </span>
        </div>

        <nav aria-label="Footer" className="flex items-center gap-6 text-xs">
          {links.map((link) => (
            link.page && onOpenLegal ? (
              <button
                key={link.href}
                type="button"
                onClick={() => onOpenLegal(link.page!)}
                className="transition-colors hover:text-slate-900"
              >
                {link.label}
              </button>
            ) : (
              <a key={link.href} href={link.href} className="transition-colors hover:text-slate-900">
                {link.label}
              </a>
            )
          ))}
        </nav>
      </div>
    </footer>
  );
}