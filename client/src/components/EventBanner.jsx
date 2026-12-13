import { bannerGradients } from '../ui.js'

// Picks the same gradient every time for the same text, so an event keeps its colours.
// No pictures: just a gradient with a soft pattern, so nothing is loaded from outside.
function gradientFor(text = '') {
  let hash = 0
  for (const char of text) hash = (hash * 31 + char.charCodeAt(0)) >>> 0
  return bannerGradients[hash % bannerGradients.length]
}

// The coloured top of an event card. `seed` (the category or code) decides the colours.
// Decoration only, so screen readers skip it; children (like the date badge) are still read.
export default function EventBanner({ seed, className = 'h-28', children }) {
  return (
    <div className={`relative overflow-hidden bg-gradient-to-br ${gradientFor(seed)} ${className}`}>
      <svg aria-hidden="true" className="absolute inset-0 h-full w-full text-white/15" fill="none">
        <defs>
          <pattern id="banner-dots" width="22" height="22" patternUnits="userSpaceOnUse">
            <circle cx="3" cy="3" r="2" fill="currentColor" />
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill="url(#banner-dots)" />
        <circle cx="88%" cy="-10%" r="70" fill="currentColor" />
        <circle cx="70%" cy="120%" r="60" fill="currentColor" />
      </svg>
      {children}
    </div>
  )
}
