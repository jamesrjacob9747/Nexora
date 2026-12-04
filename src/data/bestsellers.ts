import { shopCategories, type ShopCategory } from './nav'

/**
 * Products shown in "What people are actually buying", left to right.
 * To add images: put them in public/bestsellers/ and set `image`,
 * e.g. image: '/bestsellers/galaxy-z-fold-6.png'. Empty = placeholder.
 * `price` is in rupees; it is shown with Indian digit grouping (₹1,64,999).
 */
export type Bestseller = {
  brand: string
  name: string
  price: number
  rating: number
  reviews: number
  category: ShopCategory
  to: string
  image?: string
}

const cat = (name: string) => {
  const c = shopCategories.find((x) => x.name === name)
  if (!c) throw new Error(`Unknown shop category: ${name}`)
  return c
}

export const bestsellers: Bestseller[] = [
  { brand: 'Samsung', name: 'Galaxy Z Fold 6', price: 164999, rating: 4.7, reviews: 134, category: cat('Smartphones'), to: '/product/galaxy-z-fold-6', image: '' },
  { brand: 'Apple', name: 'iPhone 16', price: 79900, rating: 4.7, reviews: 456, category: cat('Smartphones'), to: '/product/iphone-16', image: '' },
  { brand: 'Apple', name: 'iPad Pro M4 12.9"', price: 109900, rating: 4.9, reviews: 213, category: cat('Tablets'), to: '/product/ipad-pro-m4', image: '' },
  { brand: 'Apple', name: 'Watch Series 10', price: 45000, rating: 4.8, reviews: 445, category: cat('Smartwatches'), to: '/product/apple-watch-series-10', image: '' },
]

const inr = new Intl.NumberFormat('en-IN', { maximumFractionDigits: 0 })
export const formatPrice = (n: number) => `₹${inr.format(n)}`
