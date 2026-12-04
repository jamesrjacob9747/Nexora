import { getProduct, type Product } from './products'

/**
 * Products shown in "What people are actually buying", left to right.
 * These are product ids (the Name in src/data/products/catalog.json, slugified).
 */
const ids = ['samsung-galaxy-z-fold-6', 'apple-iphone-16', 'ipad-pro-m4-12-9', 'apple-watch-series-10']

export const bestsellers: Product[] = ids.map((id) => {
  const p = getProduct(id)
  if (!p) throw new Error(`Unknown product id: ${id}`)
  return p
})
