import type { ReactNode } from 'react'
import { motion } from 'framer-motion'
import { Link } from 'react-router-dom'

type Props = {
  label: string
  children: ReactNode
  to?: string
  onClick?: () => void
  className?: string
}

const base =
  'grid h-10 w-10 place-items-center rounded-full text-muted transition-colors duration-200 hover:bg-surface-2 hover:text-text'

/** Round icon button (link or button) with a little pop on hover/tap */
export default function IconButton({ label, children, to, onClick, className = '' }: Props) {
  const inner = (
    <motion.span
      className="grid place-items-center"
      whileHover={{ scale: 1.1 }}
      whileTap={{ scale: 0.9 }}
      transition={{ type: 'spring', stiffness: 400, damping: 17 }}
    >
      {children}
    </motion.span>
  )
  return to ? (
    <Link to={to} aria-label={label} title={label} className={`${base} ${className}`}>
      {inner}
    </Link>
  ) : (
    <button type="button" aria-label={label} title={label} onClick={onClick} className={`${base} ${className}`}>
      {inner}
    </button>
  )
}
