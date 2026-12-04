import { shopCategories, type ShopCategory } from '../nav'
import catalog from './catalog.json'

/**
 * Product catalogue: every product is in catalog.json (one array).
 * Each entry keeps the original fields:
 *   { Brand, Name, rating: "4.8 (672)", price: "₹6,990", discounted_price: "₹5,990" }
 * plus:
 *   category    – shop category slug (smartphones, laptops, headphones,
 *                 smartwatches, tablets, accessories)
 *   releaseDate – YYYY-MM-DD, used by "Newest first"
 *   image       – photo URL (empty = placeholder with the category icon)
 *   hoverImage  – a second photo, shown on the product card while hovered
 * The strings are turned into numbers here for sorting and filtering.
 */
type CatalogEntry = {
  Brand: string
  Name: string
  rating: string
  price: string
  discounted_price: string
  category: string
  releaseDate: string
  image?: string
  hoverImage?: string
}

export type Product = {
  id: string
  brand: string
  name: string // shown on the card, without the brand in front
  fullName: string // as written in catalog.json
  price: number // what you pay (the lower of the two prices)
  mrp?: number // original price, shown struck through when higher
  rating: number
  reviews: number
  releaseDate: string
  image?: string
  hoverImage?: string // second photo, shown while the card is hovered
  category: ShopCategory
}

const toNumber = (s: string) => Number(s.replace(/[^\d.]/g, '')) || 0

const slugify = (s: string) =>
  s
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')

/** "Samsung Galaxy Z Fold 6" → "Galaxy Z Fold 6" (the brand is shown above the name) */
const withoutBrand = (name: string, brand: string) => {
  if (!name.toLowerCase().startsWith(brand.toLowerCase() + ' ')) return name
  const rest = name.slice(brand.length + 1)
  // Keep the brand when the rest is only a model number ("OnePlus 13", not "13")
  return /^\d/.test(rest) ? name : rest
}

function toProduct(e: CatalogEntry): Product | null {
  const category = shopCategories.find((c) => c.slug === e.category)
  if (!category) {
    console.warn(`catalog.json: unknown category "${e.category}" for ${e.Name}`)
    return null
  }
  const [, r = '0', n = '0'] = e.rating.match(/([\d.]+)\s*\((\d+)\)/) ?? []
  // Some entries have the two prices the other way round, so take the lower
  // one as the selling price and the higher one as the original price.
  const a = toNumber(e.price)
  const b = toNumber(e.discounted_price)
  const price = Math.min(a, b)
  const mrp = Math.max(a, b)
  return {
    id: slugify(e.Name),
    brand: e.Brand,
    name: withoutBrand(e.Name, e.Brand),
    fullName: e.Name,
    price,
    mrp: mrp > price ? mrp : undefined,
    rating: Number(r),
    reviews: Number(n),
    releaseDate: e.releaseDate,
    image: e.image || undefined,
    hoverImage: e.hoverImage || undefined,
    category,
  }
}

const products = (catalog as CatalogEntry[]).map(toProduct).filter((p): p is Product => p !== null)

export const categoryBySlug = (slug: string) => shopCategories.find((c) => c.slug === slug)

/** Every product, grouped in category order (Smartphones first), JSON order within a category. */
export const allProducts: Product[] = shopCategories.flatMap((c) => products.filter((p) => p.category.slug === c.slug))

export const productsIn = (slug: string) => allProducts.filter((p) => p.category.slug === slug)

export const getProduct = (id: string) => allProducts.find((p) => p.id === id)

export const productUrl = (p: Product) => `/product/${p.id}`

const inr = new Intl.NumberFormat('en-IN', { maximumFractionDigits: 0 })
/** ₹ with Indian digit grouping: 164999 → ₹1,64,999 */
export const formatPrice = (n: number) => `₹${inr.format(n)}`
