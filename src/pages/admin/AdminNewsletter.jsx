import { useCallback, useEffect, useState } from 'react'
import { EnvelopeIcon, PaperAirplaneIcon, TrashIcon, ArrowDownTrayIcon } from '@heroicons/react/24/outline'
import { useAuth } from '../../context/AuthContext'
import {
  getNewsletterConfig, saveNewsletterConfig, getSubscribers, addSubscribers, removeSubscriber, exportSubscribers,
  getCampaigns, saveCampaign, deleteCampaign, testCampaign, sendCampaign,
} from '../../services/newsletterService'
import { uploadImage } from '../../services/uploadService'

const inputClass = 'border rounded-md p-2 w-full text-sm'
const errorOf = (e, fallback) => e.response?.data?.message || fallback
const when = (d) => (d ? new Date(d).toLocaleString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' }) : '')

function Tabs({ tab, setTab, items }) {
  return (
    <div className="mb-6 flex gap-1 border-b" role="tablist">
      {items.map(([id, label]) => (
        <button
          key={id}
          type="button"
          role="tab"
          aria-selected={tab === id}
          onClick={() => setTab(id)}
          className={`-mb-px border-b-2 px-4 py-2 text-sm font-medium ${tab === id ? 'border-blue-600 text-blue-700' : 'border-transparent text-gray-500 hover:text-gray-800'}`}
        >
          {label}
        </button>
      ))}
    </div>
  )
}

// ---------- settings ----------

function SetupTab({ config, onSaved, token }) {
  const [form, setForm] = useState(config)
  const [msg, setMsg] = useState('')
  useEffect(() => setForm(config), [config])
  const save = async (patch = {}) => {
    setMsg('')
    try {
      const next = await saveNewsletterConfig({ ...form, ...patch }, token)
      onSaved(next)
      setMsg('Saved')
    } catch (e) {
      setMsg(errorOf(e, 'Could not save'))
    }
  }
  return (
    <div className="max-w-xl space-y-5">
      <label className="flex items-start gap-3 rounded-lg border p-4">
        <input type="checkbox" className="mt-1" checked={Boolean(form.enabled)} onChange={(e) => save({ enabled: e.target.checked })} />
        <span>
          <span className="block font-medium">Newsletter is {form.enabled ? 'on' : 'off'}</span>
          <span className="text-sm text-gray-500">
            Customers can sign up with their email. Each one gets a link to confirm, so only real, willing people join your list.
          </span>
        </span>
      </label>
      <div>
        <label htmlFor="nl-heading" className="mb-1 block text-xs text-gray-500">Signup heading</label>
        <input id="nl-heading" className={inputClass} value={form.heading || ''} maxLength={80} onChange={(e) => setForm({ ...form, heading: e.target.value })} />
      </div>
      <div>
        <label htmlFor="nl-text" className="mb-1 block text-xs text-gray-500">Text under it</label>
        <input id="nl-text" className={inputClass} value={form.text || ''} maxLength={300} onChange={(e) => setForm({ ...form, text: e.target.value })} />
      </div>
      <div>
        <label htmlFor="nl-button" className="mb-1 block text-xs text-gray-500">Button text</label>
        <input id="nl-button" className={inputClass} value={form.buttonLabel || ''} maxLength={30} onChange={(e) => setForm({ ...form, buttonLabel: e.target.value })} />
      </div>
      <label className="flex items-center gap-2 text-sm">
        <input type="checkbox" checked={form.showInFooter !== false} onChange={(e) => setForm({ ...form, showInFooter: e.target.checked })} />
        Show a signup box in the footer of every page
      </label>
      <p className="text-sm text-gray-500">
        For a bigger signup box on your homepage, add the <b>Newsletter signup</b> section in the Builder.
      </p>
      <div className="flex items-center gap-3">
        <button type="button" onClick={() => save()} className="rounded-md bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700">Save</button>
        {msg && <span className="text-sm text-gray-600">{msg}</span>}
      </div>
    </div>
  )
}

// ---------- subscribers ----------

const SUB_STATUS = {
  subscribed: 'bg-green-100 text-green-800',
  pending: 'bg-amber-100 text-amber-800',
  unsubscribed: 'bg-gray-100 text-gray-600',
}

function SubscribersTab({ token, onChange }) {
  const [filter, setFilter] = useState({ status: '', q: '', page: 1 })
  const [data, setData] = useState({ items: [], total: 0, pages: 1 })
  const [adding, setAdding] = useState(false)
  const [text, setText] = useState('')
  const [consent, setConsent] = useState(false)
  const [msg, setMsg] = useState('')

  const load = useCallback(() => {
    getSubscribers(filter, token).then(setData).catch((e) => setMsg(errorOf(e, 'Could not load subscribers')))
  }, [filter, token])
  useEffect(() => {
    load()
  }, [load])

  const add = async (e) => {
    e.preventDefault()
    setMsg('')
    try {
      const r = await addSubscribers({ text, consent }, token)
      setMsg(`${r.added} added${r.already ? `, ${r.already} already on your list` : ''}${r.invalid.length ? `. Not emails: ${r.invalid.join(', ')}` : ''}`)
      setText('')
      setAdding(false)
      load()
      onChange()
    } catch (err) {
      setMsg(errorOf(err, 'Could not add them'))
    }
  }
  const remove = async (s) => {
    if (!window.confirm(`Remove ${s.email} from your list completely?`)) return
    await removeSubscriber(s._id, token).catch(() => {})
    load()
    onChange()
  }
  const download = async () => {
    const blob = await exportSubscribers(token)
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = 'subscribers.csv'
    a.click()
    URL.revokeObjectURL(url)
  }

  return (
    <div>
      <div className="mb-4 flex flex-wrap items-center gap-2">
        <input
          aria-label="Search by email"
          placeholder="Search email"
          className="w-56 rounded-md border p-2 text-sm"
          value={filter.q}
          onChange={(e) => setFilter({ ...filter, q: e.target.value, page: 1 })}
        />
        <select aria-label="Status" className="rounded-md border p-2 text-sm" value={filter.status} onChange={(e) => setFilter({ ...filter, status: e.target.value, page: 1 })}>
          <option value="">Everyone</option>
          <option value="subscribed">Subscribed</option>
          <option value="pending">Waiting to confirm</option>
          <option value="unsubscribed">Unsubscribed</option>
        </select>
        <div className="ml-auto flex gap-2">
          <button type="button" onClick={download} className="inline-flex items-center gap-1 rounded-md border px-3 py-2 text-sm hover:bg-gray-50">
            <ArrowDownTrayIcon className="h-4 w-4" /> Export CSV
          </button>
          <button type="button" onClick={() => setAdding(!adding)} className="rounded-md bg-blue-600 px-3 py-2 text-sm font-semibold text-white hover:bg-blue-700">
            Add people
          </button>
        </div>
      </div>

      {adding && (
        <form onSubmit={add} className="mb-6 space-y-3 rounded-lg border bg-gray-50 p-4">
          <label htmlFor="nl-add" className="block text-sm font-medium">One per line: an email, or "Name, email"</label>
          <textarea id="nl-add" rows={5} className={inputClass} value={text} onChange={(e) => setText(e.target.value)} placeholder={'amaka@gmail.com\nTunde, tunde@yahoo.com'} />
          <label className="flex items-start gap-2 text-sm">
            <input type="checkbox" className="mt-1" checked={consent} onChange={(e) => setConsent(e.target.checked)} />
            These people agreed to get emails from my shop. (Emailing people who didn't agree breaks Nigeria's data protection rules and gets emails marked as spam.)
          </label>
          <button type="submit" disabled={!consent || !text.trim()} className="rounded-md bg-blue-600 px-4 py-2 text-sm font-semibold text-white disabled:opacity-50">Add</button>
        </form>
      )}
      {msg && <p className="mb-4 text-sm text-gray-700">{msg}</p>}

      <div className="overflow-x-auto rounded-lg border bg-white">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 text-left text-xs uppercase text-gray-500">
            <tr><th className="p-3">Email</th><th className="p-3">Name</th><th className="p-3">Status</th><th className="p-3">Joined</th><th className="p-3"><span className="sr-only">Remove</span></th></tr>
          </thead>
          <tbody>
            {data.items.map((s) => (
              <tr key={s._id} className="border-t">
                <td className="p-3 break-all">{s.email}</td>
                <td className="p-3">{s.name}</td>
                <td className="p-3"><span className={`rounded-full px-2 py-0.5 text-xs ${SUB_STATUS[s.status]}`}>{s.status === 'pending' ? 'waiting to confirm' : s.status}</span></td>
                <td className="p-3 text-gray-500">{when(s.subscribedAt || s.createdAt)}</td>
                <td className="p-3 text-right">
                  <button type="button" onClick={() => remove(s)} aria-label={`Remove ${s.email}`} className="text-gray-400 hover:text-red-600"><TrashIcon className="h-4 w-4" /></button>
                </td>
              </tr>
            ))}
            {!data.items.length && <tr><td colSpan={5} className="p-6 text-center text-gray-500">No one yet.</td></tr>}
          </tbody>
        </table>
      </div>
      {data.pages > 1 && (
        <div className="mt-3 flex items-center gap-3 text-sm">
          <button type="button" disabled={filter.page <= 1} onClick={() => setFilter({ ...filter, page: filter.page - 1 })} className="rounded border px-3 py-1 disabled:opacity-40">Previous</button>
          <span>Page {data.page} of {data.pages} · {data.total} people</span>
          <button type="button" disabled={filter.page >= data.pages} onClick={() => setFilter({ ...filter, page: filter.page + 1 })} className="rounded border px-3 py-1 disabled:opacity-40">Next</button>
        </div>
      )}
    </div>
  )
}

// ---------- newsletters ----------

const emptyDraft = { _id: null, subject: '', body: '', image: '', buttonLabel: '', buttonLink: '' }

function CampaignsTab({ token, config, userEmail }) {
  const [items, setItems] = useState([])
  const [draft, setDraft] = useState(null)
  const [testTo, setTestTo] = useState(userEmail || '')
  const [msg, setMsg] = useState('')
  const [busy, setBusy] = useState(false)

  const load = useCallback(() => getCampaigns(token).then(setItems).catch(() => {}), [token])
  useEffect(() => {
    load()
  }, [load])
  // While one is sending, refresh the progress
  useEffect(() => {
    if (!items.some((c) => c.status === 'sending' && !c.waiting)) return
    const id = setInterval(load, 4000)
    return () => clearInterval(id)
  }, [items, load])

  const persist = async () => {
    const saved = await saveCampaign(draft._id, draft, token)
    setDraft({ ...draft, _id: saved._id })
    load()
    return saved
  }
  const act = async (fn, done) => {
    setBusy(true)
    setMsg('')
    try {
      await fn()
      if (done) setMsg(done)
    } catch (e) {
      setMsg(errorOf(e, 'Something went wrong'))
    } finally {
      setBusy(false)
    }
  }
  const pickImage = (file) =>
    act(async () => {
      const url = await uploadImage(file, token)
      setDraft((d) => ({ ...d, image: url }))
    })

  const confirmed = config?.counts?.subscribed || 0
  const usage = config?.usage

  if (draft) {
    return (
      <div className="max-w-2xl space-y-4">
        <div>
          <label htmlFor="c-subject" className="mb-1 block text-xs text-gray-500">Subject</label>
          <input id="c-subject" className={inputClass} maxLength={150} value={draft.subject} onChange={(e) => setDraft({ ...draft, subject: e.target.value })} placeholder="New arrivals this week" />
        </div>
        <div>
          <span className="mb-1 block text-xs text-gray-500">Picture (optional)</span>
          {draft.image && <img src={draft.image} alt="" className="mb-2 max-h-48 rounded-md" />}
          <div className="flex gap-2">
            <label className="cursor-pointer rounded-md border px-3 py-2 text-sm hover:bg-gray-50">
              Upload
              <input type="file" accept="image/*" className="hidden" onChange={(e) => e.target.files?.[0] && pickImage(e.target.files[0])} />
            </label>
            {draft.image && <button type="button" onClick={() => setDraft({ ...draft, image: '' })} className="text-sm text-gray-500 hover:text-red-600">Remove</button>}
          </div>
        </div>
        <div>
          <label htmlFor="c-body" className="mb-1 block text-xs text-gray-500">Message (leave a blank line between paragraphs)</label>
          <textarea id="c-body" rows={10} className={inputClass} value={draft.body} onChange={(e) => setDraft({ ...draft, body: e.target.value })} />
        </div>
        <div className="grid gap-3 sm:grid-cols-2">
          <div>
            <label htmlFor="c-blabel" className="mb-1 block text-xs text-gray-500">Button text (optional)</label>
            <input id="c-blabel" className={inputClass} maxLength={40} value={draft.buttonLabel} onChange={(e) => setDraft({ ...draft, buttonLabel: e.target.value })} placeholder="Shop now" />
          </div>
          <div>
            <label htmlFor="c-blink" className="mb-1 block text-xs text-gray-500">Button link</label>
            <input id="c-blink" className={inputClass} value={draft.buttonLink} onChange={(e) => setDraft({ ...draft, buttonLink: e.target.value })} placeholder="/shop or https://…" />
          </div>
        </div>
        <div className="flex flex-wrap items-end gap-2 rounded-lg border bg-gray-50 p-3">
          <div className="flex-1">
            <label htmlFor="c-test" className="mb-1 block text-xs text-gray-500">Send a test to</label>
            <input id="c-test" type="email" className={inputClass} value={testTo} onChange={(e) => setTestTo(e.target.value)} />
          </div>
          <button type="button" disabled={busy || !draft.subject} onClick={() => act(async () => { const s = await persist(); await testCampaign(s._id, testTo, token) }, `Test sent to ${testTo}`)} className="rounded-md border bg-white px-3 py-2 text-sm hover:bg-gray-100 disabled:opacity-50">
            Send test
          </button>
        </div>
        {msg && <p className="text-sm text-gray-700">{msg}</p>}
        <div className="flex flex-wrap gap-2">
          <button type="button" disabled={busy || !draft.subject} onClick={() => act(persist, 'Draft saved')} className="rounded-md border px-4 py-2 text-sm hover:bg-gray-50 disabled:opacity-50">Save draft</button>
          <button
            type="button"
            disabled={busy || !draft.subject || !confirmed}
            onClick={() => {
              if (!window.confirm(`Send "${draft.subject}" to ${confirmed} subscriber${confirmed === 1 ? '' : 's'}? This can't be undone.`)) return
              act(async () => {
                const s = await persist()
                await sendCampaign(s._id, token)
                setDraft(null)
                load()
              })
            }}
            className="inline-flex items-center gap-1 rounded-md bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
          >
            <PaperAirplaneIcon className="h-4 w-4" /> Send to {confirmed} subscriber{confirmed === 1 ? '' : 's'}
          </button>
          <button type="button" onClick={() => setDraft(null)} className="px-3 py-2 text-sm text-gray-500 hover:text-gray-800">Back</button>
        </div>
      </div>
    )
  }

  return (
    <div>
      <div className="mb-4 flex flex-wrap items-center gap-3">
        <button type="button" onClick={() => { setDraft(emptyDraft); setMsg('') }} className="rounded-md bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700">
          Write a newsletter
        </button>
        {usage && <span className="text-sm text-gray-500">Sent today: {usage.used} of {usage.limit}. Bigger lists carry on the next day by themselves.</span>}
      </div>
      {msg && <p className="mb-3 text-sm text-gray-700">{msg}</p>}
      <div className="space-y-2">
        {items.map((c) => (
          <div key={c._id} className="flex flex-wrap items-center gap-3 rounded-lg border bg-white p-4">
            <div className="min-w-0 flex-1">
              <p className="truncate font-medium">{c.subject}</p>
              <p className="text-sm text-gray-500">
                {c.status === 'draft' && `Draft · ${when(c.updatedAt)}`}
                {c.status === 'sending' && (c.waiting ? `Paused for today's limit: ${c.sentCount} of ${c.total} sent. Continues tomorrow.` : `Sending… ${c.sentCount} of ${c.total}`)}
                {c.status === 'sent' && `Sent ${when(c.sentAt)} to ${c.sentCount}${c.failedCount ? ` (${c.failedCount} failed)` : ''}`}
              </p>
            </div>
            {c.status === 'draft' && (
              <>
                <button type="button" onClick={() => setDraft({ ...emptyDraft, ...c })} className="rounded-md border px-3 py-1.5 text-sm hover:bg-gray-50">Edit</button>
                <button type="button" aria-label="Delete draft" onClick={() => act(async () => { await deleteCampaign(c._id, token); load() })} className="text-gray-400 hover:text-red-600"><TrashIcon className="h-4 w-4" /></button>
              </>
            )}
          </div>
        ))}
        {!items.length && <p className="text-gray-500">No newsletters yet.</p>}
      </div>
    </div>
  )
}

export default function AdminNewsletter() {
  const { user } = useAuth()
  const [tab, setTab] = useState('setup')
  const [config, setConfig] = useState(null)
  const [error, setError] = useState('')
  const load = useCallback(() => {
    getNewsletterConfig(user.token).then(setConfig).catch((e) => setError(errorOf(e, 'Could not load the newsletter')))
  }, [user.token])
  useEffect(() => {
    load()
  }, [load])

  return (
    <div>
      <div className="mb-6 flex items-center gap-3">
        <EnvelopeIcon className="h-7 w-7 text-blue-600" />
        <div>
          <h1 className="text-2xl font-bold">Newsletter</h1>
          {config && (
            <p className="text-sm text-gray-500">
              {config.counts.subscribed} subscribed · {config.counts.pending} waiting to confirm · {config.counts.unsubscribed} unsubscribed
            </p>
          )}
        </div>
      </div>
      {error && <p className="mb-4 text-red-600">{error}</p>}
      <Tabs tab={tab} setTab={setTab} items={[['setup', 'Setup'], ['subscribers', 'Subscribers'], ['campaigns', 'Newsletters']]} />
      {config && tab === 'setup' && <SetupTab config={config} onSaved={setConfig} token={user.token} />}
      {tab === 'subscribers' && <SubscribersTab token={user.token} onChange={load} />}
      {tab === 'campaigns' && <CampaignsTab token={user.token} config={config} userEmail={user.email} />}
    </div>
  )
}
