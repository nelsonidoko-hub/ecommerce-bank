import { PackagesSection } from '../../../components/sections/ServiceSections'

// The Services homepage. The merchant's sections in their order, except:
//   - product rows show as packages (big priced cards with a request button)
//   - every section sits edge to edge, each with its own background, so the
//     page reads as one designed site rather than a shop
// Props come from pages/Home.jsx.
function ServicesHome({ settings, sections, renderSection, productsFor }) {
  return (
    <div className="sf-services">
      {sections.map((s) =>
        s.type === 'products' ? (
          <div key={s.id} className="sf-block" data-type="products">
            <PackagesSection data={s.data || {}} products={productsFor(s.data || {})} whatsappNumber={settings.whatsappNumber} />
          </div>
        ) : (
          renderSection(s)
        )
      )}
    </div>
  )
}

export default ServicesHome
