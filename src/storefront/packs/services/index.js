import ServicesHome from './ServicesHome'
import ServicesNav from './ServicesNav'

// Services: for businesses that do work rather than ship parcels (solar and
// electrical installers, cleaners, repairers). Its own menu bar and banner,
// packages instead of a product grid, and a quote form that goes to WhatsApp.
export default {
  id: 'services',
  label: 'Services',
  parts: {
    nav: {
      services: {
        label: 'Service business menu (Services pack)',
        help: 'Logo left, links to Services, Packages, Our work and Contact, and a "Get a free quote" button',
        Component: ServicesNav,
      },
    },
    home: {
      services: {
        label: 'Service business (Services pack)',
        help: 'A full-width banner, a strip of promises, services with photos, packages with a request button, steps, a gallery and a quote form',
        Component: ServicesHome,
      },
    },
  },
}
