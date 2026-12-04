import { useRef, useState } from 'react'
import { AnimatePresence, motion, useSpring } from 'framer-motion'
import { Minus, Plus, RotateCcw } from 'lucide-react'
import type { Build } from '../../data/pcBuilder'

/**
 * 3D preview of the build, drawn with CSS 3D boxes (no images or WebGL).
 * - Drag to rotate; + / − zoom; the reset button puts the view back.
 * - "Open up" slides the glass side panel off and pulls the parts forward.
 * - Each part appears inside the case once it is chosen.
 *
 * Case frame: x = length (240), y = height (280, down is +), z = width (120).
 * The motherboard sits on the back wall (z = -60); the glass is at z = +60.
 */

const VIEW = { rx: -14, ry: -32, zoom: 0.62 }
const L = 240
const H = 280
const D = 120

export default function CasePreview({ build }: { build: Build }) {
  const rx = useSpring(VIEW.rx, { stiffness: 120, damping: 20 })
  const ry = useSpring(VIEW.ry, { stiffness: 120, damping: 20 })
  const zoom = useSpring(VIEW.zoom, { stiffness: 200, damping: 24 })
  const [open, setOpen] = useState(0)
  const drag = useRef<{ x: number; y: number; rx: number; ry: number } | null>(null)

  const onPointerDown = (e: React.PointerEvent) => {
    e.currentTarget.setPointerCapture(e.pointerId)
    drag.current = { x: e.clientX, y: e.clientY, rx: rx.get(), ry: ry.get() }
  }
  const onPointerMove = (e: React.PointerEvent) => {
    if (!drag.current) return
    const dx = e.clientX - drag.current.x
    const dy = e.clientY - drag.current.y
    ry.set(drag.current.ry + dx * 0.5)
    rx.set(Math.max(-45, Math.min(20, drag.current.rx - dy * 0.35)))
  }
  const onPointerUp = () => (drag.current = null)

  const setZoom = (d: number) => zoom.set(Math.max(0.5, Math.min(1.3, zoom.get() + d)))
  const reset = () => {
    rx.set(VIEW.rx)
    ry.set(VIEW.ry)
    zoom.set(VIEW.zoom)
    setOpen(0)
  }

  const caseColor = build.case?.color ?? '#d4d4d8'
  const caseAlpha = build.case ? 1 : 0.45
  const pull = open * 46 // how far parts come forward when opened up

  return (
    <div>
      <div
        className="relative h-[280px] cursor-grab touch-none select-none overflow-hidden rounded-xl bg-[radial-gradient(circle_at_50%_40%,#ffffff,#ececf0_75%)] active:cursor-grabbing"
        style={{ perspective: 1000 }}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
        aria-label="3D preview of your PC. Drag to rotate."
        role="img"
      >
        {/* Scene origin at the centre of the viewport */}
        <motion.div
          className="absolute left-1/2 top-1/2"
          style={{ rotateX: rx, rotateY: ry, scale: zoom, transformStyle: 'preserve-3d' }}
        >
          {/* Floor shadow */}
          <Face w={L + 120} h={D + 140} transform={`translateY(${H / 2 + 2}px) rotateX(90deg)`} bg="radial-gradient(closest-side, rgba(0,0,0,0.18), transparent)" border="none" />

          {/* Case shell (glass side is separate) */}
          <Face w={L} h={H} transform={`translateZ(${-D / 2}px)`} bg={shade(caseColor, 0.12)} alpha={caseAlpha} />
          <Face w={D} h={H} transform={`rotateY(90deg) translateZ(${L / 2}px)`} bg={mesh(caseColor)} alpha={caseAlpha} />
          <Face w={D} h={H} transform={`rotateY(-90deg) translateZ(${L / 2}px)`} bg={shade(caseColor, 0.2)} alpha={caseAlpha} />
          <Face w={L} h={D} transform={`rotateX(90deg) translateZ(${H / 2}px)`} bg={shade(caseColor, -0.06)} alpha={caseAlpha} />
          <Face w={L} h={D} transform={`rotateX(-90deg) translateZ(${H / 2}px)`} bg={shade(caseColor, 0.3)} alpha={caseAlpha} />
          {/* PSU shroud */}
          <Box x={0} y={H / 2 - 32} z={0} w={L - 2} h={2} d={D - 2} color={caseColor} alpha={caseAlpha * 0.9} />

          {/* Parts */}
          <AnimatePresence>
            {build.motherboard && (
              <Part key="mb" x={-30} y={-40} z={-D / 2 + 3 + pull * 0.2} w={150} h={170} d={4} color="#3f3f46" />
            )}
            {build.processor && <Part key="cpu" x={-15} y={-85} z={-D / 2 + 8 + pull * 0.4} w={30} h={30} d={5} color="#a1a1aa" />}
            {build.cooler?.kind === 'air' && (
              <Part key="air" x={-15} y={-85} z={-D / 2 + 32 + pull * 0.7} w={44} h={58} d={42} color="#d4d4d8" accent />
            )}
            {build.cooler?.kind === 'liquid' && (
              <Part key="pump" x={-15} y={-85} z={-D / 2 + 15 + pull * 0.7} w={32} h={32} d={10} color="#18181b" accent />
            )}
            {build.cooler?.kind === 'liquid' && (
              <Part
                key="rad"
                x={0}
                y={-H / 2 + 12}
                z={-4 + pull * 0.3}
                w={build.cooler.id.includes('360') ? 200 : 150}
                h={12}
                d={44}
                color="#27272a"
              />
            )}
            {build.memory &&
              Array.from({ length: build.memory.sticks ?? 2 }, (_, i) => (
                <Part
                  key={`ram${i}`}
                  x={30 + i * 8}
                  y={-80}
                  z={-D / 2 + 13 + pull * 0.5}
                  w={4}
                  h={64}
                  d={18}
                  color={build.memory!.specs.includes('RGB') ? '#8b5cf6' : '#27272a'}
                  delay={i * 0.05}
                />
              ))}
            {build.storage?.kind === 'nvme' && (
              <Part key="nvme" x={-40} y={-5} z={-D / 2 + 7 + pull * 0.3} w={44} h={10} d={3} color="#52525b" />
            )}
            {build.gpu && (
              <Part
                key="gpu"
                x={build.gpu.size === 'short' ? -45 : -25}
                y={25}
                z={-D / 2 + 34 + pull}
                w={build.gpu.size === 'short' ? 120 : 175}
                h={20}
                d={56}
                color="#18181b"
                accent
              />
            )}
            {build.psu && <Part key="psu" x={-62} y={H / 2 - 17} z={pull * 0.6} w={100} h={28} d={90} color="#27272a" />}
            {build.storage?.kind === 'hdd' && (
              <Part key="hdd" x={72} y={H / 2 - 17} z={pull * 0.6} w={60} h={24} d={80} color="#71717a" />
            )}
          </AnimatePresence>

          {/* Glass side panel: slides out and fades as you open up */}
          <Face
            w={L}
            h={H}
            transform={`translateZ(${D / 2 + open * 120}px) translateX(${open * 40}px)`}
            bg="linear-gradient(135deg, rgba(255,255,255,0.55), rgba(255,255,255,0.08) 45%, rgba(255,255,255,0.3))"
            border="1px solid rgba(255,255,255,0.8)"
            alpha={0.55 * (1 - open * 0.75)}
          />
        </motion.div>

        {/* Zoom / reset */}
        <div className="absolute right-3 top-3 flex flex-col gap-2" onPointerDown={(e) => e.stopPropagation()}>
          <ViewButton label="Zoom in" onClick={() => setZoom(0.12)}>
            <Plus size={14} />
          </ViewButton>
          <ViewButton label="Zoom out" onClick={() => setZoom(-0.12)}>
            <Minus size={14} />
          </ViewButton>
          <ViewButton label="Reset view" onClick={reset}>
            <RotateCcw size={13} />
          </ViewButton>
        </div>
        <p className="pointer-events-none absolute bottom-3 left-3 text-[10px] text-zinc-400">Drag to rotate</p>
      </div>

      {/* Open up */}
      <label className="mt-4 flex items-center gap-3 px-1">
        <span className="shrink-0 text-xs font-medium text-zinc-600">Open up</span>
        <input
          type="range"
          min={0}
          max={1}
          step={0.01}
          value={open}
          onChange={(e) => setOpen(Number(e.target.value))}
          className="h-1 w-full cursor-pointer accent-[#7c5cff]"
        />
      </label>
    </div>
  )
}

function ViewButton({ label, onClick, children }: { label: string; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      onClick={onClick}
      className="grid h-7 w-7 place-items-center rounded-full border border-zinc-200 bg-white text-zinc-600 shadow-sm transition-colors hover:text-black"
    >
      {children}
    </button>
  )
}

/** Darken (s > 0) or lighten (s < 0) a colour with an overlay. */
function shade(color: string, s: number) {
  const overlay = s >= 0 ? `rgba(0,0,0,${s})` : `rgba(255,255,255,${-s})`
  return `linear-gradient(${overlay}, ${overlay}), ${color}`
}

/** Front panel with a dotted mesh. */
function mesh(color: string) {
  return `radial-gradient(rgba(0,0,0,0.25) 1px, transparent 1.5px) 0 0 / 6px 6px, ${shade(color, 0.05)}`
}

function Face({
  w,
  h,
  transform,
  bg,
  alpha = 1,
  border = '1px solid rgba(0,0,0,0.08)',
}: {
  w: number
  h: number
  transform: string
  bg: string
  alpha?: number
  border?: string
}) {
  return (
    <div
      className="absolute transition-[opacity,background] duration-500"
      style={{ width: w, height: h, left: -w / 2, top: -h / 2, transform, background: bg, opacity: alpha, border }}
    />
  )
}

type BoxProps = { x: number; y: number; z: number; w: number; h: number; d: number; color: string; alpha?: number; accent?: boolean }

/** A solid box made of six faces, centred on (x, y, z). */
function Box({ x, y, z, w, h, d, color, alpha = 1, accent }: BoxProps) {
  return (
    <div className="absolute left-0 top-0" style={{ transformStyle: 'preserve-3d', transform: `translate3d(${x}px,${y}px,${z}px)` }}>
      <BoxFaces w={w} h={h} d={d} color={color} alpha={alpha} accent={accent} />
    </div>
  )
}

function BoxFaces({ w, h, d, color, alpha = 1, accent }: Omit<BoxProps, 'x' | 'y' | 'z'>) {
  // Purple light strip on the front face of "accent" parts (GPU, coolers)
  const front = accent ? `linear-gradient(to bottom, transparent 78%, #7c5cff 78%, #7c5cff 88%, transparent 88%), ${color}` : color
  return (
    <>
      <Face w={w} h={h} transform={`translateZ(${d / 2}px)`} bg={front} alpha={alpha} />
      <Face w={w} h={h} transform={`rotateY(180deg) translateZ(${d / 2}px)`} bg={shade(color, 0.25)} alpha={alpha} />
      <Face w={d} h={h} transform={`rotateY(90deg) translateZ(${w / 2}px)`} bg={shade(color, 0.15)} alpha={alpha} />
      <Face w={d} h={h} transform={`rotateY(-90deg) translateZ(${w / 2}px)`} bg={shade(color, 0.15)} alpha={alpha} />
      <Face w={w} h={d} transform={`rotateX(90deg) translateZ(${h / 2}px)`} bg={shade(color, -0.12)} alpha={alpha} />
      <Face w={w} h={d} transform={`rotateX(-90deg) translateZ(${h / 2}px)`} bg={shade(color, 0.3)} alpha={alpha} />
    </>
  )
}

/** A box that pops in when its part is chosen and moves smoothly when opened up. */
function Part({ x, y, z, delay = 0, ...box }: BoxProps & { delay?: number }) {
  return (
    <motion.div
      className="absolute left-0 top-0"
      style={{ transformStyle: 'preserve-3d' }}
      initial={{ x, y: y - 40, z: z + 60, opacity: 0 }}
      animate={{ x, y, z, opacity: 1, transition: { type: 'spring', stiffness: 260, damping: 24, delay } }}
      exit={{ opacity: 0, z: z + 60, transition: { duration: 0.2 } }}
    >
      <BoxFaces {...box} />
    </motion.div>
  )
}
