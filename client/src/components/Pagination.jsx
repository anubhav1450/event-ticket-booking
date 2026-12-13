// Previous / Next buttons. Shows nothing when everything fits on one page.
export default function Pagination({ page, totalPages, onChange }) {
  if (totalPages <= 1) return null

  return (
    <div className="my-4 flex items-center justify-center gap-3">
      <button onClick={() => onChange(page - 1)} disabled={page <= 1} className="border px-3 py-1 disabled:opacity-40">
        Previous
      </button>
      <span>Page {page} of {totalPages}</span>
      <button onClick={() => onChange(page + 1)} disabled={page >= totalPages} className="border px-3 py-1 disabled:opacity-40">
        Next
      </button>
    </div>
  )
}
