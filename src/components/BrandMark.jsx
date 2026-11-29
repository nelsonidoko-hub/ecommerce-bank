// The platform mark: a shopping bag on the move. `dark` is for dark backgrounds.
export default function BrandMark({ className = 'h-8 w-8', dark = false }) {
  return (
    <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
      <path d="M27 24v-5a8 8 0 0 1 16 0v5" fill="none" stroke={dark ? '#FFFFFF' : '#4338CA'} strokeWidth="4" strokeLinecap="round" />
      <rect x="19" y="24" width="34" height="32" rx="7" fill={dark ? '#FF5A36' : '#4338CA'} />
      <path d="M28 38q8 8 16 0" fill="none" stroke="#FFFFFF" strokeWidth="3.5" strokeLinecap="round" />
      <path d="M3 31h10M6 40h9M3 49h10" stroke={dark ? '#FFC233' : '#FF5A36'} strokeWidth="4" strokeLinecap="round" />
    </svg>
  )
}

