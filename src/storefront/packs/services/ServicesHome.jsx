import { useEffect } from 'react'
import { PackagesSection } from '../../../components/sections/ServiceSections'
import ServicesHero from './ServicesHero'

// The Services homepage, matching the Jim Tech design:
//   - its own full-width banner (first slide of Admin → Hero Banner)
//   - product rows shown as packages (big priced cards with a request button)
//   - every other section in the merchant's order, edge to edge
// Props come from pages/Home.jsx.
function ServicesHome({ settings, sections, renderSection, productsFor, onHeroReady }) {
  // Arriving from another page at /#quote: scroll there once the page is drawn
  useEffect(() => {
    const id = window.location.hash.slice(1)
    if (!id) return
    const t = setTimeout(() => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' }), 700)
    return () => clearTimeout(t)
  }, [])
  const hasWork = sections.some((s) => s.type === 'gallery')
  return (
    <div className="sf-services">
      {sections.map((s) => {
        if (s.type === 'hero')
          return (
            <div key={s.id} className="sf-block" data-type="hero">
              <ServicesHero settings={settings} hasWork={hasWork} onReady={onHeroReady} />
            </div>
          )
        if (s.type === 'products')
          return (
            <div key={s.id} className="sf-block" data-type="products">
              <PackagesSection data={s.data || {}} products={productsFor(s.data || {})} whatsappNumber={settings.whatsappNumber} />
            </div>
          )
        return renderSection(s)
      })}
    </div>
  )
}

export default ServicesHome
