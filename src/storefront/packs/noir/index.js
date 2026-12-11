import NoirHome, { NoirNav } from './NoirHome'

// Noir: a service-business look (see NoirHome.jsx). Its own menu bar and
// homepage; sections it doesn't draw use the standard ones.
export default {
  id: 'noir',
  label: 'Noir',
  parts: {
    nav: {
      noir: { label: 'Noir menu (Noir pack)', help: 'Logo, links to the homepage sections, cart and a booking button', Component: NoirNav },
    },
    home: {
      noir: { label: 'Noir homepage (Noir pack)', help: 'Dark luxury: a full-screen banner, editorial service rows, gold-lined packages, a big testimonial and a private consultation form', Component: NoirHome },
    },
  },
}
