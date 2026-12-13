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
      {children}
    </p>
  )
}
