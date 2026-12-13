import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import Login from './pages/Login.jsx'
import Register from './pages/Register.jsx'
import Events from './pages/Events.jsx'
import Admin from './pages/Admin.jsx'
import MyBookings from './pages/MyBookings.jsx'
import Navbar from './components/Navbar.jsx'
import Footer from './components/Footer.jsx'
export default function App() {
  return (
    <BrowserRouter>
    <div className="flex min-h-screen flex-col">
    <Navbar />
    <div className="flex flex-1 flex-col">
      <Routes>
        <Route path="/" element={<Navigate to="/login" />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/events" element={<Events />} />
        <Route path="/admin" element={<Admin />} />
        <Route path="/bookings" element={<MyBookings />} />
      </Routes>
    </div>
    <Footer />
    </div>
    </BrowserRouter>
  )
}