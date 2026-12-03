import { useState } from 'react'
import { Link } from 'react-router-dom'
import {
  CalendarDaysIcon,
  ChatBubbleLeftRightIcon,
  CheckIcon,
  CreditCardIcon,
  EnvelopeIcon,
} from '@heroicons/react/24/outline'
import ThemePreview from '../../components/ThemePreview'
import TemplateCard from '../components/TemplateCard'
import { TEMPLATE_LIST } from '../../utils/themes'
import { useAllTemplates, previewTheme, usePlans, useDemos, naira } from '../usePlatformData'
import { PLATFORM_NAME, PLATFORM_DOMAIN } from '../../utils/storeContext'
import { BrandMark } from '../PlatformLayout'
import Support from './Support'
// The kinds of business the platform is for (each a soft colour of its own)
const FOR = [
  ['Fashion', 'bg-orange-100 text-orange-900'],
  ['Food and drinks', 'bg-amber-100 text-amber-900'],
  ['Beauty and salons', 'bg-pink-100 text-pink-900'],
  ['Gadgets', 'bg-indigo-100 text-indigo-900'],
  ['Home and furniture', 'bg-green-100 text-green-900'],
  ['Services and bookings', 'bg-slate-100 text-slate-800'],
]

const STEPS = [
  ['Name your shop', `You get your own link straight away: yourshop.${PLATFORM_DOMAIN || 'ehistore.com'}`, 'text-indigo-700'],
  ['Make it yours', 'Pick a template, add products and photos, set your colours. Keep the sample products while you set up.', 'text-coral'],
  ['Share and get paid', 'Connect Paystack, or start with bank transfer, publish, and post your link everywhere.', 'text-amber-600'],
]

// The hero speaks to two kinds of visitor
const AUDIENCES = {
  merchant: {
    tab: 'For merchants',
    badge: 'Free to build. Pay only when you go live.',
    title: 'Your online shop, ready today.',
    text: 'Sell, take bookings and get paid, all in one link. No coding, no developer, no waiting.',
    points: [
      ['Give your brand visibility', 'Your own shop link, your logo and colours'],
      ['Boost your sales', 'Discount codes, newsletter and WhatsApp button'],
      ['Track your profit', 'Sales, orders and customers in one dashboard'],
      ['Strong SEO', 'Every product listed on Google search'],
    ],
    cta: 'Start your shop free',
  },
  developer: {
    tab: 'For developers',
    badge: 'Build client shops without starting from scratch.',
    title: 'Ship client stores in a day, not a month.',
    text: 'Start from a template, customise every section in the builder, then hand the shop to your client with payments already working.',
    points: [
      ['Many shops, one account', 'Run your clients’ shops from one login'],
      ['Payments built in', 'Paystack checkout ready on every shop'],
      ['Their own domain', 'Connect a client’s .com on Pro'],
      ['SEO done for you', 'Sitemaps and Google listings out of the box'],
    ],
    cta: 'Build your first client shop',
  },
}

// What each plan includes, worded for merchants
function planFeatures(plan, trialDays) {
  if (plan.id === 'free') {
    return [
      `Up to ${plan.productLimit} products`,
      '5 starter templates and the builder',
      'Paystack payments to your own account',
      'Orders, customers and discount codes',
      'Your own shop link',
      `“Built with ${PLATFORM_NAME}” in the footer`,
      'Free forever, no card needed',
    ]
  }
  return [
    'All templates and the drag-and-drop builder',
    plan.productLimit ? `Up to ${plan.productLimit} products` : 'Unlimited products',
    'Paystack payments to your own account',
    'Bookings and a newsletter',
    'Orders, customers and discount codes',
    plan.customDomain ? 'Use your own .com address' : 'Your own shop link',
    plan.staffAccounts ? 'Staff accounts' : null,
    plan.ownTemplates ? 'Save your own designs' : null,
    plan.poweredBy ? `Small “Powered by ${PLATFORM_NAME}” line` : `No ${PLATFORM_NAME} branding`,
    `${trialDays}-day free trial when you publish`,
  ].filter(Boolean)
}

function Tick() {
  return <CheckIcon className="h-5 w-5 shrink-0" />
}

function Landing() {
  const [audience, setAudience] = useState('merchant')
  const view = AUDIENCES[audience] || AUDIENCES.merchant
  const plans = usePlans()
  const demos = useDemos()
  // The same templates as the Templates page, with any Template Studio edits
  const templates = useAllTemplates()
  const templateCount = templates.length
  const byId = (id) => templates.find((t) => t.id === id) || TEMPLATE_LIST.find((t) => t.id === id)
  const showcase = ['furnish', 'bloom', 'fresh'].map(byId).filter(Boolean)
  const hero = byId('fresh') || templates[0]
  const phone = byId('glow') || templates[1]
  
  return (
    <div className="font-ui text-ink">
      {/* Hero: the promise, what you get, and two of the real templates */}
      <section className="bg-violet-50">
        <div className="mx-auto grid max-w-6xl items-center gap-12 px-4 pb-20 pt-12 sm:px-6 md:grid-cols-2 md:pt-16">
          <div>
            {/* Who it's for: shop owners, or developers building for clients */}
            <div className="mb-6 inline-flex rounded-full border border-violet-200 bg-white p-1 text-sm font-semibold" role="tablist" aria-label="Who is this for">
              {Object.entries(AUDIENCES).map(([key, a]) => (
                <button
                  key={key}
                  type="button"
                  role="tab"
                  aria-selected={audience === key}
                  onClick={() => setAudience(key)}
                  className={`rounded-full px-4 py-2 transition ${audience === key ? 'bg-indigo-700 text-white' : 'text-slate-600 hover:text-ink'}`}
                >
                  {a.tab}
                </button>
              ))}
            </div>
            <p className="mb-4 text-sm font-semibold text-indigo-700">{view.badge}</p>
            <h1 className="font-brand text-4xl font-extrabold leading-[1.02] tracking-tight sm:text-5xl lg:text-6xl">{view.title}</h1>
            <p className="mt-5 text-lg text-slate-600">{view.text}</p>
            <ul className="mt-6 grid gap-3 sm:grid-cols-2">
              {view.points.map(([title, detail]) => (
                <li key={title} className="flex gap-2.5">
                  <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-indigo-700 text-white">
                    <CheckIcon className="h-3.5 w-3.5" />
                  </span>
                  <span>
                    <strong className="block text-sm text-ink">{title}</strong>
                    <span className="text-sm text-slate-600">{detail}</span>
                  </span>
                </li>
              ))}
            </ul>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link to="/signup" className="rounded-xl bg-indigo-700 px-6 py-3.5 font-semibold text-white hover:bg-indigo-800">
                {view.cta}
              </Link>
              <Link to="/templates" className="rounded-xl border border-slate-300 bg-white px-6 py-3.5 font-semibold text-ink hover:bg-slate-50">
                See templates
              </Link>
            </div>
            <p className="mt-4 text-sm text-slate-500">Built for every kind of Nigerian business.</p>
          </div>
          <div className="relative mx-auto w-full max-w-md">
            <div className="pointer-events-none rotate-2 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xl">
              {hero && <ThemePreview theme={previewTheme(hero)} />}
            </div>
            {phone && (
              <div className="pointer-events-none absolute -bottom-8 -left-6 hidden w-56 -rotate-3 overflow-hidden rounded-xl border border-slate-200 bg-white shadow-lg sm:block">
                <ThemePreview theme={previewTheme(phone)} compact />
              </div>
            )}
            <div className="absolute -right-4 -top-5 hidden items-center gap-2.5 rounded-2xl bg-white p-3 shadow-lg sm:flex">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-green-100 text-green-700"><Tick /></span>
              <span className="text-left">
                <strong className="block text-sm">Payment received</strong>
                <span className="text-xs text-slate-600">₦28,000 · Paystack</span>
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* Who it's for */}
      <section className="mx-auto max-w-6xl px-4 pt-16 text-center sm:px-6">
        <p className="text-sm font-semibold uppercase tracking-widest text-slate-500">Built for every kind of Nigerian business</p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          {FOR.map(([label, colour]) => (
            <span key={label} className={`rounded-full px-5 py-3 text-sm font-semibold ${colour}`}>{label}</span>
          ))}
        </div>
      </section>

      {/* Features: a mosaic of tiles */}
      <section id="features" className="mx-auto max-w-6xl scroll-mt-20 px-4 py-20 sm:px-6">
        <h2 className="max-w-3xl font-brand text-4xl font-extrabold leading-[1.02] tracking-tight sm:text-5xl">
          More than a shop. A whole business in one link.
        </h2>
        <div className="mt-10 grid gap-4 md:grid-cols-3">
          <div className="flex flex-col gap-6 rounded-3xl bg-indigo-700 p-8 text-white sm:flex-row md:col-span-2">
            <div className="flex-1">
              <h3 className="font-brand text-3xl font-extrabold tracking-tight">Drag, drop, done</h3>
              <p className="mt-3 text-indigo-100">
                {templateCount} templates and a builder that works like moving cards around. Change words, colours, sliders and sections, and watch it update live.
              </p>
            </div>
            <div aria-hidden="true" className="flex flex-1 flex-col gap-2 rounded-2xl bg-white p-3.5 text-sm text-ink">
              <span className="rounded-lg border border-slate-200 px-3 py-2.5">⋮⋮&nbsp; Hero banner</span>
              <span className="rounded-lg border-2 border-indigo-700 bg-violet-50 px-3 py-2.5">⋮⋮&nbsp; Best sellers slider</span>
              <span className="rounded-lg border border-slate-200 px-3 py-2.5">⋮⋮&nbsp; Book an appointment</span>
              <span className="rounded-lg border border-dashed border-slate-300 px-3 py-2.5 font-semibold text-indigo-700">+ Add a section</span>
            </div>
          </div>
          <div className="rounded-3xl bg-ink p-8 text-white">
            <CreditCardIcon className="h-9 w-9 text-sun" />
            <h3 className="mt-3 font-brand text-2xl font-extrabold tracking-tight">Paid with Paystack</h3>
            <p className="mt-2 text-slate-300">Card, transfer and USSD go straight into your own account. Bank transfer works too.</p>
          </div>
          <div className="rounded-3xl bg-orange-50 p-8">
            <CalendarDaysIcon className="h-9 w-9 text-orange-700" />
            <h3 className="mt-3 font-brand text-2xl font-extrabold tracking-tight">Bookings</h3>
            <p className="mt-2 text-slate-600">Nail fixes, haircuts, tables, fittings, classes. Customers pick a free time, you confirm.</p>
          </div>
          <div className="rounded-3xl bg-yellow-50 p-8">
            <EnvelopeIcon className="h-9 w-9 text-yellow-700" />
            <h3 className="mt-3 font-brand text-2xl font-extrabold tracking-tight">Newsletter</h3>
            <p className="mt-2 text-slate-600">Collect emails on your shop. Send new arrivals and offers in a few clicks.</p>
          </div>
          <div className="rounded-3xl bg-green-50 p-8">
            <ChatBubbleLeftRightIcon className="h-9 w-9 text-green-700" />
            <h3 className="mt-3 font-brand text-2xl font-extrabold tracking-tight">WhatsApp and Google</h3>
            <p className="mt-2 text-slate-600">A chat button on every page, and every product listed on Google search.</p>
          </div>
        </div>
      </section>

      {/* Templates */}
      <section className="bg-ink text-white">
        <div className="mx-auto max-w-6xl px-4 py-20 sm:px-6">
          <div className="flex flex-wrap items-end justify-between gap-5">
            <div className="max-w-2xl">
              <h2 className="font-brand text-4xl font-extrabold leading-[1.02] tracking-tight sm:text-5xl">Start from a shop that already looks good</h2>
              <p className="mt-3 text-lg text-slate-300">Each template comes with sample products and photos. Keep them while you set up.</p>
            </div>
            <Link to="/templates" className="rounded-xl bg-white px-6 py-3.5 font-semibold text-ink hover:bg-slate-100">
              See all {templateCount} templates
            </Link>
          </div>
          <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {showcase.map((t) => (
              <TemplateCard key={t.id} template={t} demoUrl={demos[t.id]} startTo={`/signup?template=${t.id}`} />
            ))}
          </div>
        </div>
      </section>

      {/* Market */}
      <section className="mx-auto max-w-6xl px-4 pt-20 sm:px-6">
        <div className="flex flex-col gap-8 rounded-[28px] bg-sun p-8 md:flex-row md:items-center md:p-12">
          <div className="flex-1">
            <p className="text-xs font-bold uppercase tracking-widest text-yellow-900">Market</p>
            <h2 className="mt-3 font-brand text-4xl font-extrabold leading-[1.05] tracking-tight">More buyers find you on the Market</h2>
            <p className="mt-3 text-lg text-yellow-950">
              Every live shop can show up on the {PLATFORM_NAME} Market, where shoppers browse products from shops across Nigeria.
            </p>
            <Link to="/market" className="mt-6 inline-block rounded-xl bg-ink px-6 py-3.5 font-semibold text-white hover:bg-black">
              Explore the Market
            </Link>
          </div>
          <div aria-hidden="true" className="grid flex-1 grid-cols-3 gap-3">
            {[['bg-orange-100', 'Adire set', '₦28,000'], ['bg-indigo-100', 'Earbuds', '₦15,500'], ['bg-green-100', 'Shea butter', '₦4,000']].map(([bg, name, price]) => (
              <div key={name} className="rounded-2xl bg-white p-2.5 text-sm">
                <div className={`h-24 rounded-xl ${bg}`} />
                <span className="mt-2 block">{name}</span>
                <strong>{price}</strong>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Steps */}
      <section className="mx-auto max-w-6xl px-4 py-20 sm:px-6">
        <h2 className="text-center font-brand text-4xl font-extrabold tracking-tight sm:text-5xl">Open for business in 3 steps</h2>
        <ol className="mt-10 grid gap-4 md:grid-cols-3">
          {STEPS.map(([title, text, colour], i) => (
            <li key={title} className="rounded-3xl border border-slate-200 p-7">
              <span className={`font-brand text-5xl font-extrabold ${colour}`}>0{i + 1}</span>
              <h3 className="mt-3 font-brand text-2xl font-extrabold tracking-tight">{title}</h3>
              <p className="mt-2 text-slate-600">{text}</p>
            </li>
          ))}
        </ol>
      </section>

      {/* Pricing */}
      <section id="pricing" className="scroll-mt-20 bg-violet-50">
        <div className="mx-auto max-w-6xl px-4 py-20 sm:px-6">
          <h2 className="text-center font-brand text-4xl font-extrabold tracking-tight sm:text-5xl">Pricing that makes sense in naira</h2>
          <p className="mt-3 text-center text-slate-600">
            Start on Free and sell straight away. Upgrade when you need more products, every template and your own brand
            {plans?.trialDays ? `. Basic and Pro come with a ${plans.trialDays}-day free trial` : ''}.
          </p>
          <div className="mt-10 grid gap-6 md:grid-cols-3">
            {(plans?.plans || []).map((plan) => {
              const pro = plan.id === 'pro'
              return (
                <div key={plan.id} className={`flex flex-col rounded-3xl p-8 ${pro ? 'bg-indigo-700 text-white' : 'bg-white'}`}>
                  <div className="flex items-center justify-between">
                    <h3 className="font-brand text-2xl font-extrabold">{plan.name}</h3>
                    {pro && <span className="rounded-full bg-sun px-3 py-1 text-xs font-bold text-ink">Best for brands</span>}
                    {plan.id === 'free' && <span className="rounded-full bg-indigo-100 px-3 py-1 text-xs font-bold text-indigo-800">No card needed</span>}
                  </div>
                  <p className="mt-4">
                    <span className="font-brand text-5xl font-extrabold">{naira(plan.price)}</span>
                    <span className={pro ? 'text-indigo-100' : 'text-slate-500'}> / month</span>
                  </p>
                  <ul className={`mt-6 flex-1 space-y-2.5 ${pro ? 'text-indigo-50' : 'text-slate-700'}`}>
                    {planFeatures(plan, plans.trialDays).map((f) => (
                      <li key={f} className="flex gap-2 text-sm">
                        <span className={pro ? 'text-sun' : 'text-indigo-700'}><Tick /></span>
                        {f}
                      </li>
                    ))}
                  </ul>
                  <Link
                    to="/signup"
                    className={`mt-8 rounded-xl px-4 py-3.5 text-center font-semibold ${pro ? 'bg-white text-ink hover:bg-indigo-50' : 'border border-ink text-ink hover:bg-slate-50'}`}
                  >
                    Start free
                  </Link>
                </div>
              )
            })}
            {plans?.failed && <p className="text-center text-slate-500 md:col-span-3">Prices couldn't load. Please refresh.</p>}
          </div>
        </div>
      </section>

      {/* Support */}
      <Support embedded />
      {/* <Support email={supportEmail} whatsapp={supportWhatsApp} /> */}
      
      {/* FAQ */} 


      {/* Final call */}
      <section className="mx-auto flex max-w-6xl flex-col items-center px-4 py-20 text-center sm:px-6">
        <BrandMark className="h-16 w-16" />
        <h2 className="mt-5 font-brand text-5xl font-extrabold leading-none tracking-tight sm:text-6xl">Open your store today.</h2>
        <p className="mt-4 text-lg text-slate-600">Your first product can be online in five minutes.</p>
        <Link to="/signup" className="mt-7 rounded-xl bg-indigo-700 px-8 py-4 text-lg font-semibold text-white hover:bg-indigo-800">
          Start free
        </Link>
      </section>
    </div>
  )
}

export default Landing
