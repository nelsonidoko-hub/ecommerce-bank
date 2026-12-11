import GentleHome, { GentleNav } from './GentleHome'

// Gentle: a service-business look (see GentleHome.jsx). Its own menu bar and
// homepage; sections it doesn't draw use the standard ones.
export default {
  id: 'gentle',
  label: 'Gentle',
  parts: {
    nav: {
      gentle: { label: 'Gentle menu (Gentle pack)', help: 'Logo, links to the homepage sections, cart and a booking button', Component: GentleNav },
    },
    home: {
      gentle: { label: 'Gentle homepage (Gentle pack)', help: 'Soft and friendly: pastel colours, rounded shapes, a review beside the banner, warm service cards and an easy booking form', Component: GentleHome },
    },
  },
}
