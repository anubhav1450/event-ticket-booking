import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { api } from '../api.js'

export default function Login() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const navigate = useNavigate()

  async function handleSubmit(event) {
    event.preventDefault() // stops the page from reloading
    try {
      const { token } = await api('/api/auth/login', { method: 'POST', body: { email, password } })
      localStorage.setItem('token', token)
      navigate('/events')
    } catch (err) {
      setError(err.message)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="mx-auto mt-16 flex max-w-sm flex-col gap-3 p-4">
      <h1 className="text-2xl font-bold">Login</h1>
      {error && <p className="text-red-600">{error}</p>}
      <input className="border p-2" placeholder="Email" value={email}
        onChange={(e) => setEmail(e.target.value)} />
      <input className="border p-2" type="password" placeholder="Password" value={password}
        onChange={(e) => setPassword(e.target.value)} />
      <button className="bg-slate-900 p-2 text-white">Login</button>
      <p>New here? <Link to="/register" className="underline">Register</Link></p>
    </form>
  )
}