import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom'
import { getRole, getToken } from '../api.js'
import { btnSecondary } from '../ui.js'

// A menu link: an underline slides in on hover and stays under the page we are on
const menuLink = ({ isActive }) =>
  `relative rounded-md px-3 py-2 text-sm font-medium transition-colors duration-200 motion-reduce:transition-none ` +
  `focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 ` +
  `after:absolute after:inset-x-3 after:bottom-0.5 after:h-0.5 after:origin-left after:rounded-full after:bg-indigo-600 ` +
  `after:transition-transform after:duration-200 motion-reduce:after:transition-none hover:after:scale-x-100 ` +
  (isActive ? 'text-indigo-700 after:scale-x-100' : 'text-slate-600 hover:text-slate-900 after:scale-x-0')

export default function Navbar() {
  useLocation() // makes the menu update after login and logout
  const navigate = useNavigate()

  if (!getToken()) return null

  function logout() {
    localStorage.removeItem('token')
    navigate('/login')
  }

  return (
    <nav aria-label="Main" className="sticky top-0 z-20 border-b border-slate-200 bg-white/85 shadow-sm backdrop-blur">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-2 px-4 py-2">
        <Link
          to="/events"
          className="mr-2 flex items-center gap-2 rounded-md py-1 font-bold text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
        >
          <span className="grid h-8 w-8 place-items-center rounded-lg bg-gradient-to-br from-indigo-500 to-violet-600 text-white" aria-hidden="true">
            <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round">
              <path d="M3 9a2 2 0 0 0 0 6v3h18v-3a2 2 0 0 1 0-6V6H3v3Z" />
              <path d="M13 6v12" strokeDasharray="2 2" />
            </svg>
          </span>
          <span>Event Tickets</span>
        </Link>

        <div className="order-last flex w-full gap-1 sm:order-none sm:w-auto">
          <NavLink to="/events" className={menuLink}>Events</NavLink>
          {getRole() !== 'admin' && <NavLink to="/bookings" className={menuLink}>My bookings</NavLink>}
          {getRole() === 'admin' && <NavLink to="/admin" className={menuLink}>Admin</NavLink>}
        </div>

        <button onClick={logout} className={`${btnSecondary} ml-auto`}>
          <svg aria-hidden="true" viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9" />
          </svg>
          Logout
        </button>
      </div>
      <div aria-hidden="true" className="h-0.5 bg-gradient-to-r from-indigo-500 via-violet-500 to-fuchsia-500" />
    </nav>
  )
}
