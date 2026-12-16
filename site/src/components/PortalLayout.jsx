import { useEffect } from 'react'
import { ChevronDown, Menu } from 'lucide-react'
import { routeHref } from '../routes.js'
import AccessibilityPanel from './AccessibilityPanel.jsx'
import PortalFooter from './PortalFooter.jsx'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from './ui/dropdown-menu.jsx'
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetTitle,
  SheetTrigger,
} from './ui/sheet.jsx'

const primary = [['peraturan', 'Peraturan'], ['tematik', 'UU Tematik'], ['data', 'Data Pidana'], ['artikel', 'Artikel'], ['peta-relevansi', 'Peta Hukum']]
const secondary = [['laporan', 'Laporan'], ['panduan', 'Panduan Demo'], ['jadwal', 'Jadwal & Uji'], ['tentang', 'Tentang'], ['cms', 'Studio Editorial · Demo']]

function PageLink({ item: [path, label], current, ...props }) {
  return <a {...props} href={routeHref([path])} aria-current={current === path ? 'page' : undefined}>{label}</a>
}

function Navigation({ current }) {
  return (
    <>
      <nav aria-label="Navigasi utama" className="hidden items-center gap-x-5 xl:flex">
        {primary.map(item => <PageLink key={item[0]} item={item} current={current} className="inline-flex min-h-11 items-center hover:underline aria-[current=page]:underline" />)}
        <DropdownMenu>
          <DropdownMenuTrigger className="inline-flex min-h-11 cursor-pointer items-center gap-1 hover:underline">
            Lainnya <ChevronDown className="size-4" aria-hidden="true" />
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="min-w-48">
            {secondary.map(item => (
              <DropdownMenuItem key={item[0]} asChild className="min-h-10 cursor-pointer">
                <PageLink item={item} current={current} />
              </DropdownMenuItem>
            ))}
          </DropdownMenuContent>
        </DropdownMenu>
      </nav>
      <div className="xl:hidden">
        <Sheet>
          <SheetTrigger className="inline-flex min-h-11 cursor-pointer items-center gap-2">Menu <Menu className="size-5" aria-hidden="true" /></SheetTrigger>
          <SheetContent className="w-full max-w-sm overflow-y-auto p-6" showCloseButton={false}>
            <div className="flex items-center justify-between gap-4">
              <SheetTitle className="text-lg">Navigasi</SheetTitle>
              <SheetClose className="min-h-11 cursor-pointer underline">Tutup</SheetClose>
            </div>
            <SheetDescription className="sr-only">Tujuan utama dan informasi pendukung demo.</SheetDescription>
            <nav aria-label="Navigasi utama">
              <ul>{primary.map(item => (
                <li key={item[0]}><SheetClose asChild><PageLink item={item} current={current} className="flex min-h-11 items-center aria-[current=page]:underline" /></SheetClose></li>
              ))}</ul>
              <h2 className="mt-5 border-t pt-4 text-sm text-muted">Lainnya</h2>
              <ul>{secondary.map(item => (
                <li key={item[0]}><SheetClose asChild><PageLink item={item} current={current} className="flex min-h-11 items-center aria-[current=page]:underline" /></SheetClose></li>
              ))}</ul>
            </nav>
          </SheetContent>
        </Sheet>
      </div>
    </>
  )
}

export default function PortalLayout({ children, current, title }) {
  useEffect(() => {
    document.title = `${title} | Pusat Informasi Pidana`
  }, [title])

  return (
    <div className="flex min-h-dvh flex-col">
      <a href="#main-content" className="sr-only focus:not-sr-only focus:fixed focus:start-4 focus:top-4 focus:z-50 focus:rounded-control focus:bg-surface focus:p-3" onClick={event => {
        event.preventDefault()
        const main = document.getElementById('main-content')
        main?.focus()
        main?.scrollIntoView()
      }}>Lewati ke konten utama</a>
      <header className="border-b">
        <div className="mx-auto flex w-full max-w-7xl items-center justify-between gap-4 px-5 py-3 sm:px-8">
          <a href={routeHref()} className="inline-flex min-h-11 items-center text-base sm:text-lg">Pusat Informasi Pidana</a>
          <div className="flex items-center gap-2"><Navigation current={current} /><AccessibilityPanel /></div>
        </div>
      </header>
      <main id="main-content" data-portal-content tabIndex={-1} className="grow">{children}</main>
      <PortalFooter className="mt-auto" />
    </div>
  )
}
