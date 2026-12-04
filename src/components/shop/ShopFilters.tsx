import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { Link } from 'react-router-dom'
import { RotateCcw, SlidersHorizontal } from 'lucide-react'
import { shopCategories } from '../../data/nav'
import { allProducts, productsIn } from '../../data/products'

/** Filters that are applied to the grid (set by "Apply filters"). */
export type AppliedFilters = {
  brand: string | null
  min: number | null
  max: number | null
  rating: number | null // minimum stars: 4, 3 or 2
}

export const noFilters = (): AppliedFilters => ({ brand: null, min: null, max: null, rating: null })

export const hasFilters = (f: AppliedFilters) => f.brand !== null || f.min !== null || f.max !== null || f.rating !== null

type Props = {
  activeSlug?: string
  brands: { name: string; count: number }[]
  totalInView: number
  applied: AppliedFilters
  onApply: (f: AppliedFilters) => void
  onReset: () => void
}

const ratingOptions = [4, 3, 2]

const inr = new Intl.NumberFormat('en-IN')
const toDisplay = (n: number | null) => (n === null ? '' : inr.format(n))
const fromInput = (s: string) => {
  const digits = s.replace(/\D/g, '')
  return digits ? Number(digits) : null
}

/**
 * Filters box on the left of the shop page:
 *   Filters (icon) ............ Reset
 *   Categories   – purple radios, each is its own page (/shop/<slug>)
 *   Brands       – purple radios
 *   Price range  – Min / Max boxes
 *   Customer ratings – 4 / 3 / 2 Stars & Above
 *   [ Apply filters ]
 * Brand, price and rating are a draft until "Apply filters" is pressed.
 */
export default function ShopFilters({ activeSlug, brands, totalInView, applied, onApply, onReset }: Props) {
  const [draft, setDraft] = useState<AppliedFilters>(applied)
  // Keep the draft in step when the applied filters change (Apply, Reset, Clear filters)
  useEffect(() => setDraft(applied), [applied])

  const set = <K extends keyof AppliedFilters>(key: K, value: AppliedFilters[K]) => setDraft((d) => ({ ...d, [key]: value }))

  const dirty =
    draft.brand !== applied.brand || draft.min !== applied.min || draft.max !== applied.max || draft.rating !== applied.rating
  const canReset = hasFilters(applied) || hasFilters(draft)

  const apply = () => {
    let { min, max } = draft
    if (min !== null && max !== null && min > max) [min, max] = [max, min]
    onApply({ ...draft, min, max })
  }

  const categories = [
    { name: 'All categories', to: '/shop', slug: undefined as string | undefined, count: allProducts.length },
    ...shopCategories.map((c) => ({ name: c.name, to: c.to, slug: c.slug as string | undefined, count: productsIn(c.slug).length })),
  ]
  const brandOptions = [
    { name: 'All brands', value: null as string | null, count: totalInView },
    ...brands.map((b) => ({ ...b, value: b.name as string | null })),
  ]

  return (
    <form
      className="rounded-lg border border-zinc-200 bg-white p-5"
      onSubmit={(e) => {
        e.preventDefault()
        apply()
      }}
    >
      {/* Header */}
      <div className="flex items-center justify-between">
        <p className="flex items-center gap-2 text-lg font-bold tracking-tight text-black">
          <SlidersHorizontal size={18} strokeWidth={2} />
          Filters
        </p>
        <button
          type="button"
          onClick={onReset}
          disabled={!canReset}
          className="group flex items-center gap-1.5 rounded-md px-2 py-1 text-sm font-semibold text-accent transition-colors hover:bg-accent/10 disabled:cursor-default disabled:opacity-40 disabled:hover:bg-transparent"
        >
          <RotateCcw size={14} strokeWidth={2.25} className="transition-transform duration-500 group-enabled:group-hover:-rotate-[200deg]" />
          Reset
        </button>
      </div>

      <div className="mt-5 space-y-6 border-t border-zinc-100 pt-5">
        {/* Categories */}
        <FilterGroup title="Categories">
          <ul className="space-y-0.5" role="radiogroup" aria-label="Category">
            {categories.map((c) => {
              const active = c.slug === activeSlug
              return (
                <li key={c.name}>
                  <Link
                    to={c.to}
                    role="radio"
                    aria-checked={active}
                    className={`flex items-center gap-3 rounded-md px-2 py-1.5 text-sm transition-colors ${
                      active ? 'font-semibold text-black' : 'text-zinc-600 hover:text-black'
                    }`}
                  >
                    <Radio checked={active} />
                    <span className="flex-1">{c.name}</span>
                    <span className="font-mono text-xs text-zinc-400">{c.count}</span>
                  </Link>
                </li>
              )
            })}
          </ul>
        </FilterGroup>

        {/* Brands */}
        <FilterGroup title="Brands">
          <ul className="space-y-0.5" role="radiogroup" aria-label="Brand">
            {brandOptions.map((b) => (
              <li key={b.name}>
                <RadioRow name="brand" checked={draft.brand === b.value} onSelect={() => set('brand', b.value)}>
                  <span className="flex-1">{b.name}</span>
                  <span className="font-mono text-xs text-zinc-400">{b.count}</span>
                </RadioRow>
              </li>
            ))}
          </ul>
        </FilterGroup>

        {/* Price range: Min / Max boxes */}
        <FilterGroup title="Price range">
          <div className="flex items-center gap-2">
            <PriceBox label="Min" value={draft.min} onChange={(v) => set('min', v)} />
            <span className="text-zinc-300">–</span>
            <PriceBox label="Max" value={draft.max} onChange={(v) => set('max', v)} />
          </div>
        </FilterGroup>

        {/* Customer ratings */}
        <FilterGroup title="Customer ratings">
          <ul className="space-y-0.5" role="radiogroup" aria-label="Customer rating">
            {ratingOptions.map((r) => (
              <li key={r}>
                <RadioRow
                  plain
                  name="rating"
                  checked={draft.rating === r}
                  // Clicking the selected rating again clears it
                  onSelect={() => set('rating', r)}
                  onClickChecked={() => set('rating', null)}
                >
                  <span>{r} Stars &amp; Above</span>
                </RadioRow>
              </li>
            ))}
          </ul>
        </FilterGroup>
      </div>

      {/* Apply */}
      <motion.button
        type="submit"
        whileTap={{ scale: 0.98 }}
        className="relative mt-6 h-11 w-full rounded-md bg-accent text-sm font-semibold text-white transition-[filter] hover:brightness-110"
      >
        Apply filters
        {dirty && (
          <motion.span
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            aria-label="(changes not applied yet)"
            className="absolute right-3 top-1/2 h-2 w-2 -translate-y-1/2 rounded-full bg-white"
          />
        )}
      </motion.button>
    </form>
  )
}

/** Label row with a hidden radio input and the purple Radio circle. */
function RadioRow({
  name,
  checked,
  onSelect,
  onClickChecked,
  plain = false,
  children,
}: {
  name: string
  checked: boolean
  onSelect: () => void
  onClickChecked?: () => void
  /** No radio circle: the selected row is shown in purple instead */
  plain?: boolean
  children: React.ReactNode
}) {
  return (
    <label
      className={`flex cursor-pointer items-center gap-3 rounded-md px-2 py-1.5 text-sm transition-colors ${
        plain
          ? checked
            ? 'bg-accent/10 font-semibold text-accent'
            : 'text-zinc-600 hover:bg-zinc-50 hover:text-black'
          : checked
            ? 'font-semibold text-black'
            : 'text-zinc-600 hover:text-black'
      }`}
      onClick={(e) => {
        if (checked && onClickChecked) {
          e.preventDefault()
          onClickChecked()
        }
      }}
    >
      <input type="radio" name={name} className="peer sr-only" checked={checked} onChange={onSelect} />
      {!plain && <Radio checked={checked} />}
      {children}
    </label>
  )
}

/** Purple radio circle; the inner dot pops in when checked. */
function Radio({ checked }: { checked: boolean }) {
  return (
    <span
      aria-hidden
      className={`grid h-[18px] w-[18px] shrink-0 place-items-center rounded-full border-[1.5px] transition-colors peer-focus-visible:ring-2 peer-focus-visible:ring-accent/40 ${
        checked ? 'border-accent' : 'border-zinc-300'
      }`}
    >
      <motion.span
        className="h-2 w-2 rounded-full bg-accent"
        initial={false}
        animate={{ scale: checked ? 1 : 0 }}
        transition={{ type: 'spring', stiffness: 500, damping: 25 }}
      />
    </span>
  )
}

/** Soft grey rounded box with "Min" / "Max" as the placeholder; ₹ appears once a value is typed. */
function PriceBox({ label, value, onChange }: { label: string; value: number | null; onChange: (v: number | null) => void }) {
  return (
    <label className="flex h-10 min-w-0 flex-1 cursor-text items-center rounded-lg border border-transparent bg-zinc-100/70 px-3 text-sm text-black transition-colors focus-within:border-accent/50 focus-within:bg-white">
      {value !== null && <span className="mr-0.5 text-zinc-500">₹</span>}
      <input
        inputMode="numeric"
        value={toDisplay(value)}
        onChange={(e) => onChange(fromInput(e.target.value))}
        placeholder={label}
        aria-label={`${label}imum price`}
        className="w-full min-w-0 bg-transparent tabular-nums outline-none placeholder:text-zinc-400"
      />
    </label>
  )
}

function FilterGroup({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section>
      <h3 className="mb-2 font-mono text-[11px] uppercase tracking-widest text-zinc-500">{title}</h3>
      {children}
    </section>
  )
}
