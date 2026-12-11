import FirmHome, { FirmNav } from './FirmHome'

// Firm: a service-business look (see FirmHome.jsx). Its own menu bar and
// homepage; sections it doesn't draw use the standard ones.
export default {
  id: 'firm',
  label: 'Firm',
  parts: {
    nav: {
      firm: { label: 'Firm menu (Firm pack)', help: 'Logo, links to the homepage sections, cart and a booking button', Component: FirmNav },
    },
    home: {
      firm: { label: 'Firm homepage (Firm pack)', help: 'Clean corporate: a split banner with a contact card, a facts row, a pricing table, a timeline, case studies and a proposal form', Component: FirmHome },
    },
  },
}
