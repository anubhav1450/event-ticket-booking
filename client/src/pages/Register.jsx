import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { api } from '../api.js'

export default function Register() {
  const [form, setForm] = useState({ name: '', email: '', password: '' })
  const [error, setError] = useState('')
  const navigate = useNavigate()

  const change = (field) => (e) => setForm({ ...form, [field]: e.target.value })

  async function handleSubmit(event) {
    event.preventDefault()
    try {
      await api('/api/auth/register', { method: 'POST', body: form })
      navigate('/login')
    } catch (err) {
      setError(err.message)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="mx-auto mt-16 flex max-w-sm flex-col gap-3 p-4">
      <h1 className="text-2xl font-bold">Register</h1>
      {error && <p className="text-red-600">{error}</p>}
      <input className="border p-2" placeholder="Name" value={form.name} onChange={change('name')} />
      <input className="border p-2" placeholder="Email" value={form.email} onChange={change('email')} />
      <input className="border p-2" type="password" placeholder="Password" value={form.password}
        onChange={change('password')} />
      <button className="bg-slate-900 p-2 text-white">Register</button>
      <p>Already have an account? <Link to="/login" className="underline">Login</Link></p>
    </form>
  )
}