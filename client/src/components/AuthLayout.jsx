const perks = [
  'Browse upcoming events and search by name, venue or date',
  'Book your seats in a few clicks',
  'See your tickets and cancel before the event starts',
]

// The Login and Register pages: a form card, with a colourful panel beside it on wide screens
export default function AuthLayout({ title, subtitle, footer, children }) {
  return (
    <main className="mx-auto grid min-h-screen w-full max-w-5xl items-center gap-10 px-4 py-10 lg:grid-cols-2">
      <aside className="relative hidden animate-fade-in overflow-hidden rounded-3xl bg-gradient-to-br from-indigo-700 via-violet-700 to-fuchsia-600 p-10 text-white shadow-xl shadow-indigo-200 motion-reduce:animate-none lg:block">
        <div aria-hidden="true" className="absolute -right-16 -top-16 h-56 w-56 rounded-full bg-white/10" />
        <div aria-hidden="true" className="absolute -bottom-20 -left-10 h-64 w-64 rounded-full bg-white/10" />
        <div className="relative">
          <span className="grid h-12 w-12 place-items-center rounded-2xl bg-white/20" aria-hidden="true">
            <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round">
              <path d="M3 9a2 2 0 0 0 0 6v3h18v-3a2 2 0 0 1 0-6V6H3v3Z" />
              <path d="M13 6v12" strokeDasharray="2 2" />
            </svg>
          </span>
          <p className="mt-6 text-3xl font-extrabold leading-tight tracking-tight">Live events, one click away.</p>
          <ul className="mt-6 space-y-3 text-indigo-50">
            {perks.map((perk) => (
              <li key={perk} className="flex gap-3">
                <svg aria-hidden="true" viewBox="0 0 24 24" className="mt-0.5 h-5 w-5 shrink-0" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                  <circle cx="12" cy="12" r="10" />
                  <path d="m8 12 3 3 5-6" />
                </svg>
                <span>{perk}</span>
              </li>
            ))}
          </ul>
        </div>
      </aside>

      <div className="mx-auto w-full max-w-md">
        <div className="mb-6 flex flex-col items-center text-center animate-fade-in motion-reduce:animate-none lg:hidden">
          <span className="grid h-12 w-12 place-items-center rounded-2xl bg-gradient-to-br from-indigo-500 to-violet-600 text-white shadow-lg shadow-indigo-200" aria-hidden="true">
            <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round">
              <path d="M3 9a2 2 0 0 0 0 6v3h18v-3a2 2 0 0 1 0-6V6H3v3Z" />
              <path d="M13 6v12" strokeDasharray="2 2" />
            </svg>
          </span>
          <p className="mt-3 text-lg font-bold text-slate-900">Event Tickets</p>
          <p className="text-sm text-slate-600">Find an event. Grab your seats.</p>
        </div>

        <div className="animate-fade-in-up overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xl shadow-indigo-100/60 motion-reduce:animate-none">
          <div className="h-1.5 bg-gradient-to-r from-indigo-500 via-violet-500 to-fuchsia-500" />
          <div className="p-6 sm:p-8">
            <h1 className="text-2xl font-bold">{title}</h1>
            <p className="mt-1 text-sm text-slate-600">{subtitle}</p>
            <div className="mt-6">{children}</div>
          </div>
        </div>

        <p className="mt-6 text-center text-sm text-slate-600">{footer}</p>
      </div>
    </main>
  )
}
