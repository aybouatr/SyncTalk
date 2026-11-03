import { Link } from 'react-router-dom'

export default function Footer() {
  const links = [
    { label: 'Privacy Policy', href: '/privacy' },
    { label: 'Terms of Service', href: '/terms' },
    { label: 'Diagnostics', href: '#' },
    { label: 'Support', href: '#' },
  ]

  return (
    <footer className="mt-10 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 bg-white px-6 py-4 text-xs text-slate-600">
      <div className="flex flex-wrap items-center gap-3">
        <span>© {new Date().getFullYear()} SyncTalk P2P Communication. All rights reserved.</span>
        <span className="rounded-full border border-indigo-100 bg-indigo-50 px-2.5 py-0.5 text-[10px] font-semibold text-indigo-700">
          WebRTC Mesh Active
        </span>
      </div>

      <nav className="flex items-center gap-6">
        {links.map((link) => (
          link.href === '#' ? (
            <a key={link.label} href="#" className="transition-colors hover:text-indigo-700">
              {link.label}
            </a>
          ) : (
            <Link key={link.label} to={link.href} className="transition-colors hover:text-indigo-700">
              {link.label}
            </Link>
          )
        ))}
      </nav>
    </footer>
  )
}