const styles = {
  error: 'border-red-200 bg-red-50 text-red-800',
  success: 'border-emerald-200 bg-emerald-50 text-emerald-800',
}

// A short notice that slides in. Errors are announced right away (role="alert"),
// successes politely (role="status").
export default function Message({ type = 'success', children }) {
  return (
    <p
      role={type === 'error' ? 'alert' : 'status'}
      className={`mb-4 animate-slide-down rounded-lg border px-4 py-3 text-sm font-medium motion-reduce:animate-none ${styles[type]}`}
    >
      {type === 'success' && (
        <svg aria-hidden="true" viewBox="0 0 24 24" className="mr-2 -mt-0.5 inline h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="12" cy="12" r="10" />
          <path d="m8 12 3 3 5-6" />
        </svg>
      )}
      {children}
    </p>
  )
}
