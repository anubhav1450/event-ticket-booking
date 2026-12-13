import { card } from '../ui.js'

// Grey cards that pulse while a list is loading
export default function ListSkeleton({ count = 4 }) {
  return (
    <div role="status" className="flex flex-col gap-4">
      <span className="sr-only">Loading…</span>
      {Array.from({ length: count }, (_, i) => (
        <div key={i} aria-hidden="true" className={`${card} flex animate-pulse items-center gap-4 p-4 motion-reduce:animate-none`}>
          <div className="h-16 w-16 shrink-0 rounded-lg bg-slate-200" />
          <div className="flex-1 space-y-3">
            <div className="h-4 w-2/5 rounded bg-slate-200" />
            <div className="h-3 w-3/5 rounded bg-slate-200" />
            <div className="h-3 w-1/4 rounded bg-slate-200" />
          </div>
          <div className="hidden h-10 w-24 rounded-lg bg-slate-200 sm:block" />
        </div>
      ))}
    </div>
  )
}
