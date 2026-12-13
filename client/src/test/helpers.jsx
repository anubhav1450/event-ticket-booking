import { render } from '@testing-library/react'
import { MemoryRouter, Routes, Route, useLocation } from 'react-router-dom'
import { vi } from 'vitest'

// The app only reads the role from the middle part of the token, so it does not need a real signature
export function loginAs(role = 'user') {
  const payload = btoa(JSON.stringify({ id: 'u1', role }))
  localStorage.setItem('token', `header.${payload}.signature`)
}

// Replaces fetch. The handler gets the path and the options and returns { status, body }.
// Without a status the answer is 200.
export function mockApi(handler) {
  const fetchMock = vi.fn(async (url, options = {}) => {
    const path = url.replace(/^https?:\/\/[^/]+/, '')
    const { status = 200, body } = (await handler(path, options)) ?? {}
    return { status, ok: status < 400, json: async () => body }
  })
  globalThis.fetch = fetchMock
  return fetchMock
}

// Every request made so far as "METHOD /path", in order
export const calls = (fetchMock) =>
  fetchMock.mock.calls.map(([url, options = {}]) => `${options.method || 'GET'} ${url.replace(/^https?:\/\/[^/]+/, '')}`)

// A page of events in the shape the server sends
export const pageOf = (events, overrides = {}) => ({
  events, page: 1, limit: 10, total: events.length, totalPages: 1, ...overrides,
})

export const sentBody = (options) => JSON.parse(options.body)

function ShowPath() {
  return <p data-testid="path">{useLocation().pathname}</p>
}

// Renders the page inside a router, and shows the current path so tests can see redirects
export function renderPage(ui, { path = '/' } = {}) {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <Routes>
        <Route path="*" element={<>{ui}<ShowPath /></>} />
      </Routes>
    </MemoryRouter>,
  )
}
