import { useEffect, useRef, useState } from 'react'
import { Search, X } from 'lucide-react'
import { useNavigate } from 'react-router-dom'

type Props = { className?: string; autoFocus?: boolean; full?: boolean }

/** Search input: widens on focus, "/" focuses it, Enter goes to /search?q= */
export default function SearchBar({ className = '', autoFocus, full }: Props) {
  const [query, setQuery] = useState('')
  const inputRef = useRef<HTMLInputElement>(null)
  const navigate = useNavigate()

  useEffect(() => {
    if (full) return // only the inline desktop bar owns the shortcut
    const onKey = (e: KeyboardEvent) => {
      const el = e.target as HTMLElement
      const typing = el.isContentEditable || ['INPUT', 'TEXTAREA', 'SELECT'].includes(el.tagName)
      if (e.key === '/' && !typing && !e.metaKey && !e.ctrlKey && !e.altKey) {
        e.preventDefault()
        inputRef.current?.focus()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [full])

  const submit = (e: React.FormEvent) => {
    e.preventDefault()
    const q = query.trim()
    if (q) navigate(`/search?q=${encodeURIComponent(q)}`)
  }

  return (
    <form
      role="search"
      onSubmit={submit}
      className={`group items-center gap-2 rounded-full border border-border bg-surface/80 px-3.5 py-2 transition-all duration-300 ease-out focus-within:border-accent/60 focus-within:bg-surface-2 focus-within:shadow-[0_0_0_4px] focus-within:shadow-accent/15 hover:border-muted/40 ${
        full ? '' : 'min-w-0'
      } ${className}`}
    >
      <Search size={16} className="shrink-0 text-muted transition-colors group-focus-within:text-accent-2" />
      <input
        ref={inputRef}
        type="search"
        value={query}
        autoFocus={autoFocus}
        onChange={(e) => setQuery(e.target.value)}
        onKeyDown={(e) => e.key === 'Escape' && (setQuery(''), inputRef.current?.blur())}
        placeholder="Search devices, brands..."
        aria-label="Search products"
        className="min-w-0 flex-1 bg-transparent text-sm text-text placeholder:text-muted focus:outline-none [&::-webkit-search-cancel-button]:hidden"
      />
      {query ? (
        <button type="button" aria-label="Clear search" onClick={() => setQuery('')} className="text-muted hover:text-text">
          <X size={14} />
        </button>
      ) : (
        !full && (
          <kbd className="hidden rounded-md border border-border px-2 py-0.5 font-sans text-[10px] text-muted transition-opacity group-focus-within:opacity-0 lg:block">
            /
          </kbd>
        )
      )}
    </form>
  )
}
