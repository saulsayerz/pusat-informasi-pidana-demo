import { useEffect, useState } from 'react'
import { Accessibility } from 'lucide-react'
import { Sheet, SheetTrigger, SheetContent, SheetTitle, SheetDescription, SheetClose } from './ui/sheet.jsx'
import Button from './Button.jsx'
import { routeHref } from '../routes.js'

const storageKey = 'pip-accessibility'
function readPreferences() {
  try {
    const value = JSON.parse(localStorage.getItem(storageKey))
    return { large: value?.large === true, contrast: value?.contrast === true }
  } catch { return { large: false, contrast: false } }
}
export default function AccessibilityPanel() {
  const [preferences, setPreferences] = useState(readPreferences)
  const [notice, setNotice] = useState('')
  useEffect(() => {
    document.documentElement.toggleAttribute('data-large-text', preferences.large)
    document.documentElement.toggleAttribute('data-high-contrast', preferences.contrast)
    try { localStorage.setItem(storageKey, JSON.stringify(preferences)) }
    catch { setNotice('Pengaturan berlaku untuk sesi ini; penyimpanan browser tidak tersedia.') }
  }, [preferences])
  return <Sheet>
    <SheetTrigger className="inline-flex min-h-11 shrink-0 items-center gap-2 rounded-control px-2 text-sm hover:underline"><Accessibility aria-hidden="true" className="size-5" /><span className="hidden sm:inline">Aksesibilitas</span><span className="sr-only sm:hidden">Aksesibilitas</span></SheetTrigger>
    <SheetContent className="w-full max-w-sm overflow-y-auto p-6" showCloseButton={false}>
      <div className="flex items-center justify-between gap-3"><SheetTitle>Pengaturan aksesibilitas</SheetTitle><SheetClose className="min-h-11 px-2 underline">Tutup</SheetClose></div>
      <SheetDescription>Sesuaikan tampilan seluruh halaman. Pilihan disimpan pada browser ini.</SheetDescription>
      <fieldset className="space-y-2"><legend className="mb-2">Ukuran teks</legend>{[[false, 'Normal'], [true, 'Besar (125%)']].map(([value, label]) => <label key={label} className="flex min-h-11 cursor-pointer items-center gap-3 rounded-control border p-3"><input type="radio" name="text-size" checked={preferences.large === value} onChange={() => setPreferences(p => ({ ...p, large: value }))} className="size-5 accent-primary" />{label}</label>)}</fieldset>
      <label className="flex min-h-11 cursor-pointer items-center gap-3 rounded-control border p-3"><input type="checkbox" checked={preferences.contrast} onChange={e => setPreferences(p => ({ ...p, contrast: e.target.checked }))} className="size-5 accent-primary" />Kontras tinggi</label>
      <Button variant="secondary" onClick={() => { setPreferences({ large: false, contrast: false }); setNotice('Pengaturan dikembalikan ke tampilan awal.') }}>Atur ulang tampilan</Button>
      <p role="status" className="text-sm leading-6">{notice}</p>
      <SheetClose asChild><a href={routeHref(['aksesibilitas'])} className="inline-flex min-h-11 items-center text-primary underline">Pernyataan aksesibilitas</a></SheetClose>
    </SheetContent>
  </Sheet>
}
