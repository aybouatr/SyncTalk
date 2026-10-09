import logo from '../assets/logo.svg'
import OnlineStatusBadge from '../components/OnlineStatusBadge'
import { Link, NavLink } from 'react-router-dom'

const links = [
  { to: '/',                label: 'Home',                end: true },
  { to: '/device-check',    label: 'Audio & Video Check' },
  { to: '/user-progress',        label: 'My Progress' },
  { to: '/recent-partners', label: 'Recent Partners' },
  { to: '/scheduled-sessions', label: 'Sessions' },
]

const linkClass = ({ isActive }: { isActive: boolean }) =>
  `rounded-md px-3 py-1.5 text-sm font-medium transition-colors ${
    isActive ? 'bg-indigo-100 text-indigo-900' : 'text-slate-600 hover:text-indigo-700'
  }`

export default function NavBar() {
  return (
    <nav className="flex items-center justify-between border-b border-gray-100 bg-white px-8 py-3 shadow-md">
      {/* left: logo + online badge */}
      <div className="flex items-center space-x-4">
        <Link to="/" className="group flex items-center gap-2">
          <img
            src={logo}
            alt="Synctalk Logo"
            className="size-8 transition-transform duration-200 group-hover:scale-110"
          />
          <span className="text-xl font-bold tracking-wider text-gray-900 transition-colors duration-200 group-hover:text-blue-600">
            Synctalk
          </span>
        </Link>

        <OnlineStatusBadge className='ml-15'/>
      </div>

      {/* middle: page links */}
      <ul className="flex items-center gap-2">
        {links.map(({ to, label, end }) => (
          <li key={to}>
            <NavLink to={to} end={end} className={linkClass}>
              {label}
            </NavLink>
          </li>
        ))}
      </ul>

      {/* right: profile */}
      <NavLink to="/profile" className="group flex items-center gap-2.5">
        <span className="flex size-8 items-center justify-center overflow-hidden rounded-full border border-gray-200 bg-blue-50 text-xs font-bold text-blue-700 transition-colors group-hover:border-blue-500">
          ST
        </span>
        <span className="whitespace-nowrap text-sm font-medium text-gray-700 transition-colors group-hover:text-blue-600">
          Profile
        </span>
      </NavLink>
    </nav>
  )
}