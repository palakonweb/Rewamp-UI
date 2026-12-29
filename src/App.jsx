import { useEffect, lazy, Suspense } from 'react'
import { Routes, Route, Navigate } from 'react-router-dom'
import { Analytics } from '@vercel/analytics/react'

import { PackageManagerProvider } from './components/ui/InstallSection'

// One bundle per route, loaded when the route is visited.
const LandingPage = lazy(() => import('./pages/LandingPage').then((m) => ({ default: m.LandingPage })))
const ComponentsPage = lazy(() => import('./pages/ComponentsPage').then((m) => ({ default: m.ComponentsPage })))

function App() {
  useEffect(() => {
    if ('scrollRestoration' in window.history) {
      window.history.scrollRestoration = 'manual'
    }
    window.scrollTo(0, 0)
  }, [])

  return (
    <PackageManagerProvider>
      <Suspense fallback={null}>
        <Routes>
          <Route path="/" element={<LandingPage />} />
          <Route path="/components" element={<ComponentsPage />} />
          <Route path="/components/:slug" element={<ComponentsPage />} />
          <Route path="/documentation" element={<Navigate to="/components/documentation" replace />} />
          {/* Any other address: the shell, with its own not-found view. */}
          <Route path="*" element={<ComponentsPage missing />} />
        </Routes>
      </Suspense>
      <Analytics />
    </PackageManagerProvider>
  )
}

export default App
