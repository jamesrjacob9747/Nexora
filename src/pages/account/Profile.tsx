import { useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Check, KeyRound, MapPin, Plus, Trash2, UserRound } from 'lucide-react'
import AccountLayout from '../../components/account/AccountLayout'
import { useAccount, type Address } from '../../store/account'

const ease = [0.22, 1, 0.36, 1] as const

const sections = [
  { id: 'personal', label: 'Personal info', icon: UserRound },
  { id: 'addresses', label: 'Saved addresses', icon: MapPin },
  { id: 'security', label: 'Security & password', icon: KeyRound },
] as const
type SectionId = (typeof sections)[number]['id']

/**
 * Profile → "Account settings": a menu on the left (Personal info, Saved
 * addresses, Security & password; the open one is purple with white text)
 * and the matching card on the right.
 */
export default function Profile() {
  const [section, setSection] = useState<SectionId>('personal')

  return (
    <AccountLayout title="Account settings">
      <div className="grid gap-6 lg:grid-cols-[260px_1fr] lg:items-start">
        <nav aria-label="Account settings" className="rounded-2xl border border-zinc-200 bg-white p-2">
          <ul className="space-y-1">
            {sections.map(({ id, label, icon: Icon }) => {
              const active = section === id
              return (
                <li key={id}>
                  <button
                    type="button"
                    onClick={() => setSection(id)}
                    aria-current={active ? 'page' : undefined}
                    className={`relative flex w-full items-center gap-3 rounded-lg px-3.5 py-2.5 text-left text-sm font-medium transition-colors ${
                      active ? 'text-white' : 'text-zinc-600 hover:bg-zinc-100 hover:text-black'
                    }`}
                  >
                    {active && (
                      <motion.span
                        layoutId="settings-active"
                        className="absolute inset-0 rounded-lg bg-accent"
                        transition={{ duration: 0.3, ease }}
                      />
                    )}
                    <Icon size={16} className="relative" />
                    <span className="relative">{label}</span>
                  </button>
                </li>
              )
            })}
          </ul>
        </nav>

        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={section}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.25, ease }}
          >
            {section === 'personal' && <PersonalInfo />}
            {section === 'addresses' && <SavedAddresses />}
            {section === 'security' && <Security />}
          </motion.div>
        </AnimatePresence>
      </div>
    </AccountLayout>
  )
}

/* ------------------------------------------------------------------ */

function PersonalInfo() {
  const { user, updateUser } = useAccount()
  const [name, setName] = useState(user?.name ?? '')
  const [email, setEmail] = useState(user?.email ?? '')
  const [phone, setPhone] = useState(user?.phone ?? '')
  const [error, setError] = useState<string | null>(null)
  const [saved, flashSaved] = useFlash()

  const save = (e: React.FormEvent) => {
    e.preventDefault()
    if (!name.trim()) return setError('Full name can’t be empty.')
    if (!/^\S+@\S+\.\S+$/.test(email.trim())) return setError('Enter a valid email address.')
    if (phone.trim() && !/^\+?[\d\s-]{10,15}$/.test(phone.trim())) return setError('Enter a valid phone number.')
    updateUser({ name: name.trim(), email: email.trim().toLowerCase(), phone: phone.trim() })
    setError(null)
    flashSaved()
  }

  return (
    <Card title="Personal information" subtitle="Update your name and how we reach you.">
      <form onSubmit={save} noValidate>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Full name" className="sm:col-span-2">
            <input value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" className={input} />
          </Field>
          <Field label="Email">
            <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" className={input} />
          </Field>
          <Field label="Phone number">
            <input
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="+91 98765 43210"
              autoComplete="tel"
              className={input}
            />
          </Field>
        </div>
        <Footer error={error} saved={saved} label="Save changes" />
      </form>
    </Card>
  )
}

function SavedAddresses() {
  const { user, updateUser } = useAccount()
  const addresses = user?.addresses ?? []
  const [adding, setAdding] = useState(addresses.length === 0)
  const [draft, setDraft] = useState({ label: 'Home', line: '', city: '', pin: '' })
  const [error, setError] = useState<string | null>(null)
  const [saved, flashSaved] = useFlash()

  const add = (e: React.FormEvent) => {
    e.preventDefault()
    if (!draft.line.trim() || !draft.city.trim()) return setError('Enter the address and city.')
    if (!/^\d{6}$/.test(draft.pin.trim())) return setError('PIN code must be 6 digits.')
    const next: Address = { id: Date.now().toString(36), ...draft, pin: draft.pin.trim() }
    updateUser({ addresses: [...addresses, next] })
    setDraft({ label: 'Home', line: '', city: '', pin: '' })
    setError(null)
    setAdding(false)
    flashSaved()
  }
  const remove = (id: string) => updateUser({ addresses: addresses.filter((a) => a.id !== id) })

  return (
    <Card title="Saved addresses" subtitle="Where we deliver your orders.">
      {addresses.length > 0 && (
        <ul className="grid gap-3 sm:grid-cols-2">
          <AnimatePresence initial={false}>
            {addresses.map((a) => (
              <motion.li
                key={a.id}
                layout
                initial={{ opacity: 0, scale: 0.96 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.96 }}
                className="flex items-start gap-3 rounded-xl border border-zinc-200 p-4"
              >
                <MapPin size={16} className="mt-0.5 shrink-0 text-accent" />
                <div className="min-w-0 flex-1 text-sm">
                  <p className="font-semibold">{a.label}</p>
                  <p className="text-zinc-600">{a.line}</p>
                  <p className="text-zinc-600">
                    {a.city} {a.pin}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => remove(a.id)}
                  aria-label={`Remove ${a.label} address`}
                  className="rounded-md p-1.5 text-zinc-400 transition-colors hover:bg-red-50 hover:text-red-600"
                >
                  <Trash2 size={15} />
                </button>
              </motion.li>
            ))}
          </AnimatePresence>
        </ul>
      )}

      {adding ? (
        <form onSubmit={add} noValidate className={addresses.length ? 'mt-6 border-t border-zinc-100 pt-6' : ''}>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Label">
              <input value={draft.label} onChange={(e) => setDraft({ ...draft, label: e.target.value })} className={input} />
            </Field>
            <Field label="PIN code">
              <input
                inputMode="numeric"
                maxLength={6}
                value={draft.pin}
                onChange={(e) => setDraft({ ...draft, pin: e.target.value.replace(/\D/g, '') })}
                className={input}
              />
            </Field>
            <Field label="Address" className="sm:col-span-2">
              <input value={draft.line} onChange={(e) => setDraft({ ...draft, line: e.target.value })} autoComplete="street-address" className={input} />
            </Field>
            <Field label="City">
              <input value={draft.city} onChange={(e) => setDraft({ ...draft, city: e.target.value })} autoComplete="address-level2" className={input} />
            </Field>
          </div>
          <Footer error={error} saved={false} label="Save address" />
        </form>
      ) : (
        <div className="mt-6 flex items-center gap-3">
          <button
            type="button"
            onClick={() => setAdding(true)}
            className="inline-flex h-10 items-center gap-2 rounded-full border border-zinc-300 px-4 text-sm font-medium transition-colors hover:border-accent hover:text-accent"
          >
            <Plus size={15} /> Add new address
          </button>
          <SavedNote show={saved} />
        </div>
      )}
    </Card>
  )
}

/** Mock only: nothing is stored, the fields are just checked. */
function Security() {
  const [current, setCurrent] = useState('')
  const [next, setNext] = useState('')
  const [confirm, setConfirm] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [saved, flashSaved] = useFlash()

  const save = (e: React.FormEvent) => {
    e.preventDefault()
    if (!current) return setError('Enter your current password.')
    if (next.length < 6) return setError('New password needs at least 6 characters.')
    if (next !== confirm) return setError('New passwords don’t match.')
    setCurrent('')
    setNext('')
    setConfirm('')
    setError(null)
    flashSaved()
  }

  return (
    <Card title="Security & password" subtitle="Change the password you use to sign in.">
      <form onSubmit={save} noValidate>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Current password" className="sm:col-span-2">
            <input type="password" value={current} onChange={(e) => setCurrent(e.target.value)} autoComplete="current-password" className={input} />
          </Field>
          <Field label="New password">
            <input type="password" value={next} onChange={(e) => setNext(e.target.value)} autoComplete="new-password" className={input} />
          </Field>
          <Field label="Confirm new password">
            <input type="password" value={confirm} onChange={(e) => setConfirm(e.target.value)} autoComplete="new-password" className={input} />
          </Field>
        </div>
        <Footer error={error} saved={saved} label="Update password" />
      </form>
    </Card>
  )
}

/* ------------------------------------------------------------------ */

const input =
  'h-11 w-full rounded-lg border border-zinc-200 bg-white px-3.5 text-sm text-black outline-none transition-colors placeholder:text-zinc-400 focus:border-accent'

function Card({ title, subtitle, children }: { title: string; subtitle: string; children: React.ReactNode }) {
  return (
    <section className="rounded-2xl border border-zinc-200 bg-white p-6 sm:p-8">
      <h2 className="text-xl font-semibold tracking-tight">{title}</h2>
      <p className="mt-1 text-sm text-zinc-500">{subtitle}</p>
      <div className="mt-6">{children}</div>
    </section>
  )
}

function Field({ label, className = '', children }: { label: string; className?: string; children: React.ReactNode }) {
  return (
    <label className={`block ${className}`}>
      <span className="mb-1.5 block text-xs font-medium text-zinc-600">{label}</span>
      {children}
    </label>
  )
}

/** Black button that turns purple on hover, plus the error / saved message. */
function Footer({ error, saved, label }: { error: string | null; saved: boolean; label: string }) {
  return (
    <>
      {error && (
        <p className="mt-4 text-xs text-red-500" role="alert">
          {error}
        </p>
      )}
      <div className="mt-6 flex items-center gap-3">
        <motion.button
          type="submit"
          whileTap={{ scale: 0.97 }}
          className="h-11 rounded-full bg-black px-6 text-sm font-semibold text-white transition-colors duration-200 hover:bg-accent"
        >
          {label}
        </motion.button>
        <SavedNote show={saved} />
      </div>
    </>
  )
}

function SavedNote({ show }: { show: boolean }) {
  return (
    <AnimatePresence>
      {show && (
        <motion.span
          initial={{ opacity: 0, x: -6 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0 }}
          className="flex items-center gap-1 text-sm font-medium text-emerald-600"
          role="status"
        >
          <Check size={15} /> Saved
        </motion.span>
      )}
    </AnimatePresence>
  )
}

function useFlash(): [boolean, () => void] {
  const [on, setOn] = useState(false)
  return [
    on,
    () => {
      setOn(true)
      window.setTimeout(() => setOn(false), 1600)
    },
  ]
}
