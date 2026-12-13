import { btnSecondary } from '../ui.js'

// Previous / Next buttons. Shows nothing when everything fits on one page.
export default function Pagination({ page, totalPages, onChange }) {
  if (totalPages <= 1) return null

  return (
    <div className="mt-6 flex items-center justify-center gap-3">
      <button onClick={() => onChange(page - 1)} disabled={page <= 1} className={btnSecondary}>
        <span aria-hidden="true">←</span> Previous
      </button>
      <span className="min-w-24 text-center text-sm font-medium text-slate-700">Page {page} of {totalPages}</span>
      <button onClick={() => onChange(page + 1)} disabled={page >= totalPages} className={btnSecondary}>
        Next <span aria-hidden="true">→</span>
      </button>
    </div>
  )
}
