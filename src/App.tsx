import { lazy, Suspense, useEffect } from 'react'
import { BrowserRouter, Route, Routes, useLocation } from 'react-router-dom'
import { Toaster } from 'sonner'
import { Navbar } from './components/Navbar'
import { Footer } from './components/Footer'
import { HomePage } from './pages/HomePage'
import { AuthProvider } from './lib/auth'
import { track } from './lib/analytics'

// Everything but the home page loads on demand, so the first visit on a phone stays light.
const DeclarationPage = lazy(() => import('./pages/DeclarationPage'))
const ManifestoPage = lazy(() => import('./pages/ManifestoPage'))
const ElectionsPage = lazy(() => import('./pages/elections/ElectionsPage').then((m) => ({ default: m.ElectionsPage })))
const ElectionDeskPage = lazy(() => import('./pages/elections/ElectionDeskPage').then((m) => ({ default: m.ElectionDeskPage })))
const ElectionResultsPage = lazy(() => import('./pages/elections/ElectionPublicPages').then((m) => ({ default: m.ElectionResultsPage })))
const ElectionManagersPage = lazy(() => import('./pages/elections/ElectionPublicPages').then((m) => ({ default: m.ElectionManagersPage })))
const TourPage = lazy(() => import('./pages/TourPage'))
const NewsPage = lazy(() => import('./pages/NewsPage'))
const NewsDetailPage = lazy(() => import('./pages/NewsDetailPage'))
const GalleryPage = lazy(() => import('./pages/GalleryPage'))
const GetInvolvedPage = lazy(() => import('./pages/GetInvolvedPage'))
const ContactPage = lazy(() => import('./pages/ContactPage'))
const JoinPage = lazy(() => import('./pages/JoinPage'))
const LoginPage = lazy(() => import('./pages/LoginPage'))
const DashboardPage = lazy(() => import('./pages/DashboardPage'))
const VerifyPage = lazy(() => import('./pages/VerifyPage'))
const NotFoundPage = lazy(() => import('./pages/NotFoundPage'))

/** Sends a page view on every route change. */
function PageViewTracker() {
  const { pathname } = useLocation()
  useEffect(() => {
    const t = setTimeout(() => track('page_view', pathname), 50) // let the page set its title first
    return () => clearTimeout(t)
  }, [pathname])
  return null
}

function PageFallback() {
  return (
    <div className="grid min-h-[60vh] place-items-center" aria-busy="true" aria-label="Loading">
      <span className="h-10 w-10 animate-spin rounded-full border-4 border-sky border-t-blue" />
    </div>
  )
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <PageViewTracker />
        <div className="flex min-h-screen flex-col">
          <Toaster position="top-center" richColors toastOptions={{ style: { fontFamily: 'var(--font-sans)', borderRadius: 16 } }} />
          <Navbar />
          <main className="flex-1">
            <Suspense fallback={<PageFallback />}>
              <Routes>
                <Route path="/" element={<HomePage />} />
                <Route path="/declaration" element={<DeclarationPage />} />
                <Route path="/about" element={<DeclarationPage />} />
                <Route path="/manifesto" element={<ManifestoPage />} />
                <Route path="/agenda" element={<ManifestoPage />} />
                <Route path="/elections" element={<div className="elx"><ElectionsPage /></div>} />
                <Route path="/elections/results" element={<div className="elx"><ElectionResultsPage /></div>} />
                <Route path="/elections/managers" element={<div className="elx"><ElectionManagersPage /></div>} />
                <Route path="/elections/:desk" element={<div className="elx"><ElectionDeskPage /></div>} />
                <Route path="/tour" element={<TourPage />} />
                <Route path="/news" element={<NewsPage />} />
                <Route path="/news/:slug" element={<NewsDetailPage />} />
                <Route path="/gallery" element={<GalleryPage />} />
                <Route path="/get-involved" element={<GetInvolvedPage />} />
                <Route path="/notify" element={<GetInvolvedPage />} />
                <Route path="/contact" element={<ContactPage />} />
                <Route path="/join" element={<JoinPage />} />
                <Route path="/register" element={<JoinPage />} />
                <Route path="/login" element={<LoginPage />} />
                <Route path="/dashboard" element={<DashboardPage />} />
                <Route path="/verify" element={<VerifyPage />} />
                <Route path="/verify/:id" element={<VerifyPage />} />
                <Route path="*" element={<NotFoundPage />} />
              </Routes>
            </Suspense>
          </main>
          <Footer />
        </div>
      </AuthProvider>
    </BrowserRouter>
  )
}
