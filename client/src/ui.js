// Shared Tailwind class strings, so every page looks the same.
// Every transition and animation has a motion-reduce: variant for people who prefer less motion.

const focusRing =
  'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2'

const button =
  `inline-flex min-h-10 items-center justify-center gap-2 rounded-lg px-4 text-sm font-semibold ` +
  `transition duration-200 active:scale-95 disabled:cursor-not-allowed disabled:active:scale-100 ` +
  `motion-reduce:transition-none motion-reduce:active:scale-100 ${focusRing}`

export const btnPrimary =
  `${button} bg-indigo-600 text-white shadow-sm hover:bg-indigo-700 ` +
  `disabled:bg-slate-200 disabled:text-slate-500 disabled:shadow-none disabled:hover:bg-slate-200`

export const btnSecondary =
  `${button} border border-slate-300 bg-white text-slate-700 hover:border-slate-400 hover:bg-slate-50 ` +
  `disabled:border-slate-200 disabled:bg-slate-100 disabled:text-slate-500 disabled:hover:bg-slate-100`

export const btnDanger =
  `${button} border border-red-300 bg-white text-red-700 hover:border-red-400 hover:bg-red-50 ` +
  `disabled:border-slate-200 disabled:bg-slate-100 disabled:text-slate-500`

// Without a width, so a field can be narrow (like the ticket count)
export const inputBase =
  'min-h-10 rounded-lg border border-slate-300 bg-white px-3 py-2 text-slate-900 ' +
  'placeholder:text-slate-500 transition duration-200 focus:border-indigo-500 focus:outline-none ' +
  'focus:ring-2 focus:ring-indigo-200 motion-reduce:transition-none'

export const input = `w-full ${inputBase}`

export const label = 'mb-1 block text-sm font-medium text-slate-700'

// Colours for event banners (written out in full so Tailwind can see them)
export const bannerGradients = [
  'from-indigo-600 via-violet-600 to-fuchsia-500',
  'from-sky-600 via-indigo-600 to-violet-600',
  'from-rose-500 via-pink-600 to-purple-600',
  'from-amber-500 via-orange-500 to-rose-500',
  'from-emerald-500 via-teal-600 to-sky-600',
  'from-slate-700 via-indigo-700 to-sky-600',
]

export const card = 'rounded-xl border border-slate-200 bg-white shadow-sm'

// Gentle lift when the pointer is over a card
export const cardHover =
  'transition duration-200 hover:-translate-y-0.5 hover:shadow-md motion-reduce:transition-none ' +
  'motion-reduce:hover:translate-y-0'

// A link inside text, with an underline that slides in
export const link =
  `rounded-sm font-medium text-indigo-700 bg-gradient-to-r from-indigo-600 to-indigo-600 bg-[length:0%_2px] ` +
  `bg-bottom bg-no-repeat pb-0.5 transition-[background-size] duration-200 hover:bg-[length:100%_2px] ` +
  `motion-reduce:transition-none ${focusRing}`

// List items fade in one after the other. Use with style={stagger(index)}.
export const listItemIn = 'animate-fade-in-up motion-reduce:animate-none'
export const stagger = (index) => ({ animationDelay: `${Math.min(index, 8) * 50}ms` })
