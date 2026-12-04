import { Route, Routes, useLocation } from 'react-router-dom'
import Navbar from './components/navbar/Navbar'
import CursorRing from './components/CursorRing'
import Home from './pages/Home'

// Temporary placeholder until each page is built
function Placeholder() {
  const { pathname } = useLocation()
  return (
    <div className="mx-auto max-w-7xl px-4 pt-32 sm:px-6 lg:px-8">
      <p className="text-sm text-muted">Page</p>
      <h1 className="mt-1 text-3xl font-semibold">{pathname}</h1>
      {/* tall filler so the scroll-blur effect on the navbar can be seen */}
      <div className="mt-10 h-[150vh] rounded-2xl border border-border bg-surface" />
    </div>
  )
}

export default function App() {
  return (
    <>
      <CursorRing />
      <Navbar />
      <main>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="*" element={<Placeholder />} />
        </Routes>
      </main>
    </>
  )
}
