const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000'

export const getToken = () => localStorage.getItem('token')

// Reads the role from the middle part of the token
export function getRole() {
  const token = getToken()
  return token ? JSON.parse(atob(token.split('.')[1])).role : null
}

// Sends a request to the backend and returns the JSON answer
export async function api(path, { method = 'GET', body } = {}) {
  const token = getToken()
  const res = await fetch(API_URL + path, {
    method,
    headers: {
      'Content-Type': 'application/json',
      ...(token && { Authorization: `Bearer ${token}` }),
    },
    body: body && JSON.stringify(body),
  })

  if (res.status === 204) return null
  const data = await res.json()
  if (!res.ok) throw new Error(data.message)
  return data
}