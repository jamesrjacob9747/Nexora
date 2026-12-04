import { heroSlides } from '../../data/hero'

type Props = {
  active: number
  turn: number // changes on every advance, so the active line restarts even when the index repeats
  duration: number // ms the active line takes to fill
  paused: boolean
  onComplete: () => void
  onSelect: (i: number) => void
}

/**
 * One line per carousel image, each its own progress bar: only the line for
 * the image in front fills (in its category colour); all others stay empty.
 * When it finishes the hero moves to the next slide, so the bar is also the
 * slideshow timer. Under each line: its number and category name.
 */
export default function HeroProgress({ active, turn, duration, paused, onComplete, onSelect }: Props) {
  return (
    <div className="flex gap-2 sm:gap-3" role="tablist" aria-label="Hero slides">
      {heroSlides.map((slide, i) => {
        const { name, color } = slide.category
        const isActive = i === active
        return (
          <button
            key={name}
            type="button"
            role="tab"
            aria-selected={isActive}
            aria-label={`Show ${name}`}
            onClick={() => onSelect(i)}
            className="group min-w-0 flex-1 pt-3 text-left"
          >
            <span className="relative block h-[3px] overflow-hidden rounded-full bg-border transition-colors group-hover:bg-muted/50">
              {isActive && (
                <span
                  key={turn}
                  className="hero-progress-fill absolute inset-0 origin-left rounded-full"
                  style={{
                    backgroundColor: color,
                    animationDuration: `${duration}ms`,
                    animationPlayState: paused ? 'paused' : 'running',
                  }}
                  onAnimationEnd={onComplete}
                />
              )}
            </span>

            {/* Number + category: white for the active line, grey otherwise */}
            <span
              className={`mt-3 block transition-colors duration-500 ${
                isActive ? 'text-text' : 'text-muted/70 group-hover:text-muted'
              }`}
            >
              <span className="block font-mono text-xs tracking-widest">{String(i + 1).padStart(2, '0')}</span>
              <span className="mt-0.5 hidden truncate text-sm font-medium sm:block">{name}</span>
            </span>
          </button>
        )
      })}
    </div>
  )
}
