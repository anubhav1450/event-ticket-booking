// A thin bar showing how full an event is. The server only stores the seats that are left,
// not the size of the hall, so the bar compares them with 100: a hall with 100 or more
// seats left looks full of room, and it shrinks (and turns amber, then red) as seats run out.
const FULL_BAR = 100

export default function SeatsBar({ seats }) {
  const percent = Math.max(seats > 0 ? 4 : 0, Math.min(100, (seats / FULL_BAR) * 100))
  const colour = seats <= 5 ? 'bg-red-500' : seats <= 20 ? 'bg-amber-500' : 'bg-emerald-500'

  return (
    <div aria-hidden="true" className="h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
      <div
        className={`h-full rounded-full transition-[width] duration-300 motion-reduce:transition-none ${colour}`}
        style={{ width: `${percent}%` }}
      />
    </div>
  )
}
