import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { api } from '../api.js'
import AuthLayout from '../components/AuthLayout.jsx'
import Message from '../components/Message.jsx'
import Spinner from '../components/Spinner.jsx'
import { btnPrimary, input, label, link } from '../ui.js'

export default function Register() {
  const [form, setForm] = useState({ name: '', email: '', password: '' })
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const navigate = useNavigate()

  const change = (field) => (e) => setForm({ ...form, [field]: e.target.value })

  async function handleSubmit(event) {
    event.preventDefault()
    setSubmitting(true)
    try {
      await api('/api/auth/register', { method: 'POST', body: form })
      navigate('/login')
    } catch (err) {
      setError(err.message)
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <AuthLayout
      title="Create your account"
      subtitle="It takes a minute. Then you can book tickets."
      footer={<>Already have an account? <Link to="/login" className={link}>Login</Link></>}
    >
      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        {error && <Message type="error">{error}</Message>}
        <div>
          <label htmlFor="name" className={label}>Name</label>
          <input id="name" className={input} placeholder="Name" autoComplete="name" value={form.name} onChange={change('name')} />
        </div>
        <div>
          <label htmlFor="email" className={label}>Email</label>
          <input id="email" className={input} placeholder="Email" autoComplete="email" inputMode="email"
            value={form.email} onChange={change('email')} />
        </div>
        <div>
          <label htmlFor="password" className={label}>Password</label>
          <input id="password" className={input} type="password" placeholder="Password" autoComplete="new-password"
            value={form.password} onChange={change('password')} />
          <p className="mt-1 text-xs text-slate-600">At least 6 characters.</p>
        </div>
        <button className={`${btnPrimary} w-full`} disabled={submitting}>
          {submitting && <Spinner />}Register
        </button>
      </form>
    </AuthLayout>
  )
}
