import ServicesHome from './ServicesHome'

// Services: for businesses that do work rather than ship parcels (solar and
// electrical installers, cleaners, repairers). Packages instead of a product
// grid, and a quote form that goes to WhatsApp.
export default {
  id: 'services',
  label: 'Services',
  parts: {
    home: {
      services: {
        label: 'Service business (Services pack)',
        help: 'A full banner, a strip of promises, services with photos, packages with a request button, steps, a gallery and a quote form',
        Component: ServicesHome,
      },
    },
  },
}
