import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { api } from '../api.js'
import AuthLayout from '../components/AuthLayout.jsx'
import Message from '../components/Message.jsx'
import Spinner from '../components/Spinner.jsx'
import { btnPrimary, input, label, link } from '../ui.js'

export default function Login() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const navigate = useNavigate()

  async function handleSubmit(event) {
    event.preventDefault() // stops the page from reloading
    setSubmitting(true)
    try {
      const { token } = await api('/api/auth/login', { method: 'POST', body: { email, password } })
      localStorage.setItem('token', token)
      navigate('/events')
    } catch (err) {
      setError(err.message)
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <AuthLayout
      title="Welcome back"
      subtitle="Log in to book tickets and see your bookings."
      footer={<>New here? <Link to="/register" className={link}>Create an account</Link></>}
    >
      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        {error && <Message type="error">{error}</Message>}
        <div>
          <label htmlFor="email" className={label}>Email</label>
          <input id="email" className={input} placeholder="Email" autoComplete="email" inputMode="email"
            value={email} onChange={(e) => setEmail(e.target.value)} />
        </div>
        <div>
          <label htmlFor="password" className={label}>Password</label>
          <input id="password" className={input} type="password" placeholder="Password" autoComplete="current-password"
            value={password} onChange={(e) => setPassword(e.target.value)} />
        </div>
        <button className={`${btnPrimary} w-full`} disabled={submitting}>
          {submitting && <Spinner />}Login
        </button>
      </form>
    </AuthLayout>
  )
}
