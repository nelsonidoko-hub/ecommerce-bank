import { useState, useEffect } from 'react'
import { useAuth } from '../../context/AuthContext'
import { getSettings, updateSettings } from '../../services/settingsService'
import { setCachedSettings, defaultSettings } from '../../hooks/useSettings'
import {
  BuildingStorefrontIcon,
  MapPinIcon,
  GlobeAltIcon,
  TruckIcon,
  MegaphoneIcon,
  BanknotesIcon,
  CheckCircleIcon,
  ClockIcon,
  MagnifyingGlassIcon,
} from '@heroicons/react/24/outline'
import { uploadImage } from '../../services/uploadService'
import { storedUser } from '../../utils/storeContext'
import { DAY_ORDER, DAY_NAMES, getOpenStatus } from '../../utils/openingHours'
import { currencySymbol, CURRENCIES, PAYSTACK_CURRENCIES } from '../../utils/money'
import { countryChoices } from '../../utils/countries'
import { bankCodeLabel } from '../../utils/transferDetails'

const TIMEZONES = ['Africa/Lagos', 'Africa/Accra', 'Africa/Nairobi', 'Africa/Johannesburg', 'Europe/London', 'UTC']

const inputClass = 'border rounded-md p-2 w-full text-sm'

function Card({ icon: Icon, title, description, children }) {
  return (
    <div className="bg-white border rounded-xl p-5">
      <div className="flex items-center gap-2 mb-1 text-gray-900">
        <Icon className="h-5 w-5 text-gray-500" />
        <h3 className="font-semibold">{title}</h3>
      </div>
      {description && <p className="text-xs text-gray-500 mb-4">{description}</p>}
      <div className={`flex flex-col gap-3 ${description ? '' : 'mt-4'}`}>{children}</div>
    </div>
  )
}

function Field({ label, hint, children }) {
  return (
    <div>
      <label className="text-xs text-gray-500 block mb-1">{label}</label>
      {children}
      {hint && <p className="text-[11px] text-gray-400 mt-1">{hint}</p>}
    </div>
  )
}

// Search & sharing: how the shop shows on Google and when its link is shared
// on WhatsApp, Instagram or Facebook. Empty: made from the shop's name,
// banner and products.
export function SearchCard({ seo, storeName, onChange }) {
  const [busy, setBusy] = useState(false)
  const [problem, setProblem] = useState('')
  const origin = typeof window !== 'undefined' ? window.location.origin : ''
  const title = seo.title || `${storeName || 'Your shop'} | Shop online`
  const description = seo.description || 'Made from your banner words. Write your own to tell people what you sell and where.'

  async function upload(e) {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file) return
    setBusy(true)
    setProblem('')
    try {
      onChange('image', await uploadImage(file, storedUser()?.token))
    } catch {
      setProblem('Could not upload the picture. Try a JPG or PNG under 5 MB.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <Card icon={MagnifyingGlassIcon} title="Search & sharing" description="How your shop shows on Google, and when someone shares your link on WhatsApp, Instagram or Facebook. Leave empty to use your shop's name and banner.">
      <div className="rounded-lg border border-gray-200 bg-gray-50 p-3" aria-label="Google preview">
        <p className="truncate text-xs text-gray-600">{origin.replace(/^https?:\/\//, '')}</p>
        <p className="truncate text-base text-[#1a0dab]">{title}</p>
        <p className="line-clamp-2 text-xs text-gray-600">{description}</p>
      </div>
      <Field label={`Search title (${(seo.title || '').length}/70)`} hint='What people see in Google, e.g. "Amaka Styles | Ankara dresses in Abuja".'>
        <input className={inputClass} maxLength={70} value={seo.title} onChange={(e) => onChange('title', e.target.value)} placeholder={`${storeName || 'Your shop'} | What you sell in your city`} />
      </Field>
      <Field label={`Search description (${(seo.description || '').length}/160)`} hint="One or two sentences: what you sell, where you deliver, why buy from you.">
        <textarea className={inputClass} rows={3} maxLength={160} value={seo.description} onChange={(e) => onChange('description', e.target.value)} placeholder="Handmade Ankara dresses and bags. Delivery across Abuja in 24 hours, pay on delivery." />
      </Field>
      <Field label="Sharing picture" hint="Shown when your link is shared. A wide picture (1200 × 630) works best. Empty: your banner picture.">
        <div className="flex items-center gap-3">
          {seo.image ? <img src={seo.image} alt="" className="h-14 w-24 rounded border object-cover" /> : <div className="flex h-14 w-24 items-center justify-center rounded border border-dashed text-[10px] text-gray-400">Banner picture</div>}
          <label className="cursor-pointer rounded-md border px-3 py-1.5 text-xs font-medium hover:bg-gray-50">
            <input type="file" accept="image/*" className="hidden" onChange={upload} />
            {busy ? 'Uploading…' : seo.image ? 'Change' : 'Upload'}
          </label>
          {seo.image && (
            <button type="button" onClick={() => onChange('image', '')} className="text-xs text-red-600">
              Remove
            </button>
          )}
        </div>
        {problem && <p className="mt-1 text-xs text-red-600">{problem}</p>}
      </Field>
      <Field label="Google Search Console code (optional)" hint="For your own domain: in Google Search Console choose 'HTML tag' and paste it here. We keep just the code.">
        <input className={inputClass} value={seo.googleVerification} onChange={(e) => onChange('googleVerification', e.target.value)} placeholder='<meta name="google-site-verification" content="…" />' />
      </Field>
      <p className="text-[11px] text-gray-500">
        Your sitemap (every product and page, for Google):{' '}
        <a href={`${origin}/sitemap.xml`} target="_blank" rel="noreferrer" className="font-medium text-blue-600 underline">
          {origin.replace(/^https?:\/\//, '')}/sitemap.xml
        </a>
        . Your shop only shows on Google once it's published.
      </p>
    </Card>
  )
}

// Opening hours: on/off, time zone, what to do when closed, and each day's times
export function OpeningHoursCard({ hours, onChange }) {
  const status = getOpenStatus(hours)
  return (
    <Card
      icon={ClockIcon}
      title="Opening hours"
      description="Optional. Useful for restaurants and food vendors. When on, the storefront shows open or closed, and checkout follows your choice below."
    >
      <label className="flex items-center gap-2 text-sm">
        <input
          type="checkbox"
          checked={hours.enabled}
          onChange={(e) => onChange('enabled', e.target.checked)}
        />
        Use opening hours
      </label>

      {hours.enabled && (
        <>
          <p className={`text-xs font-medium ${status.open ? 'text-green-700' : 'text-red-700'}`}>
            With these hours, right now the shop is: {status.text}
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <Field label="Time zone">
              <select
                className={inputClass}
                value={hours.timezone}
                onChange={(e) => onChange('timezone', e.target.value)}
              >
                {(TIMEZONES.includes(hours.timezone) ? TIMEZONES : [hours.timezone, ...TIMEZONES]).map((tz) => (
                  <option key={tz} value={tz}>{tz}</option>
                ))}
              </select>
            </Field>
            <Field label="When closed" hint="The server enforces this too.">
              <select
                className={inputClass}
                value={hours.whenClosed}
                onChange={(e) => onChange('whenClosed', e.target.value)}
              >
                <option value="block">Don't take orders</option>
                <option value="preorder">Take pre-orders</option>
              </select>
            </Field>
          </div>

          <div className="flex flex-col divide-y border rounded-md">
            {DAY_ORDER.map((day) => {
              const closed = hours[`${day}Closed`]
              return (
                <div key={day} className="flex flex-wrap items-center gap-2 px-3 py-2 text-sm">
                  <span className="w-24 font-medium text-gray-700">{DAY_NAMES[day]}</span>
                  <input
                    type="time"
                    aria-label={`${DAY_NAMES[day]} opening time`}
                    className="border rounded-md p-1.5 text-sm disabled:opacity-40"
                    value={hours[`${day}Open`]}
                    disabled={closed}
                    onChange={(e) => onChange(`${day}Open`, e.target.value)}
                  />
                  <span className="text-gray-400">to</span>
                  <input
                    type="time"
                    aria-label={`${DAY_NAMES[day]} closing time`}
                    className="border rounded-md p-1.5 text-sm disabled:opacity-40"
                    value={hours[`${day}Close`]}
                    disabled={closed}
                    onChange={(e) => onChange(`${day}Close`, e.target.value)}
                  />
                  <label className="ml-auto flex items-center gap-1.5 text-xs text-gray-600">
                    <input
                      type="checkbox"
                      checked={closed}
                      onChange={(e) => onChange(`${day}Closed`, e.target.checked)}
                    />
                    Closed
                  </label>
                </div>
              )
            })}
          </div>
          <p className="text-[11px] text-gray-400">
            Late nights work: 18:00 to 02:00 means open until 2 AM the next morning.
          </p>
        </>
      )}
    </Card>
  )
}

function AdminSettings() {
  const { user } = useAuth()
  const [form, setForm] = useState(null)
  // the currency as saved, to warn before it changes
  const [savedCurrency, setSavedCurrency] = useState('NGN')
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [saved, setSaved] = useState(false)

  useEffect(() => {
    getSettings()
      .then((data) => {
        setForm(data)
        setSavedCurrency(data.currency)
      })
      .catch((err) => {
        console.error(err)
        setError(err.response?.data?.message || 'Could not load settings')
        setForm(defaultSettings)
      })
      .finally(() => setLoading(false))
  }, [])

  function setTop(field, value) {
    setSaved(false)
    setForm((prev) => ({ ...prev, [field]: value }))
  }

  function setNested(section, field, value) {
    setSaved(false)
    setForm((prev) => ({ ...prev, [section]: { ...prev[section], [field]: value } }))
  }

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')
    setSaved(false)
    setSaving(true)
    try {
      const updated = await updateSettings(form, user.token)
      setForm(updated)
      setSavedCurrency(updated.currency)
      setCachedSettings(updated)
      setSaved(true)
    } catch (err) {
      setError(err.response?.data?.message || 'Could not save settings')
    } finally {
      setSaving(false)
    }
  }

  if (loading || !form) return <p className="p-6">Loading settings...</p>

  return (
    <form onSubmit={handleSubmit} className="max-w-3xl">
      <div className="mb-6">
        <h2 className="text-xl sm:text-2xl font-bold text-gray-900">Store Settings</h2>
        <p className="text-sm text-gray-500 mt-1">
          Change these any time. The footer, checkout and homepage update straight away.
        </p>
      </div>

      <div className="flex flex-col gap-5">
        <Card
          icon={BuildingStorefrontIcon}
          title="Store details"
          description="Shown in the footer and used for your customers' contact."
        >
          <Field label="Store name">
            <input
              className={inputClass}
              value={form.storeName}
              onChange={(e) => setTop('storeName', e.target.value)}
            />
          </Field>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <Field label="Contact email">
              <input
                type="email"
                className={inputClass}
                value={form.contactEmail}
                onChange={(e) => setTop('contactEmail', e.target.value)}
                placeholder="hello@yourstore.com"
              />
            </Field>
            <Field label="Contact phone">
              <input
                className={inputClass}
                value={form.contactPhone}
                onChange={(e) => setTop('contactPhone', e.target.value)}
                placeholder="0801 234 5678"
              />
            </Field>
          </div>
          <Field label="WhatsApp number" hint="Powers the Chat With Us button on your store. e.g. 08012345678 or 2348012345678. Leave empty to hide the button.">
            <input
              className={inputClass}
              value={form.whatsappNumber}
              onChange={(e) => setTop('whatsappNumber', e.target.value)}
            />
          </Field>
        </Card>

        <Card
          icon={MapPinIcon}
          title="Store address"
          description="Shown in the footer."
        >
          <Field label="Street address">
            <input
              className={inputClass}
              value={form.address.line1}
              onChange={(e) => setNested('address', 'line1', e.target.value)}
            />
          </Field>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <Field label="City">
              <input
                className={inputClass}
                value={form.address.city}
                onChange={(e) => setNested('address', 'city', e.target.value)}
              />
            </Field>
            <Field label="State">
              <input
                className={inputClass}
                value={form.address.state}
                onChange={(e) => setNested('address', 'state', e.target.value)}
              />
            </Field>
            <Field label="Country" hint="Deliveries to other countries use the international rate below.">
              <select
                className={inputClass}
                value={form.address.country || 'Nigeria'}
                onChange={(e) => setNested('address', 'country', e.target.value)}
              >
                {countryChoices(form.address.country || 'Nigeria').map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </Field>
          </div>
        </Card>

        <Card
          icon={BanknotesIcon}
          title="Currency"
          description="Every price in your shop, and every order and payment, is in this currency. Set your product prices in it too."
        >
          <Field label="Shop currency" hint={PAYSTACK_CURRENCIES.includes(form.currency || 'NGN') ? 'Paystack and Stripe can both take this currency.' : 'Only Stripe takes this currency: choose Stripe in Payments first.'}>
            <select className={inputClass} value={form.currency || 'NGN'} onChange={(e) => setTop('currency', e.target.value)}>
              {Object.entries(CURRENCIES).map(([code, c]) => (
                <option key={code} value={code}>
                  {c.name}
                </option>
              ))}
            </select>
          </Field>
          {(form.currency || 'NGN') !== (savedCurrency || 'NGN') && (
            <p className="rounded-md border border-amber-200 bg-amber-50 p-3 text-xs text-amber-900">
              Changing the currency doesn't convert your prices. After saving, check each product's price, your delivery fees and your discount amounts.
            </p>
          )}
        </Card>

        <SearchCard seo={{ title: '', description: '', image: '', googleVerification: '', ...(form.seo || {}) }} storeName={form.storeName} onChange={(field, value) => setNested('seo', field, value)} />

        <Card
          icon={GlobeAltIcon}
          title="Social links"
          description="Leave a box empty and that icon won't show in the footer."
        >
          <Field label="Instagram">
            <input
              className={inputClass}
              value={form.social.instagram}
              onChange={(e) => setNested('social', 'instagram', e.target.value)}
              placeholder="https://instagram.com/yourstore"
            />
          </Field>
          <Field label="X (Twitter)">
            <input
              className={inputClass}
              value={form.social.x}
              onChange={(e) => setNested('social', 'x', e.target.value)}
              placeholder="https://x.com/yourstore"
            />
          </Field>
          <Field label="TikTok">
            <input
              className={inputClass}
              value={form.social.tiktok}
              onChange={(e) => setNested('social', 'tiktok', e.target.value)}
              placeholder="https://tiktok.com/@yourstore"
            />
          </Field>
        </Card>

        <Card
          icon={TruckIcon}
          title="Delivery, tax and pickup"
          description="These are applied on the server when an order is placed, so customers always pay exactly what checkout shows."
        >
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <Field label={`Delivery fee (${currencySymbol(form.currency)})`} hint="Charged on every delivery order in your own country.">
              <input
                type="number"
                min="0"
                step="0.01"
                className={inputClass}
                value={form.shipping.flatRate}
                onChange={(e) => setNested('shipping', 'flatRate', e.target.value)}
              />
            </Field>
            <Field
              label={`Free delivery from (${currencySymbol(form.currency)})`}
              hint="Orders at or above this amount ship free. Use 0 to turn this off."
            >
              <input
                type="number"
                min="0"
                step="0.01"
                className={inputClass}
                value={form.shipping.freeShippingThreshold}
                onChange={(e) => setNested('shipping', 'freeShippingThreshold', e.target.value)}
              />
            </Field>
            <Field label="Deliver to other countries" hint="Off: customers can only choose your own country at checkout.">
              <label className="flex items-center gap-2 py-2 text-sm">
                <input
                  type="checkbox"
                  checked={Boolean(form.shipping.internationalEnabled)}
                  onChange={(e) => setNested('shipping', 'internationalEnabled', e.target.checked)}
                />
                Yes, I ship abroad
              </label>
            </Field>
            {form.shipping.internationalEnabled && (
              <Field label={`International delivery fee (${currencySymbol(form.currency)})`} hint="Charged on every order delivered outside your country.">
                <input
                  type="number"
                  min="0"
                  step="0.01"
                  className={inputClass}
                  value={form.shipping.internationalRate ?? 0}
                  onChange={(e) => setNested('shipping', 'internationalRate', e.target.value)}
                />
              </Field>
            )}
            <Field label="Tax rate (%)" hint="Use 0 for no tax. Nigerian VAT is 7.5.">
              <input
                type="number"
                min="0"
                max="100"
                step="0.1"
                className={inputClass}
                value={form.tax.rate}
                onChange={(e) => setNested('tax', 'rate', e.target.value)}
              />
            </Field>
            <Field label="Tax name" hint="What customers see, e.g. VAT.">
              <input
                className={inputClass}
                value={form.tax.label}
                onChange={(e) => setNested('tax', 'label', e.target.value)}
              />
            </Field>
          </div>

          <div className="border-t pt-4 mt-1">
            <label className="flex items-center gap-2 text-sm text-gray-800 cursor-pointer mb-3">
              <input
                type="checkbox"
                className="h-4 w-4"
                checked={form.pickup.enabled}
                onChange={(e) => setNested('pickup', 'enabled', e.target.checked)}
              />
              Let customers pick up orders in store
            </label>

            {form.pickup.enabled && (
              <div className="flex flex-col gap-3">
                <Field label="Pickup location name">
                  <input
                    className={inputClass}
                    value={form.pickup.name}
                    onChange={(e) => setNested('pickup', 'name', e.target.value)}
                  />
                </Field>
                <Field label="Pickup address">
                  <input
                    className={inputClass}
                    value={form.pickup.address}
                    onChange={(e) => setNested('pickup', 'address', e.target.value)}
                  />
                </Field>
                <Field label="Ready time message">
                  <input
                    className={inputClass}
                    value={form.pickup.readyTime}
                    onChange={(e) => setNested('pickup', 'readyTime', e.target.value)}
                  />
                </Field>
              </div>
            )}
          </div>
        </Card>

        <Card
          icon={BanknotesIcon}
          title="Other ways to pay"
          description="Besides card payments. Good while your Paystack or Stripe account is waiting for activation, or for customers who prefer it. You confirm these payments yourself in Orders (Mark as paid)."
        >
          <label className="flex items-center gap-2 text-sm text-gray-800 cursor-pointer">
            <input
              type="checkbox"
              className="h-4 w-4"
              checked={Boolean(form.bankTransfer?.enabled)}
              onChange={(e) => setNested('bankTransfer', 'enabled', e.target.checked)}
            />
            {(form.currency || 'NGN') === 'NGN' ? 'Bank transfer' : 'Bank transfer, Zelle, Venmo or Cash App'}
          </label>
          {form.bankTransfer?.enabled && (
            <div className="flex flex-col gap-3">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <Field label="Bank name">
                  <input className={inputClass} placeholder="e.g. GTBank" value={form.bankTransfer?.bankName || ''} onChange={(e) => setNested('bankTransfer', 'bankName', e.target.value)} />
                </Field>
                <Field label="Account number" hint={(form.currency || 'NGN') === 'NGN' ? '10 digits' : 'Account number or IBAN'}>
                  <input
                    className={inputClass}
                    inputMode={(form.currency || 'NGN') === 'NGN' ? 'numeric' : 'text'}
                    maxLength={(form.currency || 'NGN') === 'NGN' ? 10 : 40}
                    value={form.bankTransfer?.accountNumber || ''}
                    onChange={(e) => setNested('bankTransfer', 'accountNumber', (form.currency || 'NGN') === 'NGN' ? e.target.value.replace(/\D/g, '') : e.target.value)}
                  />
                </Field>
              </div>
              <Field label="Account name">
                <input className={inputClass} value={form.bankTransfer?.accountName || ''} onChange={(e) => setNested('bankTransfer', 'accountName', e.target.value)} />
              </Field>
              {(form.currency || 'NGN') !== 'NGN' && (
                <Field label={`${bankCodeLabel(form.currency)} (optional)`} hint={{ USD: 'The 9-digit ABA routing number for transfers.', GBP: 'Six digits, e.g. 20-00-00.', EUR: 'Needed for transfers from outside your country.' }[form.currency] || 'For transfers from abroad.'}>
                  <input className={inputClass} value={form.bankTransfer?.bankCode || ''} onChange={(e) => setNested('bankTransfer', 'bankCode', e.target.value)} />
                </Field>
              )}
              <div className="rounded-lg border border-dashed p-3">
                <p className="text-sm font-medium text-gray-800">Zelle, Venmo or Cash App (optional)</p>
                <p className="mb-3 mt-0.5 text-xs text-gray-500">How most people in the US send money. Fill in any you use; you can use these without bank details.</p>
                <div className="grid gap-3 sm:grid-cols-3">
                  <Field label="Zelle (email or phone)">
                    <input className={inputClass} value={form.bankTransfer?.zelle || ''} onChange={(e) => setNested('bankTransfer', 'zelle', e.target.value)} placeholder="pay@yourshop.com" />
                  </Field>
                  <Field label="Venmo">
                    <input className={inputClass} value={form.bankTransfer?.venmo || ''} onChange={(e) => setNested('bankTransfer', 'venmo', e.target.value)} placeholder="@yourshop" />
                  </Field>
                  <Field label="Cash App">
                    <input className={inputClass} value={form.bankTransfer?.cashApp || ''} onChange={(e) => setNested('bankTransfer', 'cashApp', e.target.value)} placeholder="$yourshop" />
                  </Field>
                </div>
              </div>
              <Field label="Note for customers (optional)" hint="e.g. Send your receipt on WhatsApp to 0803...">
                <input className={inputClass} value={form.bankTransfer?.note || ''} onChange={(e) => setNested('bankTransfer', 'note', e.target.value)} />
              </Field>
              <Field label="Hold items for (hours)" hint="Unpaid transfer orders are cancelled after this and the items go back on sale. 1 to 168 (a week, for transfers from abroad).">
                <input type="number" min={1} max={168} className={inputClass} value={form.bankTransfer?.holdHours ?? 24} onChange={(e) => setNested('bankTransfer', 'holdHours', e.target.value)} />
              </Field>
            </div>
          )}

          <div className="border-t pt-4 mt-1">
            <label className="flex items-center gap-2 text-sm text-gray-800 cursor-pointer mb-3">
              <input
                type="checkbox"
                className="h-4 w-4"
                checked={Boolean(form.payOnDelivery?.enabled)}
                onChange={(e) => setNested('payOnDelivery', 'enabled', e.target.checked)}
              />
              Pay on delivery (or when collecting)
            </label>
            {form.payOnDelivery?.enabled && (
              <Field label="Note for customers" hint="e.g. Cash or transfer to the rider. Lagos only.">
                <input className={inputClass} value={form.payOnDelivery?.note || ''} onChange={(e) => setNested('payOnDelivery', 'note', e.target.value)} />
              </Field>
            )}
          </div>
        </Card>

        <Card
          icon={MegaphoneIcon}
          title="Announcement bar"
          description="A thin strip across the top of every storefront page. Good for sales and free-delivery notices."
        >
          <label className="flex items-center gap-2 text-sm text-gray-800 cursor-pointer">
            <input
              type="checkbox"
              className="h-4 w-4"
              checked={form.announcement.enabled}
              onChange={(e) => setNested('announcement', 'enabled', e.target.checked)}
            />
            Show the announcement bar
          </label>
          <Field label="Message">
            <input
              className={inputClass}
              value={form.announcement.text}
              onChange={(e) => setNested('announcement', 'text', e.target.value)}
              placeholder={`Free delivery on orders over ${currencySymbol(form.currency)}50,000`}
            />
          </Field>
          <Field label="Link (optional)" hint="e.g. /shop. Leave empty for no link.">
            <input
              className={inputClass}
              value={form.announcement.link}
              onChange={(e) => setNested('announcement', 'link', e.target.value)}
            />
          </Field>
        </Card>

        <OpeningHoursCard
          hours={{ ...defaultSettings.hours, ...form.hours }}
          onChange={(field, value) => setNested('hours', field, value)}
        />
      </div>

      <div className="sticky bottom-0 bg-gray-50/90 backdrop-blur py-4 mt-6 flex items-center gap-4">
        <button
          type="submit"
          disabled={saving}
          className="bg-blue-600 text-white px-6 py-2.5 rounded-md text-sm font-medium hover:bg-blue-700 disabled:opacity-50"
        >
          {saving ? 'Saving...' : 'Save settings'}
        </button>

        {saved && (
          <span className="flex items-center gap-1 text-sm text-green-600">
            <CheckCircleIcon className="h-5 w-5" /> Saved
          </span>
        )}
        {error && <span className="text-sm text-red-600">{error}</span>}
      </div>
    </form>
  )
}

export default AdminSettings