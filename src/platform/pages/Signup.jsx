import { useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import ShopFields, { inputClass } from '../components/ShopFields'
import { signup, saveAccount, adminLink, errorMessage } from '../../services/platformService'
import { PLATFORM_NAME } from '../../utils/storeContext'
import { CheckIcon } from '@heroicons/react/24/outline'
import ThemePreview from '../../components/ThemePreview'
import { useAllTemplates, previewTheme } from '../usePlatformData'
import { TEMPLATE_LIST } from '../../utils/themes'

const isTemplateId = (id) => typeof id === 'string' && /^[a-z][a-z0-9-]{1,29}$/.test(id)

// Account + first shop in one form. On success the merchant lands straight in
// their new shop's admin, already wearing the chosen template.
function Signup() {
  const [params] = useSearchParams()
  // Built-in or Template Studio; the server falls back to Classic if unknown
  const initialTemplate = isTemplateId(params.get('template')) ? params.get('template') : 'classic'

  const [account, setAccount] = useState({ name: '', email: '', password: '' })
  const [shop, setShop] = useState({ shopName: '', slug: '', template: initialTemplate })
  const [slugReady, setSlugReady] = useState(false)
  const [agreed, setAgreed] = useState(false)
  const [busy, setBusy] = useState('')
  const [error, setError] = useState('')

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')
    setBusy('Creating your shop…')
    try {
      const result = await signup({ ...account, ...shop, acceptTerms: agreed })
      saveAccount(result.account)
      setBusy('Opening your shop…')
      const { url } = await adminLink(result.shop._id)
      window.location.assign(url)
    } catch (err) {
      const data = err?.response?.data
      if (data?.field === 'slug' && data.suggestion) setShop((s) => ({ ...s, slug: data.suggestion }))
      setError(errorMessage(err))
      setBusy('')
    }
  }

  const templates = useAllTemplates()
  const chosen = templates.find((t) => t.id === shop.template) || TEMPLATE_LIST.find((t) => t.id === shop.template) || templates[0]
  const set = (field) => (e) => setAccount({ ...account, [field]: e.target.value })

  return (
    <section className="font-ui text-ink lg:grid lg:grid-cols-[minmax(0,1fr)_420px]">
      <div className="mx-auto w-full max-w-3xl px-4 py-12 sm:px-8">
      <p className="text-sm font-semibold text-indigo-700">Free to build · Private until you publish</p>
      <h1 className="mt-2 font-brand text-4xl font-extrabold tracking-tight sm:text-5xl">Open your shop</h1>
      <p className="mt-3 text-slate-600">
        Name it, pick a look, and you'll be inside your shop's dashboard in a minute.
      </p>

      <form onSubmit={handleSubmit} className="mt-8 space-y-10">
        <fieldset>
          <legend className="mb-4 font-brand text-xl font-extrabold text-ink">1. Your shop</legend>
          <ShopFields value={shop} onChange={setShop} onReady={setSlugReady} />
        </fieldset>

        <fieldset className="space-y-5">
          <legend className="mb-4 font-brand text-xl font-extrabold text-ink">2. About you</legend>
          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <label htmlFor="name" className="mb-1.5 block text-sm font-medium text-slate-800">Your name</label>
              <input id="name" className={inputClass} required maxLength={80} autoComplete="name" value={account.name} onChange={set('name')} />
            </div>
            <div>
              <label htmlFor="email" className="mb-1.5 block text-sm font-medium text-slate-800">Email</label>
              <input id="email" type="email" className={inputClass} required autoComplete="email" value={account.email} onChange={set('email')} />
            </div>
          </div>
          <div>
            <label htmlFor="password" className="mb-1.5 block text-sm font-medium text-slate-800">Password</label>
            <input id="password" type="password" className={inputClass} required minLength={8} maxLength={72} autoComplete="new-password" value={account.password} onChange={set('password')} />
            <p className="mt-1.5 text-xs text-slate-500">At least 8 characters.</p>
          </div>
        </fieldset>

        <label className="flex items-start gap-3 text-sm text-slate-700">
          <input type="checkbox" required className="mt-0.5 h-4 w-4 accent-indigo-700" checked={agreed} onChange={(e) => setAgreed(e.target.checked)} />
          <span>
            I agree to the {PLATFORM_NAME}{' '}
            <Link to="/terms" target="_blank" className="font-semibold text-indigo-700 underline">Terms of Service</Link> and{' '}
            <Link to="/acceptable-use" target="_blank" className="font-semibold text-indigo-700 underline">Acceptable Use Policy</Link>.
          </span>
        </label>

        {error && <p className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">{error}</p>}

        <div>
          <button
            type="submit"
            disabled={Boolean(busy) || !slugReady || !agreed}
            className="w-full rounded-xl bg-indigo-700 py-3.5 font-semibold text-white hover:bg-indigo-800 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {busy || 'Create my shop'}
          </button>
          <p className="mt-3 text-center text-sm text-slate-500">
            Already have an account? <Link to="/login" className="font-semibold text-indigo-700">Log in</Link>
          </p>
        </div>
      </form>
      </div>

      {/* The chosen template, live */}
      <aside className="bg-ink px-4 py-10 text-white sm:px-8 lg:sticky lg:top-16 lg:h-[calc(100vh-4rem)] lg:overflow-y-auto">
        <p className="text-sm text-indigo-200">Your shop will start like this</p>
        <h2 className="mt-1 font-brand text-2xl font-extrabold">{chosen?.label || 'Your template'}</h2>
        {chosen && (
          <div className="pointer-events-none mt-5 overflow-hidden rounded-2xl bg-white">
            <ThemePreview theme={previewTheme(chosen)} />
          </div>
        )}
        <ul className="mt-6 space-y-3 text-sm text-slate-200">
          <li className="flex gap-2"><CheckIcon className="h-5 w-5 shrink-0 text-sun" />Sample products and photos you can keep or replace</li>
          <li className="flex gap-2"><CheckIcon className="h-5 w-5 shrink-0 text-sun" />Change the template, colours and words any time</li>
          <li className="flex gap-2"><CheckIcon className="h-5 w-5 shrink-0 text-sun" />Nothing goes live until you press Publish</li>
        </ul>
      </aside>
    </section>
  )
}


export default Signup
