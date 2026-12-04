import { useEffect, useRef, useState } from 'react'
import { motion } from 'framer-motion'
import { heroSlides } from '../../data/hero'

const ease = [0.65, 0, 0.35, 1] as const
const PANEL = 0.5 // panel width as a fraction of the stage width

/**
 * 3D cylinder carousel: the images sit around a vertical cylinder that turns
 * one step at a time. The front image is the one in focus; the others stay
 * visible behind it, smaller, darker and blurred.
 * The hero owns `turn` so the text on the left stays in step with the front image.
 */
type Props = {
  turn: number // grows without wrapping so the cylinder always spins the same way
  onSelect: (i: number) => void
  onHoverChange: (hovering: boolean) => void
}

export default function HeroCarousel3D({ turn, onSelect, onHoverChange }: Props) {
  const n = heroSlides.length
  const step = 360 / n
  const stageRef = useRef<HTMLDivElement>(null)
  const [width, setWidth] = useState(0)

  // Cylinder radius depends on the real panel width (translateZ needs px)
  useEffect(() => {
    const el = stageRef.current
    if (!el) return
    const ro = new ResizeObserver(([e]) => setWidth(e.contentRect.width))
    ro.observe(el)
    return () => ro.disconnect()
  }, [])

  const panelW = width * PANEL
  const radius = (panelW / 2 / Math.tan(Math.PI / n)) * 1.15 // a little gap between panels
  const active = ((turn % n) + n) % n

  return (
    <div
      className="relative mx-auto w-full max-w-[560px]"
      onMouseEnter={() => onHoverChange(true)}
      onMouseLeave={() => onHoverChange(false)}
    >
      {/* Glow behind the front image */}
      <div
        aria-hidden
        className="absolute inset-x-[15%] top-[10%] bottom-[20%] rounded-full opacity-30 blur-[80px] transition-colors duration-700"
        style={{ backgroundColor: heroSlides[active].category.color }}
      />

      <motion.div
        ref={stageRef}
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.9, delay: 0.3, ease: [0.22, 1, 0.36, 1] }}
        className="relative aspect-[5/4] w-full"
        style={{ perspective: width * 2.4 || 1200 }}
      >
        {width > 0 && (
          <motion.div
            className="absolute inset-0"
            style={{ transformStyle: 'preserve-3d', z: -radius }}
            animate={{ rotateY: -turn * step }}
            transition={{ duration: 1.1, ease }}
          >
            {heroSlides.map((slide, i) => {
              // 0 = front, 1/5 = either side, 2/4 = further back, 3 = directly behind
              const pos = (((i - active) % n) + n) % n
              const depth = Math.min(pos, n - pos)
              const { icon: Icon, name, color } = slide.category
              return (
                <div
                  key={name}
                  className="absolute top-1/2"
                  style={{
                    width: panelW,
                    left: `${50 - (PANEL * 100) / 2}%`,
                    transform: `translateY(-50%) rotateY(${i * step}deg) translateZ(${radius}px)`,
                  }}
                >
                  <motion.div
                    animate={{
                      opacity: depth === 0 ? 1 : depth === 1 ? 0.6 : 0.4,
                      filter: `brightness(${depth === 0 ? 1 : depth === 1 ? 0.55 : 0.35}) blur(${depth === 0 ? 0 : depth === 1 ? 1.5 : 3}px)`,
                    }}
                    transition={{ duration: 0.9, ease }}
                    onClick={() => onSelect(i)}
                    className={`aspect-[4/5] overflow-hidden rounded-3xl border bg-surface shadow-2xl shadow-black/60 ${
                      depth === 0 ? '' : 'cursor-pointer border-border'
                    }`}
                    style={depth === 0 ? { borderColor: `${color}99` } : undefined}
                  >
                    {(slide.image ?? slide.category.image) ? (
                      <img src={slide.image ?? slide.category.image} alt={name} className="h-full w-full object-cover" draggable={false} />
                    ) : (
                      <div
                        className="flex h-full w-full flex-col items-center justify-center gap-4"
                        style={{ background: `radial-gradient(circle at 50% 40%, ${color}33, var(--color-surface) 70%)` }}
                      >
                        <Icon className="h-1/4 w-1/4" style={{ color }} strokeWidth={1.25} />
                        <span className="text-sm font-medium text-muted">{name}</span>
                      </div>
                    )}
                  </motion.div>
                </div>
              )
            })}
          </motion.div>
        )}
      </motion.div>

      {/* Floor shadow */}
      <div aria-hidden className="mx-auto -mt-[4%] h-6 w-1/2 rounded-[50%] bg-black/70 blur-xl" />

    </div>
  )
}
