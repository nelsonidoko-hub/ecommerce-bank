import BrightHome, { BrightNav } from './BrightHome'

// Bright: a service-business look (see BrightHome.jsx). Its own menu bar and
// homepage; sections it doesn't draw use the standard ones.
export default {
  id: 'bright',
  label: 'Bright',
  parts: {
    nav: {
      bright: { label: 'Bright menu (Bright pack)', help: 'Logo, links to the homepage sections, cart and a booking button', Component: BrightNav },
    },
    home: {
      bright: { label: 'Bright homepage (Bright pack)', help: 'Bold and loud: a huge headline, thick borders, a scrolling strip of promises, a yellow packages band and a quote form', Component: BrightHome },
    },
  },
}
