import { shopCategories, type ShopCategory } from './nav'

/**
 * Hero slides: one per shop category, in the same order as the Shop menu.
 * Each headline is split into parts so some words are bold and some italic.
 * Each slide shows its category photo (see nav.ts); set `image` here to use
 * a different picture for the carousel.
 */
export type HeadlinePart = { text: string; style: 'bold' | 'italic' }
export type HeroSlide = { category: ShopCategory; headline: HeadlinePart[]; image?: string }

const b = (text: string): HeadlinePart => ({ text, style: 'bold' })
const i = (text: string): HeadlinePart => ({ text, style: 'italic' })
const cat = (name: string) => {
  const c = shopCategories.find((x) => x.name === name)
  if (!c) throw new Error(`Unknown shop category: ${name}`)
  return c
}

export const heroSlides: HeroSlide[] = [
  { category: cat('Smartphones'), headline: [b('Pocket-sized'), i('flagships')] },
  { category: cat('Laptops'), headline: [b('Silicon that'), i('thinks'), b('faster')] },
  { category: cat('Headphones'), headline: [b('Silence'), i('engineered')] },
  { category: cat('Smartwatches'), headline: [b('Time'), i('re-imagined')] },
  { category: cat('Tablets'), headline: [b('Canvas meets'), i('compute')] },
  { category: cat('Accessories'), headline: [b('The'), i('details'), b('that matter')] },
]
