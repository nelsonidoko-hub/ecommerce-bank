import { Outlet } from 'react-router-dom'
import { useEffect } from 'react'
import { useSettings } from '../hooks/useSettings'
import Navbar from './Navbar'
import Cart from '../pages/Cart'
import Footer from './Footer'
import WhatsAppWidget from './WhatsAppWidget'
import AnnouncementBar from './AnnouncementBar'
import { useStoreTheme } from '../hooks/useStoreTheme'
import StoreGate from './StoreGate'
import { packComponent, knownPart } from '../storefront/parts'
import InstallPrompt from './InstallPrompt'
import { TEMPLATES } from '../utils/themes'

function PublicLayout() {
  // The wrapper carries the chosen template's colours, fonts and corners.
  // The admin area sits outside it, so it never changes with the template.
  const { className, style, layout } = useStoreTheme()
  // The template's menu bar: a pack's own component, or a style of the built-in one
  const PackNav = packComponent('nav', layout.nav)
  const { settings } = useSettings()
  // While the announcement bar shows, the menu bar sits below it, not under it
  const announcing = Boolean(settings?.announcement?.enabled && settings?.announcement?.text)
  const wrapperStyle = announcing ? { ...style, '--sf-announce': '2.25rem' } : style

  // The browser tab shows the shop's own name
  useEffect(() => {
    if (settings?.storeName) document.title = settings.storeName
  }, [settings?.storeName])

  // The phone's address bar (and the installed app's title bar) in the shop's colour
  const brand = settings?.theme?.brandColor || TEMPLATES[settings?.theme?.template]?.brand || '#ffffff'
  useEffect(() => {
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', brand)
  }, [brand])

  return (
    <div className={`${className} min-h-screen`} style={wrapperStyle}>
      {/* Visitors see "opening soon" while the shop isn't live; its owner sees a preview */}
      <StoreGate>
        <AnnouncementBar />
        {PackNav ? <PackNav /> : <Navbar variant={knownPart('nav', layout.nav, 'standard')} />}
        <Cart />
        <WhatsAppWidget />
        <Outlet />
        <Footer />
        <InstallPrompt name={settings?.storeName || 'this shop'} />
      </StoreGate>
    </div>
  )
}

export default PublicLayout