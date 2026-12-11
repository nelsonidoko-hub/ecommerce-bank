// Money in the shop's own currency. The shop picks it in Admin → Settings;
// useSettings tells this module when the settings arrive, so every price on
// the page (cards, cart, checkout, orders, admin) shows the same currency.
// Keep CURRENCIES and formatMoney in step with the backend's utils/money.js.

export const CURRENCIES = {
  NGN: { symbol: '₦', name: 'Nigerian naira (₦)' },
  USD: { symbol: '$', name: 'US dollar ($)' },
  EUR: { symbol: '€', name: 'Euro (€)' },
  GBP: { symbol: '£', name: 'British pound (£)' },
  CAD: { symbol: 'CA$', name: 'Canadian dollar (CA$)' },
  AUD: { symbol: 'A$', name: 'Australian dollar (A$)' },
  GHS: { symbol: 'GH₵', name: 'Ghanaian cedi (GH₵)' },
  KES: { symbol: 'KSh ', name: 'Kenyan shilling (KSh)' },
  ZAR: { symbol: 'R', name: 'South African rand (R)' },
}
// Paystack can only charge in these; other currencies need Stripe
export const PAYSTACK_CURRENCIES = ['NGN', 'USD', 'GHS', 'KES', 'ZAR']

const known = (code) => (CURRENCIES[code] ? code : 'NGN')
let current = 'NGN'
export const setShopCurrency = (code) => {
  current = known(code)
}
export const shopCurrency = () => current
export const currencySymbol = (code = current) => CURRENCIES[known(code)].symbol.trim()

// ₦18,500 · $19.99 · €12.50 · -$5. code: an order's own currency, else the shop's
export function formatMoney(amount, code = current) {
  const c = CURRENCIES[known(code)]
  const value = Number(amount) || 0
  const abs = Math.round(Math.abs(value) * 100) / 100
  const decimals = Number.isInteger(abs) ? 0 : 2
  return `${value < 0 ? '-' : ''}${c.symbol}${abs.toLocaleString('en-US', { minimumFractionDigits: decimals, maximumFractionDigits: 2 })}`
}
export const money = formatMoney
