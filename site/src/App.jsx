import { lazy, Suspense, useEffect, useRef } from 'react'
import PortalLayout from './components/PortalLayout.jsx'
import HomePage from './pages/home/HomePage.jsx'
import { routeHref } from './routes.js'
import { useHashRoute } from './useHashRoute.js'

const loadCore = () => import('./pages/core/index.jsx')
const CatalogPage = lazy(() => loadCore().then(module => ({ default: module.CatalogPage })))
const MetadataPage = lazy(() => loadCore().then(module => ({ default: module.MetadataPage })))
const ReaderPage = lazy(() => loadCore().then(module => ({ default: module.ReaderPage })))
const ContentPage = lazy(() => import('./pages/content/index.jsx').then(module => ({ default: module.ContentPage })))
const DataPage = lazy(() => import('./pages/data/index.jsx').then(module => ({ default: module.DataPage })))
const RelevancePage = lazy(() => import('./pages/relevance/index.jsx').then(module => ({ default: module.RelevancePage })))
const StudioPage = lazy(() => import('./pages/studio/index.jsx').then(module => ({ default: module.StudioPage })))

const titles = {
  peraturan: 'Peraturan', kuhp: 'KUHP', kuhap: 'KUHAP', baca: 'Baca peraturan',
  tematik: 'UU Tematik', artikel: 'Artikel', laporan: 'Laporan', panduan: 'Panduan Demo',
  jadwal: 'Jadwal & Uji', tentang: 'Tentang', aksesibilitas: 'Pernyataan aksesibilitas',
  'peta-relevansi': 'Peta Hukum', data: 'Data Pidana', cms: 'Studio Editorial · Demo',
}

function NotFound() {
  return (
    <div className="mx-auto w-full max-w-6xl space-y-4 px-5 py-16 sm:px-8">
      <h1 className="text-4xl tracking-tight">Tautan ini belum tersedia</h1>
      <p className="text-muted">Periksa alamat atau buka katalog untuk melanjutkan penelusuran.</p>
      <a className="inline-flex min-h-11 items-center text-primary underline underline-offset-4" href={routeHref(['peraturan'])}>Buka katalog Peraturan</a>
    </div>
  )
}

export default function App() {
  const route = useHashRoute()
  const [section, id] = route.path
  const pagePath = route.path.join('/')
  const hasSectionLink = route.query.has('bagian')
  const previousPage = useRef(pagePath)

  useEffect(() => {
    if (previousPage.current === pagePath) return
    previousPage.current = pagePath
    if (hasSectionLink) return

    document.getElementById('main-content')?.focus({ preventScroll: true })
    window.scrollTo({ top: 0, behavior: 'instant' })
  }, [hasSectionLink, pagePath])

  let Page = section ? NotFound : HomePage
  if (section === 'peraturan') Page = id ? MetadataPage : CatalogPage
  else if (section === 'kuhp' || section === 'kuhap' || section === 'baca') Page = ReaderPage
  else if (section === 'data') Page = DataPage
  else if (section === 'cms') Page = StudioPage
  else if (section === 'peta-relevansi') Page = RelevancePage
  else if (section && Object.hasOwn(titles, section)) Page = ContentPage

  return (
    <PortalLayout current={section} title={section ? (Object.hasOwn(titles, section) ? titles[section] : 'Halaman tidak ditemukan') : 'Beranda'}>
      <Suspense fallback={<p role="status" className="mx-auto w-full max-w-6xl px-5 py-9 text-muted sm:px-8">Memuat halaman…</p>}>
        <Page key={pagePath} route={route} />
      </Suspense>
    </PortalLayout>
  )
}
