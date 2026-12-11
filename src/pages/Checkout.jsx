import { useState, useEffect } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { useCart } from '../context/CartContext'
import { useAuth } from '../context/AuthContext'
import { useSettings } from '../hooks/useSettings'
import { useOpenStatus } from '../hooks/useOpenStatus'
import { createOrder } from '../services/orderService'
import { validateDiscount } from '../services/discountService'
import { initializePayment, startStripeCheckout } from '../services/paymentService'
import { QuestionMarkCircleIcon, ShoppingBagIcon, BuildingStorefrontIcon, TruckIcon, TagIcon } from '@heroicons/react/24/outline'
import { formatMoney, shopCurrency } from '../utils/money'
import { countryChoices, isAbroad, NIGERIAN_STATES } from '../utils/countries'
import { transferTitle, hasBankDetails, payApps } from '../utils/transferDetails'

function Checkout() {
  const { cartItems, clearCart } = useCart()
  const { user } = useAuth()
  const { settings } = useSettings()
  const navigate = useNavigate()

  // Delivery Method State
  const [deliveryMethod, setDeliveryMethod] = useState('ship') // 'ship' | 'pickup'

  // Contact State
  const [email, setEmail] = useState(user?.email || '')

  // Shipping Address State
  const [firstName, setFirstName] = useState('')
  const [lastName, setLastName] = useState('')
  const [address, setAddress] = useState('')
  const [apartment, setApartment] = useState('')
  const [city, setCity] = useState('')
  const [state, setState] = useState('Federal Capital Territory')
  const [postalCode, setPostalCode] = useState('')
  const [phone, setPhone] = useState('')
  // Delivery country: the shop's own, or abroad if the shop ships there
  const homeCountry = settings.address?.country || 'Nigeria'
  const shipsAbroad = Boolean(settings.shipping?.internationalEnabled)
  const [country, setCountry] = useState('')
  const [region, setRegion] = useState('')
  const deliveryCountry = shipsAbroad && country ? country : homeCountry
  const abroad = isAbroad(deliveryCountry, homeCountry)
  const nigerian = deliveryCountry.trim().toLowerCase() === 'nigeria'

  // Billing Address State
  const [billingAddressType, setBillingAddressType] = useState('same') // 'same' | 'different'
  const [billingAddress, setBillingAddress] = useState({
    firstName: '',
    lastName: '',
    address: '',
    apartment: '',
    city: '',
    state: 'Federal Capital Territory',
    postalCode: '',
  })

  const [saveInfo, setSaveInfo] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [customerNote, setCustomerNote] = useState('')
  const openStatus = useOpenStatus()
  // Closed and set to refuse orders: the server refuses too, this just says so early
  const closedBlocked = openStatus.enabled && !openStatus.open && openStatus.whenClosed !== 'preorder'
  const closedPreOrder = openStatus.enabled && !openStatus.open && openStatus.whenClosed === 'preorder'

  // Discount code
  const [codeInput, setCodeInput] = useState('')
  const [appliedCode, setAppliedCode] = useState('')
  const [discountAmount, setDiscountAmount] = useState(0)
  const [codeMessage, setCodeMessage] = useState('')
  const [codeLoading, setCodeLoading] = useState(false)

  // Pricing. These mirror the rules the server applies when the order is placed
  // (the server recalculates, so this is only what the customer is shown).
  const subtotal = cartItems.reduce((sum, item) => sum + item.price * item.quantity, 0)
  const totalItemCount = cartItems.reduce((sum, item) => sum + item.quantity, 0)

  const pickupAvailable = settings.pickup.enabled
  const isPickup = deliveryMethod === 'pickup'

  // Ways to pay this shop offers. Paystack shows unless the shop has other
  // options and no Paystack keys yet (e.g. still waiting for activation).
  const offersTransfer = Boolean(settings.bankTransfer?.enabled)
  const offersDelivery = Boolean(settings.payOnDelivery?.enabled)
  const offersPaystack = settings.paystackReady !== false || !(offersTransfer || offersDelivery)
  // Card payments go through the shop's own provider: Paystack (Africa) or
  // Stripe (US, Europe and more). The server decides which from the shop's settings.
  const viaStripe = settings.onlinePayments === 'stripe'
  const payOptions = [
    offersPaystack &&
      (viaStripe
        ? { id: 'paystack', label: 'Pay by card', help: 'Visa, Mastercard, American Express, Apple Pay or Google Pay, secured by Stripe' }
        : { id: 'paystack', label: 'Pay online now', help: 'Card, bank transfer or USSD through Paystack' }),
    // Bank transfer, and/or Zelle, Venmo, Cash App (US shops)
    offersTransfer && {
      id: 'transfer',
      label: transferTitle(settings.bankTransfer),
      help: hasBankDetails(settings.bankTransfer)
        ? `Transfer to ${settings.bankTransfer.bankName}${payApps(settings.bankTransfer).length ? ` or send by ${payApps(settings.bankTransfer).map(([n]) => n).join(', ')}` : ''}; we confirm it by hand`
        : `Send it by ${payApps(settings.bankTransfer).map(([n]) => n).join(', ')}; we confirm it by hand`,
    },
    offersDelivery && { id: 'delivery', label: isPickup ? 'Pay when you collect' : 'Pay on delivery', help: settings.payOnDelivery?.note || 'Pay when your order arrives' },
  ].filter(Boolean)
  const [chosenPay, setChosenPay] = useState('')
  const paymentMethod = payOptions.some((o) => o.id === chosenPay) ? chosenPay : payOptions[0].id
  // Free delivery from a set amount applies at home; abroad has its own rate
  const freeThreshold = abroad ? 0 : settings.shipping.freeShippingThreshold
  const qualifiesForFree = freeThreshold > 0 && subtotal >= freeThreshold
  const shippingCost = isPickup || qualifiesForFree ? 0 : abroad ? settings.shipping.internationalRate || 0 : settings.shipping.flatRate
  const taxRate = settings.tax.rate
  const discountedSubtotal = Math.max(0, subtotal - discountAmount)
  // Naira: whole naira, like the server; other currencies keep cents
  const round = (n) => (shopCurrency() === 'NGN' ? Math.round(n) : Math.round(n * 100) / 100)
  const estimatedTax = round((discountedSubtotal * taxRate) / 100)
  const finalTotal = round(discountedSubtotal + shippingCost + estimatedTax)

  // If the cart total changes after a code was applied, check the code again
  // so the amount shown always matches what the server will charge.
  useEffect(() => {
    if (!appliedCode || !user) return
    validateDiscount(appliedCode, subtotal, user.token)
      .then((res) => setDiscountAmount(res.amount))
      .catch((err) => {
        setAppliedCode('')
        setDiscountAmount(0)
        setCodeMessage(err.response?.data?.message || 'This code can no longer be used')
      })
  }, [subtotal, appliedCode])

  if (!user) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 px-4">
        <div className="text-center max-w-sm bg-white p-8 rounded-lg shadow-sm border border-gray-200">
          <p className="text-gray-700 font-medium mb-4">Please log in to proceed with checkout.</p>
          <Link
            to="/login"
            className="inline-block w-full bg-black text-white py-2.5 rounded-md text-sm font-semibold hover:bg-gray-800 transition"
          >
            Log In
          </Link>
        </div>
      </div>
    )
  }

  async function handleApplyCode() {
    const code = codeInput.trim()
    if (!code) return

    setCodeLoading(true)
    setCodeMessage('')
    try {
      const res = await validateDiscount(code, subtotal, user.token)
      setAppliedCode(res.code)
      setDiscountAmount(res.amount)
      setCodeInput('')
    } catch (err) {
      setCodeMessage(err.response?.data?.message || 'Could not check that code')
    } finally {
      setCodeLoading(false)
    }
  }

  function handleRemoveCode() {
    setAppliedCode('')
    setDiscountAmount(0)
    setCodeMessage('')
  }

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')
    setLoading(true)

    try {
      // Totals are deliberately not sent: the server works them out from the
      // store settings so the amount charged can't be changed from the browser.
      const orderData = {
        items: cartItems.map((item) => ({
          product: item._id,
          name: item.name,
          image: item.image,
          price: item.price,
          size: item.size,
          quantity: item.quantity,
        })),
        deliveryMethod,
        discountCode: appliedCode || undefined,
        customerNote: customerNote.trim() || undefined,
        shippingAddress: isPickup
          ? {
              pickupType: 'Store Pickup',
              location: settings.pickup.name,
              phone,
            }
          : {
              firstName,
              lastName,
              address,
              apartment,
              city,
              state: nigerian ? state : region,
              postalCode,
              country: deliveryCountry,
              phone,
            },
        billingAddress:
          billingAddressType === 'same'
            ? isPickup
              ? 'Same as pickup'
              : { firstName, lastName, address, apartment, city, state, postalCode }
            : billingAddress,
      }

      const order = await createOrder({ ...orderData, paymentMethod }, user.token)
      if (order.paymentMethod === 'stripe') {
        // Stripe's secure card page; it comes back to /payment-success
        const session = await startStripeCheckout(order._id, user.token)
        clearCart()
        window.location.href = session.url
        return
      }
      if (paymentMethod !== 'paystack') {
        // Placed: the order page shows how to pay (bank details) or that it's paid on delivery
        clearCart()
        navigate(`/orders/${order._id}`)
        return
      }
      const payment = await initializePayment(order._id, user.token)

      window.location.href = payment.data.authorization_url
    } catch (err) {
      setError(err.response?.data?.message || 'Checkout failed. Please try again.')
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-white pt-20 lg:pt-24 pb-12">
      <div className="max-w-7xl mx-auto min-h-screen flex flex-col lg:flex-row">
        
        {/* LEFT COLUMN: Form Fields */}
        <div className="flex-1 px-4 sm:px-8 lg:px-16 pt-8 pb-16 lg:max-w-2xl">
          <div className="flex items-center justify-between mb-8">
            <h1 className="text-xl font-bold tracking-tight text-gray-900">
              {settings.storeName}
            </h1>
            <ShoppingBagIcon className="w-6 h-6 text-blue-600 lg:hidden" />
          </div>

          {openStatus.enabled && !openStatus.open && (
            <div
              className={`mb-6 rounded-lg border p-4 text-sm ${
                closedBlocked ? 'border-red-200 bg-red-50 text-red-800' : 'border-amber-200 bg-amber-50 text-amber-900'
              }`}
            >
              <p className="font-semibold">We're closed right now.</p>
              <p className="mt-1">
                {closedBlocked
                  ? `Orders open again ${openStatus.opensText || 'soon'}.`
                  : `You can still order. We'll start on it when we open${openStatus.opensText ? ` ${openStatus.opensText}` : ''}.`}
              </p>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-8">
            {/* Contact Section */}
            <div>
              <div className="flex justify-between items-center mb-3">
                <h2 className="text-lg font-bold text-gray-900">Contact</h2>
                <span className="text-xs text-gray-500">
                  Logged in as <span className="font-semibold">{user.email}</span>
                </span>
              </div>
              <div className="relative">
                <input
                  type="email"
                  placeholder="Email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  className="w-full border border-gray-300 rounded-lg px-3.5 py-3 text-sm focus:ring-2 focus:ring-blue-600 focus:border-blue-600 outline-none transition"
                />
                <QuestionMarkCircleIcon className="w-5 h-5 text-gray-400 absolute right-3 top-3.5" />
              </div>
              <label className="flex items-center gap-2 mt-3 cursor-pointer">
                <input
                  type="checkbox"
                  defaultChecked
                  className="w-4 h-4 text-blue-600 rounded border-gray-300 focus:ring-blue-500"
                />
                <span className="text-xs text-gray-700">Email me with news and offers</span>
              </label>
            </div>

            {/* Delivery Method Toggle Tabs */}
            <div>
              <h2 className="text-lg font-bold text-gray-900 mb-3">Delivery method</h2>
              <div
                className={`grid gap-3 p-1 bg-gray-100 rounded-xl border border-gray-200 ${
                  pickupAvailable ? 'grid-cols-2' : 'grid-cols-1'
                }`}
              >
                <button
                  type="button"
                  onClick={() => setDeliveryMethod('ship')}
                  className={`flex items-center justify-center gap-2 py-3 rounded-lg text-xs sm:text-sm font-semibold transition ${
                    deliveryMethod === 'ship'
                      ? 'bg-white shadow-sm text-gray-900 border border-gray-200'
                      : 'text-gray-500 hover:text-gray-800'
                  }`}
                >
                  <TruckIcon className="w-4 h-4" />
                  Ship
                </button>
                {pickupAvailable && (
                  <button
                    type="button"
                    onClick={() => setDeliveryMethod('pickup')}
                    className={`flex items-center justify-center gap-2 py-3 rounded-lg text-xs sm:text-sm font-semibold transition ${
                      deliveryMethod === 'pickup'
                        ? 'bg-white shadow-sm text-gray-900 border border-gray-200'
                        : 'text-gray-500 hover:text-gray-800'
                    }`}
                  >
                    <BuildingStorefrontIcon className="w-4 h-4" />
                    Pick up
                  </button>
                )}
              </div>
            </div>

            {/* Delivery Form (Conditional on Ship vs Pickup) */}
            {deliveryMethod === 'ship' ? (
              <div>
                <h2 className="text-lg font-bold text-gray-900 mb-3">Shipping address</h2>
                <div className="space-y-3">
                  <div>
                    <label htmlFor="co-country" className="block text-[11px] font-medium text-gray-500 mb-1">Country/Region</label>
                    <select
                      id="co-country"
                      value={deliveryCountry}
                      onChange={(e) => setCountry(e.target.value)}
                      disabled={!shipsAbroad}
                      className="w-full border border-gray-300 bg-gray-50 rounded-lg px-3.5 py-3 text-sm font-medium text-gray-800 outline-none disabled:opacity-100"
                    >
                      {(shipsAbroad ? countryChoices(homeCountry) : [homeCountry]).map((c) => (
                        <option key={c} value={c}>
                          {c}
                        </option>
                      ))}
                    </select>
                    {!shipsAbroad && <p className="mt-1 text-[11px] text-gray-500">This shop delivers within {homeCountry}.</p>}
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <input
                      type="text"
                      placeholder="First name"
                      value={firstName}
                      onChange={(e) => setFirstName(e.target.value)}
                      required
                      className="border border-gray-300 rounded-lg px-3.5 py-3 text-sm focus:ring-2 focus:ring-blue-600 focus:border-blue-600 outline-none"
                    />
                    <input
                      type="text"
                      placeholder="Last name"
                      value={lastName}
                      onChange={(e) => setLastName(e.target.value)}
                      required
                      className="border border-gray-300 rounded-lg px-3.5 py-3 text-sm focus:ring-2 focus:ring-blue-600 focus:border-blue-600 outline-none"
                    />
                  </div>

                  <input
                    type="text"
                    placeholder="Address"
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    required
                    className="w-full border border-gray-300 rounded-lg px-3.5 py-3 text-sm focus:ring-2 focus:ring-blue-600 focus:border-blue-600 outline-none"
                  />

                  <input
                    type="text"
                    placeholder="Apartment, suite, etc. (optional)"
                    value={apartment}
                    onChange={(e) => setApartment(e.target.value)}
                    className="w-full border border-gray-300 rounded-lg px-3.5 py-3 text-sm focus:ring-2 focus:ring-blue-600 focus:border-blue-600 outline-none"
                  />

                  <div className="grid grid-cols-3 gap-3">
                    <input
                      type="text"
                      placeholder="City"
                      value={city}
                      onChange={(e) => setCity(e.target.value)}
                      required
                      className="border border-gray-300 rounded-lg px-3.5 py-3 text-sm focus:ring-2 focus:ring-blue-600 focus:border-blue-600 outline-none"
                    />
                    {nigerian ? (
                      <select
                        value={state}
                        onChange={(e) => setState(e.target.value)}
                        aria-label="State"
                        className="border border-gray-300 rounded-lg px-2.5 py-3 text-xs sm:text-sm focus:ring-2 focus:ring-blue-600 focus:border-blue-600 outline-none truncate"
                      >
                        {NIGERIAN_STATES.map((st) => (
                          <option key={st} value={st}>
                            {st}
                          </option>
                        ))}
                      </select>
                    ) : (
                      <input
                        type="text"
                        placeholder="State / province"
                        value={region}
                        onChange={(e) => setRegion(e.target.value)}
                        className="border border-gray-300 rounded-lg px-3.5 py-3 text-sm focus:ring-2 focus:ring-blue-600 focus:border-blue-600 outline-none"
                      />
                    )}
                    <input
                      type="text"
                      placeholder={nigerian ? 'Postal code (optional)' : 'Postal / ZIP code'}
                      value={postalCode}
                      onChange={(e) => setPostalCode(e.target.value)}
                      className="border border-gray-300 rounded-lg px-3.5 py-3 text-sm focus:ring-2 focus:ring-blue-600 focus:border-blue-600 outline-none"
                    />
                  </div>

                  <div className="relative">
                    <input
                      type="tel"
                      placeholder="Phone"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      required
                      className="w-full border border-gray-300 rounded-lg px-3.5 py-3 text-sm focus:ring-2 focus:ring-blue-600 focus:border-blue-600 outline-none"
                    />
                    <QuestionMarkCircleIcon className="w-5 h-5 text-gray-400 absolute right-3 top-3.5" />
                  </div>
                </div>

                <div className="mt-4">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={saveInfo}
                      onChange={(e) => setSaveInfo(e.target.checked)}
                      className="w-4 h-4 text-blue-600 rounded border-gray-300 focus:ring-blue-500"
                    />
                    <span className="text-xs text-gray-700">Save this information for next time</span>
                  </label>
                </div>
              </div>
            ) : (
              <div>
                <h2 className="text-lg font-bold text-gray-900 mb-3">Pickup location</h2>
                <div className="border border-gray-300 bg-gray-50 rounded-xl p-4 space-y-2">
                  <div className="flex justify-between items-start">
                    <div>
                      <p className="text-sm font-bold text-gray-900">{settings.pickup.name}</p>
                      {settings.pickup.address && (
                        <p className="text-xs text-gray-600 mt-0.5">{settings.pickup.address}</p>
                      )}
                    </div>
                    <span className="text-[11px] font-bold bg-green-100 text-green-700 px-2 py-0.5 rounded-full">
                      Free
                    </span>
                  </div>
                  {settings.pickup.readyTime && (
                    <p className="text-xs text-gray-500">{settings.pickup.readyTime}</p>
                  )}
                </div>

                <div className="mt-4">
                  <label className="block text-xs font-semibold text-gray-700 mb-1">
                    Contact phone for pickup notification
                  </label>
                  <input
                    type="tel"
                    placeholder="Phone number"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    required
                    className="w-full border border-gray-300 rounded-lg px-3.5 py-3 text-sm focus:ring-2 focus:ring-blue-600 focus:border-blue-600 outline-none"
                  />
                </div>
              </div>
            )}

            {/* Shipping Method Rate Display */}
            {deliveryMethod === 'ship' && (
              <div>
                <h2 className="text-lg font-bold text-gray-900 mb-3">Shipping method</h2>
                <div className="border-2 border-blue-600 bg-blue-50/20 rounded-xl p-4 flex justify-between items-center text-sm">
                  <span className="font-semibold text-gray-900">{abroad ? `International delivery to ${deliveryCountry}` : 'Standard Delivery'}</span>
                  <span className="font-bold text-gray-900">
                    {shippingCost === 0 ? 'Free' : `${formatMoney(shippingCost)}`}
                  </span>
                </div>
                {freeThreshold > 0 && !qualifiesForFree && (
                  <p className="text-xs text-gray-500 mt-2">
                    Add {formatMoney(freeThreshold - subtotal)} more for free delivery.
                  </p>
                )}
              </div>
            )}

            {/* Payment Section */}
            <div>
              <h2 className="text-lg font-bold text-gray-900">Payment</h2>
              <p className="text-xs text-gray-500 mb-3">All transactions are secure and encrypted.</p>

              <div className="border border-blue-600 rounded-xl overflow-hidden">
                <div className="bg-blue-50/30 p-4 flex justify-between items-center border-b border-blue-100">
                  <span className="font-bold text-sm text-gray-900">{viaStripe ? 'Stripe' : 'Paystack'}</span>
                  <div className="flex gap-1 items-center">
                    <span className="text-[10px] bg-red-600 text-white font-bold px-1.5 py-0.5 rounded">MC</span>
                    <span className="text-[10px] bg-blue-700 text-white font-bold px-1.5 py-0.5 rounded">VISA</span>
                    <span className="text-[10px] bg-gray-200 text-gray-700 font-bold px-1 py-0.5 rounded">+5</span>
                  </div>
                </div>
                <div className="bg-gray-50 p-6 text-center text-xs text-gray-600">
                  You'll be redirected to {viaStripe ? 'Stripe' : 'Paystack'} to complete your purchase securely.
                </div>
              </div>
            </div>

            {/* Billing Address Section */}
            <div>
              <h2 className="text-lg font-bold text-gray-900 mb-3">Billing address</h2>
              <div className="border border-gray-300 rounded-xl overflow-hidden divide-y">
                {/* Same Address Option */}
                <label className={`flex items-center gap-3 p-4 cursor-pointer text-sm font-medium ${
                  billingAddressType === 'same' ? 'bg-blue-50/30' : ''
                }`}>
                  <input
                    type="radio"
                    name="billing"
                    value="same"
                    checked={billingAddressType === 'same'}
                    onChange={() => setBillingAddressType('same')}
                    className="w-4 h-4 text-blue-600 focus:ring-blue-500"
                  />
                  <span className="text-gray-900">
                    {deliveryMethod === 'ship' ? 'Same as shipping address' : 'Same as pickup store'}
                  </span>
                </label>

                {/* Different Address Option & Dynamic Form */}
                <div>
                  <label className={`flex items-center gap-3 p-4 cursor-pointer text-sm font-medium ${
                    billingAddressType === 'different' ? 'bg-blue-50/30' : ''
                  }`}>
                    <input
                      type="radio"
                      name="billing"
                      value="different"
                      checked={billingAddressType === 'different'}
                      onChange={() => setBillingAddressType('different')}
                      className="w-4 h-4 text-blue-600 focus:ring-blue-500"
                    />
                    <span className="text-gray-900">Use a different billing address</span>
                  </label>

                  {billingAddressType === 'different' && (
                    <div className="p-4 bg-gray-50 border-t border-gray-200 space-y-3">
                      <div className="grid grid-cols-2 gap-3">
                        <input
                          type="text"
                          placeholder="First name"
                          value={billingAddress.firstName}
                          onChange={(e) => setBillingAddress({ ...billingAddress, firstName: e.target.value })}
                          required={billingAddressType === 'different'}
                          className="border border-gray-300 rounded-lg px-3.5 py-2.5 text-sm outline-none focus:ring-2 focus:ring-blue-600"
                        />
                        <input
                          type="text"
                          placeholder="Last name"
                          value={billingAddress.lastName}
                          onChange={(e) => setBillingAddress({ ...billingAddress, lastName: e.target.value })}
                          required={billingAddressType === 'different'}
                          className="border border-gray-300 rounded-lg px-3.5 py-2.5 text-sm outline-none focus:ring-2 focus:ring-blue-600"
                        />
                      </div>
                      <input
                        type="text"
                        placeholder="Address"
                        value={billingAddress.address}
                        onChange={(e) => setBillingAddress({ ...billingAddress, address: e.target.value })}
                        required={billingAddressType === 'different'}
                        className="w-full border border-gray-300 rounded-lg px-3.5 py-2.5 text-sm outline-none focus:ring-2 focus:ring-blue-600"
                      />
                      <input
                        type="text"
                        placeholder="Apartment, suite, etc. (optional)"
                        value={billingAddress.apartment}
                        onChange={(e) => setBillingAddress({ ...billingAddress, apartment: e.target.value })}
                        className="w-full border border-gray-300 rounded-lg px-3.5 py-2.5 text-sm outline-none focus:ring-2 focus:ring-blue-600"
                      />
                      <div className="grid grid-cols-3 gap-3">
                        <input
                          type="text"
                          placeholder="City"
                          value={billingAddress.city}
                          onChange={(e) => setBillingAddress({ ...billingAddress, city: e.target.value })}
                          required={billingAddressType === 'different'}
                          className="border border-gray-300 rounded-lg px-3.5 py-2.5 text-sm outline-none focus:ring-2 focus:ring-blue-600"
                        />
                        <select
                          value={billingAddress.state}
                          onChange={(e) => setBillingAddress({ ...billingAddress, state: e.target.value })}
                          className="border border-gray-300 rounded-lg px-2 py-2.5 text-xs sm:text-sm outline-none focus:ring-2 focus:ring-blue-600 truncate"
                        >
                          <option value="Federal Capital Territory">Federal Capital Territory</option>
                          <option value="Lagos">Lagos</option>
                          <option value="Ondo">Ondo</option>
                          <option value="Rivers">Rivers</option>
                          <option value="Kano">Kano</option>
                          <option value="Oyo">Oyo</option>
                        </select>
                        <input
                          type="text"
                          placeholder="Postal code"
                          value={billingAddress.postalCode}
                          onChange={(e) => setBillingAddress({ ...billingAddress, postalCode: e.target.value })}
                          className="border border-gray-300 rounded-lg px-3.5 py-2.5 text-sm outline-none focus:ring-2 focus:ring-blue-600"
                        />
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* How to pay (whenever it's not just Paystack) */}
            {(payOptions.length > 1 || paymentMethod !== 'paystack') && (
              <div>
                <h2 className="mb-3 text-lg font-bold text-gray-900">Payment</h2>
                <div className="divide-y divide-gray-200 rounded-lg border border-gray-300" role="radiogroup" aria-label="Payment">
                  {payOptions.map((o) => (
                    <label key={o.id} className={`flex cursor-pointer items-start gap-3 p-4 ${paymentMethod === o.id ? 'bg-blue-50' : ''}`}>
                      <input type="radio" name="paymentMethod" value={o.id} checked={paymentMethod === o.id} onChange={() => setChosenPay(o.id)} className="mt-1 accent-blue-600" />
                      <span>
                        <span className="block text-sm font-semibold text-gray-900">{o.label}</span>
                        <span className="block text-xs text-gray-500">{o.help}</span>
                      </span>
                    </label>
                  ))}
                </div>
              </div>
            )}

            {/* Order note */}
            <div>
              <label htmlFor="customerNote" className="block text-lg font-bold text-gray-900 mb-3">
                Order note <span className="text-sm font-normal text-gray-500">(optional)</span>
              </label>
              <textarea
                id="customerNote"
                rows={3}
                maxLength={500}
                value={customerNote}
                onChange={(e) => setCustomerNote(e.target.value)}
                placeholder="Anything we should know? e.g. no pepper, call on arrival"
                className="w-full border border-gray-300 rounded-lg px-3.5 py-2.5 text-sm outline-none focus:ring-2 focus:ring-blue-600"
              />
              <p className="mt-1 text-right text-xs text-gray-400">{customerNote.length}/500</p>
            </div>

            {/* Error Message */}
            {error && (
              <div className="bg-red-50 border border-red-200 text-red-700 p-3 rounded-lg text-xs font-medium">
                {error}
              </div>
            )}

            {/* Submit Button */}
            <button
              type="submit"
              disabled={loading || closedBlocked}
              className="w-full bg-blue-600 text-white font-semibold py-4 rounded-xl hover:bg-blue-700 transition duration-200 text-base shadow-sm disabled:opacity-50"
            >
              {loading
                ? paymentMethod === 'paystack' ? 'Redirecting to Paystack...' : 'Placing your order...'
                : paymentMethod !== 'paystack' && !closedBlocked
                  ? closedPreOrder ? 'Place pre-order' : 'Place order'
                : closedBlocked
                  ? 'Closed right now'
                  : closedPreOrder
                    ? 'Pay now (pre-order)'
                    : 'Pay now'}
            </button>
          </form>
        </div>

        {/* RIGHT COLUMN: Order Summary Sidebar */}
        <div className="w-full lg:w-[480px] bg-gray-50 border-t lg:border-t-0 lg:border-l border-gray-200 px-4 sm:px-8 lg:px-12 py-8 shrink-0">
          <div className="lg:sticky lg:top-8 space-y-6">
            
            {/* Cart Items List */}
            <div className="space-y-4 max-h-96 overflow-y-auto pr-1">
              {cartItems.map((item) => (
                <div key={`${item._id}-${item.size}`} className="flex items-center justify-between gap-4">
                  <div className="flex items-center gap-4">
                    <div className="relative w-16 h-16 bg-white border border-gray-200 rounded-xl overflow-hidden shrink-0">
                      <img
                        src={item.image}
                        alt={item.name}
                        className="w-full h-full object-cover"
                      />
                      <span className="absolute -top-1 -right-1 bg-black/80 text-white text-[11px] font-bold w-5 h-5 rounded-full flex items-center justify-center">
                        {item.quantity}
                      </span>
                    </div>

                    <div>
                      <h3 className="text-xs sm:text-sm font-semibold text-gray-900 leading-tight">
                        {item.name}
                      </h3>
                      <p className="text-xs text-gray-500 uppercase mt-0.5">
                        {item.size}
                      </p>
                    </div>
                  </div>

                  <p className="text-xs sm:text-sm font-semibold text-gray-900 whitespace-nowrap">
                    {formatMoney((item.price * item.quantity))}
                  </p>
                </div>
              ))}
            </div>

            {/* Discount code */}
            <div>
              {appliedCode ? (
                <div className="flex items-center justify-between bg-green-50 border border-green-200 rounded-lg px-3 py-2 text-sm">
                  <span className="flex items-center gap-2 text-green-800 font-medium">
                    <TagIcon className="w-4 h-4" /> {appliedCode}
                  </span>
                  <button
                    type="button"
                    onClick={handleRemoveCode}
                    className="text-xs text-gray-500 hover:text-red-600"
                  >
                    Remove
                  </button>
                </div>
              ) : (
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={codeInput}
                    onChange={(e) => setCodeInput(e.target.value.toUpperCase())}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault()
                        handleApplyCode()
                      }
                    }}
                    placeholder="Discount code"
                    className="flex-1 min-w-0 border border-gray-300 rounded-lg px-3.5 py-2.5 text-sm outline-none focus:ring-2 focus:ring-blue-600"
                  />
                  <button
                    type="button"
                    onClick={handleApplyCode}
                    disabled={codeLoading || !codeInput.trim()}
                    className="bg-gray-900 text-white px-4 rounded-lg text-sm font-medium hover:bg-gray-800 disabled:opacity-50"
                  >
                    {codeLoading ? '...' : 'Apply'}
                  </button>
                </div>
              )}
              {codeMessage && <p className="text-xs text-red-600 mt-1">{codeMessage}</p>}
            </div>

            {/* Line Item Pricing breakdown */}
            <div className="border-t border-gray-200 pt-4 space-y-2 text-xs sm:text-sm text-gray-600">
              <div className="flex justify-between">
                <span>Subtotal · {totalItemCount} items</span>
                <span className="font-semibold text-gray-900">{formatMoney(subtotal)}</span>
              </div>
              {discountAmount > 0 && (
                <div className="flex justify-between text-green-700">
                  <span>Discount ({appliedCode})</span>
                  <span className="font-semibold">-{formatMoney(discountAmount)}</span>
                </div>
              )}
              <div className="flex justify-between items-center">
                <span className="flex items-center gap-1">
                  Shipping <QuestionMarkCircleIcon className="w-4 h-4 text-gray-400" />
                </span>
                <span className="font-semibold text-gray-900">
                  {shippingCost === 0 ? 'Free' : `${formatMoney(shippingCost)}`}
                </span>
              </div>
              {taxRate > 0 && (
                <div className="flex justify-between items-center">
                  <span className="flex items-center gap-1">
                    {settings.tax.label || 'Tax'} ({taxRate}%){' '}
                    <QuestionMarkCircleIcon className="w-4 h-4 text-gray-400" />
                  </span>
                  <span className="font-semibold text-gray-900">{formatMoney(estimatedTax)}</span>
                </div>
              )}
            </div>

            {/* Total Row */}
            <div className="border-t border-gray-200 pt-4 flex justify-between items-baseline">
              <span className="text-base font-bold text-gray-900">Total</span>
              <div className="text-right">
                <span className="text-xs text-gray-500 mr-1.5 font-medium">NGN</span>
                <span className="text-xl sm:text-2xl font-extrabold text-gray-900">
                  {formatMoney(finalTotal)}
                </span>
              </div>
            </div>

          </div>
        </div>

      </div>
    </div>
  )
}

export default Checkout