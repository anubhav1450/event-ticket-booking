// The centered card shared by the Login and Register pages
export default function AuthLayout({ title, subtitle, footer, children }) {
  return (
    <main className="mx-auto flex min-h-screen w-full max-w-md flex-col justify-center px-4 py-10">
      <div className="mb-6 flex flex-col items-center text-center animate-fade-in motion-reduce:animate-none">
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
    </main>
  )
}
