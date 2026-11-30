import { Link } from 'react-router-dom'
import { useSettings } from '../hooks/useSettings'

// The bar sits fixed at the very top of the shop, above the menu bar. Its
// height (h-9 = 36px) is shared through the --sf-announce CSS variable set in
// PublicLayout, which the navbar uses to sit directly below it, so the bar
// never covers the menu.
export const ANNOUNCEMENT_BAR_HEIGHT = 36

function AnnouncementBar() {
  const { settings } = useSettings()
  const { enabled, text, link } = settings.announcement

  if (!enabled || !text) return null

  const isExternal = /^https?:\/\//.test(link || '')
  const className = 'hover:underline'

  return (
    <>
    {/* Keeps the page below from sliding under the fixed bar */}
    <div className="h-9" aria-hidden="true" />
    <div className="fixed inset-x-0 top-0 z-40 h-9 w-full bg-black text-white text-xs sm:text-sm px-4 flex items-center justify-center text-center">
      <span className="truncate">
        {link ? (
          isExternal ? (
            <a href={link} target="_blank" rel="noreferrer" className={className}>
              {text}
            </a>
          ) : (
            <Link to={link} className={className}>
              {text}
            </Link>
          )
        ) : (
          text
        )}
      </span>
    </div>
    </>
  )
}

export default AnnouncementBar