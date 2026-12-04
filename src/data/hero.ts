import { shopCategories, type ShopCategory } from './nav'

/**
 * Hero slides: one per shop category, in the same order as the Shop menu.
 * Each headline is split into parts so some words are bold and some italic.
 * To use real carousel images: put them in public/hero/ and set `image`,
 * e.g. image: '/hero/smartphones.png'. Empty = placeholder tile with the icon.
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
  { category: cat('Smartphones'), headline: [b('Pocket-sized'), i('flagships')], image: '' },
  { category: cat('Laptops'), headline: [b('Silicon that'), i('thinks'), b('faster')], image: '' },
  { category: cat('Headphones'), headline: [b('Silence'), i('engineered')], image: '' },
  { category: cat('Smartwatches'), headline: [b('Time'), i('re-imagined')], image: '' },
  { category: cat('Tablets'), headline: [b('Canvas meets'), i('compute')], image: '' },
  { category: cat('Accessories'), headline: [b('The'), i('details'), b('that matter')], image: '' },
]
