import logo from '../assets/logo.svg'
import { Link, NavLink } from 'react-router-dom'
import { Bell, ChevronDown } from 'lucide-react'

const links = [
  { to: '/', label: 'Home', end: true },
  { to: '/scheduled-sessions', label: 'Sessions' },
  { to: '/user-progress', label: 'Progress' },
  { to: '/recent-partners', label: 'Partners' },
]

const linkClass = ({ isActive }: { isActive: boolean }) =>
  `whitespace-nowrap border-b-2 px-1 py-2 text-sm font-medium transition-colors ${
    isActive
      ? 'border-indigo-700 text-slate-900'
      : 'border-transparent text-slate-500 hover:text-indigo-700'
  }`

export default function Navbar() {
  return (
    <header className="bg-white">
      <nav className="mx-auto flex h-20 max-w-7xl items-center px-5 sm:px-8">
        <Link to="/" className="group flex shrink-0 items-center gap-3">
          <img
            src={logo}
            alt="SyncTalk logo"
            className="size-10 transition-transform duration-200 group-hover:scale-105"
          />
          <span className="text-lg font-semibold text-slate-900 transition-colors group-hover:text-indigo-700">
            SyncTalk
          </span>
        </Link>

        <ul className="ml-auto flex items-center gap-8">
          {links.map(({ to, label, end }) => (
            <li key={to}>
              <NavLink to={to} end={end} className={linkClass}>
                {label}
              </NavLink>
            </li>
          ))}
        </ul>

        <div className="ml-12 flex shrink-0 items-center gap-5">
          <button
            type="button"
            aria-label="Notifications"
            className="grid size-9 place-items-center text-slate-700 hover:text-indigo-700"
          >
            <Bell className="size-5" />
          </button>
          <NavLink to="/profile" aria-label="Open profile" className="flex items-center gap-2">
            <span className="grid size-10 place-items-center rounded-full bg-indigo-50 text-xs font-semibold text-indigo-800">
              ST
            </span>
            <ChevronDown className="size-4 text-slate-500" />
          </NavLink>
        </div>
      </nav>
    </header>
  )
}