import { useEffect, useState } from 'react'

// A thin bar while the phone or computer has no connection, so a page that
// can't load says why instead of spinning
function OfflineBanner() {
  const [offline, setOffline] = useState(() => typeof navigator !== 'undefined' && navigator.onLine === false)
  useEffect(() => {
    const on = () => setOffline(false)
    const off = () => setOffline(true)
    window.addEventListener('online', on)
    window.addEventListener('offline', off)
    return () => {
      window.removeEventListener('online', on)
      window.removeEventListener('offline', off)
    }
  }, [])
  if (!offline) return null
  return (
    <div role="status" className="fixed inset-x-0 top-0 z-[70] bg-gray-900 px-4 py-2 text-center text-sm font-medium text-white">
      You're offline. Some things won't load until you're back online.
    </div>
  )
}

export default OfflineBanner
