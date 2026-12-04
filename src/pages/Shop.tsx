import { useMemo, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Link, useParams } from 'react-router-dom'
import { Search, SlidersHorizontal, X } from 'lucide-react'
import type { ShopCategory } from '../data/nav'
import { allProducts, categoryBySlug, productsIn, type Product } from '../data/products'
import ProductCard from '../components/product/ProductCard'
import SectionLabel from '../components/SectionLabel'
import ShopFilters, { noFilters, type AppliedFilters } from '../components/shop/ShopFilters'
import SortMenu, { type SortKey } from '../components/shop/SortMenu'

const ease = [0.22, 1, 0.36, 1] as const

/**
 * Shop page, one design for every category:
 *   /shop             → all devices
 *   /shop/<slug>      → one category (smartphones, laptops, ...)
 * Heading on the left, search + sort on the right; filters column on the
 * left (categories, brands, price range) and the product grid on the right.
 */
export default function Shop() {
  const { category: slug } = useParams()
  const category = slug ? categoryBySlug(slug) : undefined

  if (slug && !category) {
    return (
      <div className="min-h-screen bg-white px-4 pb-24 pt-40 text-center text-black">
        <p className="text-2xl font-bold">We don't stock that department.</p>
        <Link to="/shop" className="mt-4 inline-block text-sm text-zinc-500 underline underline-offset-4 hover:text-black">
          See all devices
        </Link>
      </div>
    )
  }
  // key: filters reset when switching category
  return <ShopView key={slug ?? 'all'} category={category} />
}

function ShopView({ category }: { category?: ShopCategory }) {
  const base = useMemo(() => (category ? productsIn(category.slug) : allProducts), [category])

  const brands = useMemo(() => {
    const counts = new Map<string, number>()
    base.forEach((p) => counts.set(p.brand, (counts.get(p.brand) ?? 0) + 1))
    return [...counts].map(([name, count]) => ({ name, count })).sort((a, b) => b.count - a.count || a.name.localeCompare(b.name))
  }, [base])

  const [query, setQuery] = useState('')
  const [sort, setSort] = useState<SortKey>('newest')
  const [filters, setFilters] = useState<AppliedFilters>(noFilters)
  const [filtersOpen, setFiltersOpen] = useState(false)

  const clearAll = () => {
    setFilters(noFilters())
    setQuery('')
  }

  const results = useMemo(() => {
    const q = query.trim().toLowerCase()
    const list = base.filter(
      (p) =>
        (!q || `${p.brand} ${p.fullName} ${p.category.name}`.toLowerCase().includes(q)) &&
        (filters.brand === null || p.brand === filters.brand) &&
        (filters.min === null || p.price >= filters.min) &&
        (filters.max === null || p.price <= filters.max) &&
        (filters.rating === null || p.rating >= filters.rating),
    )
    return sortProducts(list, sort)
  }, [base, query, filters, sort])

  return (
    // pt-16 leaves the dark strip behind the fixed navbar
    <div className="pt-16">
      <section className="min-h-screen bg-white px-4 pb-24 pt-10 text-black sm:px-6 lg:px-8">
        <div className="mx-auto max-w-7xl">
          <SectionLabel>All collections</SectionLabel>

          {/* Heading (left) + search and sort (right) */}
          <div className="mt-6 flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
            <div>
              <motion.h1
                className="text-4xl font-extrabold leading-[1.02] tracking-tight sm:text-5xl lg:text-6xl"
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, ease }}
              >
                Explore Catalogue
              </motion.h1>
              <motion.p
                className="mt-3 max-w-md text-base text-zinc-500"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.1, ease }}
              >
                {category?.description ?? 'Every device we stock, across all six departments.'}
              </motion.p>
            </div>

            <div className="flex items-center gap-3">
              <label className="relative flex h-11 flex-1 items-center lg:w-80 lg:flex-none">
                <Search size={16} className="pointer-events-none absolute left-4 text-zinc-400" />
                <input
                  type="search"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search in catalogue"
                  aria-label="Search products"
                  className="h-full w-full rounded-md border border-zinc-200 bg-white pl-10 pr-10 text-sm text-black outline-none transition-colors placeholder:text-zinc-400 focus:border-black [&::-webkit-search-cancel-button]:hidden"
                />
                {query && (
                  <button
                    type="button"
                    onClick={() => setQuery('')}
                    aria-label="Clear search"
                    className="absolute right-3 grid h-6 w-6 place-items-center rounded text-zinc-400 hover:bg-zinc-100 hover:text-black"
                  >
                    <X size={14} />
                  </button>
                )}
              </label>
              <SortMenu value={sort} onChange={setSort} />
            </div>
          </div>

          <div className="mt-10 grid gap-10 lg:grid-cols-[260px_1fr]">
            {/* Filters: toggle on small screens, always shown on large */}
            <aside>
              <button
                type="button"
                onClick={() => setFiltersOpen((o) => !o)}
                aria-expanded={filtersOpen}
                className="flex h-11 w-full items-center justify-center gap-2 rounded-md border border-zinc-200 text-sm font-medium lg:hidden"
              >
                <SlidersHorizontal size={15} />
                {filtersOpen ? 'Hide filters' : 'Show filters'}
              </button>
              <div className={`${filtersOpen ? 'mt-6 block' : 'hidden'} lg:mt-0 lg:block`}>
                <ShopFilters
                  activeSlug={category?.slug}
                  brands={brands}
                  totalInView={base.length}
                  applied={filters}
                  onApply={(f) => {
                    setFilters(f)
                    setFiltersOpen(false)
                  }}
                  onReset={() => setFilters(noFilters())}
                />
              </div>
            </aside>

            {/* Results */}
            <div>
              <p className="mb-4 text-sm text-zinc-500">
                Showing <span className="font-semibold text-black">{results.length}</span> of {base.length}{' '}
                {base.length === 1 ? 'device' : 'devices'}
              </p>

              {results.length > 0 ? (
                <motion.ul layout className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
                  <AnimatePresence mode="popLayout" initial={false}>
                    {results.map((p, i) => (
                      <motion.li
                        key={p.id}
                        layout
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0, transition: { duration: 0.5, delay: Math.min(i, 8) * 0.04, ease } }}
                        exit={{ opacity: 0, scale: 0.96, transition: { duration: 0.2 } }}
                      >
                        <ProductCard product={p} compact />
                      </motion.li>
                    ))}
                  </AnimatePresence>
                </motion.ul>
              ) : (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="rounded-2xl border border-dashed border-zinc-300 px-6 py-20 text-center"
                >
                  <p className="text-lg font-semibold">No devices match these filters.</p>
                  <p className="mt-1 text-sm text-zinc-500">Try another brand, a wider price range or a different search.</p>
                  <button
                    type="button"
                    onClick={clearAll}
                    className="mt-6 rounded-full bg-black px-5 py-2.5 text-sm font-semibold text-white transition-transform hover:scale-[1.03]"
                  >
                    Clear filters
                  </button>
                </motion.div>
              )}
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}

function sortProducts(list: Product[], sort: SortKey) {
  const out = [...list]
  switch (sort) {
    case 'price-asc':
      return out.sort((a, b) => a.price - b.price)
    case 'price-desc':
      return out.sort((a, b) => b.price - a.price)
    case 'rating':
      return out.sort((a, b) => b.rating - a.rating || b.reviews - a.reviews)
    case 'reviews':
      return out.sort((a, b) => b.reviews - a.reviews)
    case 'newest':
      return out.sort((a, b) => b.releaseDate.localeCompare(a.releaseDate) || a.name.localeCompare(b.name))
    default:
      return out // featured = order in the JSON files
  }
}
