import { Link, NavLink } from 'react-router-dom'
import { Bell, ChevronDown, LogOut } from 'lucide-react'
import {clearTokens} from "../services/authStorage";

const links = [
  { to: '/', label: 'Home', end: true },
  { to: '/sessions', label: 'Sessions' },
  { to: '/progress', label: 'Progress' },
  { to: '/partners', label: 'Partners' },
]

const linkClass = ({ isActive }: { isActive: boolean }) =>
  `whitespace-nowrap border-b-2 px-1 py-2 text-sm font-medium transition-colors ${
    isActive
      ? 'border-indigo-700 text-slate-900'
      : 'border-transparent text-slate-500 hover:text-indigo-700'
  }`

export default function Navbar() {
  const handleLogout = () => {
    clearTokens();
  }

  return (
    <header className="relative bg-white">
      <nav className="mx-auto flex h-20 max-w-7xl items-center px-5 sm:px-8">
        <Link to="/" className="group flex cursor-pointer items-center space-x-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-600 to-indigo-700 text-sm font-extrabold text-white shadow-md shadow-indigo-600/25 transition-transform group-hover:scale-105">
            ST
          </div>
          <div>
            <span className="block text-2xl font-bold leading-none tracking-tight text-slate-900">
              SyncTalk
            </span>
            <span className="mt-1 block text-[10px] font-extrabold uppercase tracking-wider text-indigo-600">
              PEER EXCHANGE
            </span>
          </div>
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

      <button
        type="button"
        onClick={handleLogout}
        className="absolute right-16 top-1/2 flex -translate-y-1/2 items-center gap-2 text-sm font-medium text-slate-500 transition-colors hover:text-red-600"
      >
        <LogOut className="size-4" />
        Logout
      </button>
    </header>
  )
}