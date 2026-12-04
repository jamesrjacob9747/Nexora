import slotsData from './pc-parts.json'

/**
 * PC Builder parts. All parts live in pc-parts.json, grouped by slot
 * (processor, motherboard, memory, gpu, cooler, psu, case, storage).
 * Optional fields used by the builder:
 *   socket   – processor / motherboard must match (V7 or C17)
 *   capacity – power supply rating in watts
 *   sticks   – number of memory sticks (drawn in the 3D preview)
 *   kind     – cooler: air | liquid; storage: nvme | hdd
 *   size     – graphics card: short | long
 *   color    – case colour in the 3D preview
 */
export type PcPart = {
  id: string
  brand: string
  name: string
  specs: string[]
  price: number
  stock: number
  watts: number
  socket?: string
  capacity?: number
  sticks?: number
  kind?: string
  size?: string
  color?: string
}

export type SlotId = 'processor' | 'motherboard' | 'memory' | 'gpu' | 'cooler' | 'psu' | 'case' | 'storage'

export type PcSlot = { id: SlotId; label: string; parts: PcPart[] }

export const pcSlots = slotsData as PcSlot[]

export type Build = Partial<Record<SlotId, PcPart>>

/** Why a part can't go in the current build (or null if it fits). */
export function incompatibility(slot: SlotId, part: PcPart, build: Build): string | null {
  if (slot === 'motherboard' && build.processor?.socket && part.socket !== build.processor.socket)
    return `Needs Socket ${build.processor.socket}`
  if (slot === 'processor' && build.motherboard?.socket && part.socket !== build.motherboard.socket)
    return `Board is Socket ${build.motherboard.socket}`
  return null
}

export const powerUse = (build: Build) => Object.values(build).reduce((sum, p) => sum + (p?.watts ?? 0), 0)

export const partsTotal = (build: Build) => Object.values(build).reduce((sum, p) => sum + (p?.price ?? 0), 0)
