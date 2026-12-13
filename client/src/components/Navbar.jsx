import { Link, useLocation, useNavigate } from 'react-router-dom'
import { getRole, getToken } from '../api.js'

export default function Navbar() {
  useLocation() // makes the menu update after login and logout
  const navigate = useNavigate()

  if (!getToken()) return null

  function logout() {
    localStorage.removeItem('token')
    navigate('/login')
  }

  return (
    <nav className="flex gap-4 bg-slate-900 p-3 text-white">
      <Link to="/events">Events</Link>
      {getRole() !== 'admin' && <Link to="/bookings">My bookings</Link>}
      {getRole() === 'admin' && <Link to="/admin">Admin</Link>}
      <button onClick={logout} className="ml-auto">Logout</button>
    </nav>
  )
}