import { shopCategories, type ShopCategory } from './nav'
import { productsIn } from './products'

/**
 * Images for the Departments grid, in grid order:
 * Smartphones (big, top left), Laptops and Headphones (stacked on the right),
 * then Smartwatches, Tablets, Accessories along the bottom.
 * To add the images: put them in public/departments/ and set `image`,
 * e.g. image: '/departments/smartphones.jpg'. Empty = placeholder tile.
 * `devices` is the count shown on the tile ("6 devices"); it is the number
 * of products in that category's JSON file (src/data/products/).
 */
export type DepartmentTile = { category: ShopCategory; devices: number; image?: string }

const cat = (name: string) => {
  const c = shopCategories.find((x) => x.name === name)
  if (!c) throw new Error(`Unknown shop category: ${name}`)
  return c
}

const tile = (name: string, image = ''): DepartmentTile => {
  const category = cat(name)
  return { category, devices: productsIn(category.slug).length, image }
}

export const departmentTiles: DepartmentTile[] = [
  tile('Smartphones'),
  tile('Laptops'),
  tile('Headphones'),
  tile('Smartwatches'),
  tile('Tablets'),
  tile('Accessories'),
]
