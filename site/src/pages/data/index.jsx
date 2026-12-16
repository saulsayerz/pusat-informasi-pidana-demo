import { useEffect, useState } from 'react'
import { dataPidanaCsv, filterDataPidana, getDataPidanaEntries, readDataPidanaFilters, summarizeDataPidana } from '../../domain/data-pidana.js'
import { routeHref } from '../../routes.js'
import Button from '../../components/Button.jsx'
import Input from '../../components/Input.jsx'
import { Label } from '../../components/ui/label.jsx'
import { Table, TableBody, TableCaption, TableCell, TableHead, TableHeader, TableRow } from '../../components/ui/table.jsx'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../../components/ui/tabs.jsx'

const navigation = [
  ['warehouse', 'Data warehouse'],
  ['berlaku', 'Tindak pidana berlaku'],
  ['dataset', 'Dataset'],
  ['metode', 'Metode'],
  ['laporan', 'Laporan'],
  ['tentang', 'Tentang'],
]

const pageTitles = {
  warehouse: 'Data warehouse',
  berlaku: 'Tindak pidana berlaku',
  dataset: 'Dataset',
  metode: 'Metode dan batasan',
  laporan: 'Laporan',
  tentang: 'Tentang Data Pidana',
}

const yearKeys = ['dari', 'sampai']
const fieldIds = { dari: 'data-year-from', sampai: 'data-year-to' }
const yearErrorId = 'data-year-error'

function dataHref(slug, query) {
  return routeHref(['data', slug], query)
}

function validateYearRange(fromValue, toValue) {
  const from = fromValue === '' ? null : Number(fromValue)
  const to = toValue === '' ? null : Number(toValue)

  if (from !== null && (!Number.isInteger(from) || from < 1945 || from > 2100)) {
    return { field: 'dari', message: 'Tahun awal harus berupa bilangan bulat antara 1945 dan 2100.' }
  }
  if (to !== null && (!Number.isInteger(to) || to < 1945 || to > 2100)) {
    return { field: 'sampai', message: 'Tahun akhir harus berupa bilangan bulat antara 1945 dan 2100.' }
  }
  if (from !== null && to !== null && from > to) {
    return { field: 'dari', message: 'Tahun awal tidak boleh melewati tahun akhir.' }
  }
  return null
}

function useRouteFilters(route) {
  const filters = readDataPidanaFilters(route?.query)
  const [yearError, setYearError] = useState(() => validateYearRange(filters.from, filters.to))

  useEffect(() => {
    setYearError(validateYearRange(filters.from, filters.to))
  }, [route?.href, filters.from, filters.to])

  return { filters, yearError, setYearError }
}

function PageHeader({ title, children }) {
  return (
    <header className="mb-8 max-w-[72ch] space-y-4">
      <h1 className="text-3xl tracking-tight sm:text-4xl">{title}</h1>
      {children && <p className="text-base leading-7 text-muted sm:text-lg sm:leading-8">{children}</p>}
    </header>
  )
}

function DemoNotice({ children }) {
  return (
    <aside role="note" className="my-7 rounded-panel border border-border bg-subtle px-5 py-4 text-sm leading-6">
      {children}
    </aside>
  )
}

function DataSubnav({ slug }) {
  return (
    <nav aria-label="Navigasi Data Pidana" className="mb-9 overflow-x-auto border-y border-border">
      <ul className="flex min-w-max gap-x-6">
        {navigation.map(([key, label]) => (
          <li key={key}>
            <a
              href={dataHref(key)}
              aria-current={key === slug ? 'page' : undefined}
              className="inline-flex min-h-12 items-center underline decoration-2 decoration-transparent underline-offset-4 hover:text-highlight-ink hover:decoration-current aria-[current=page]:font-medium aria-[current=page]:text-highlight-ink aria-[current=page]:decoration-current"
            >
              {label}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  )
}

function DataTable({ rows, caption }) {
  return (
    <>
      <p className="mb-2 text-sm text-muted">Pada layar kecil, geser tabel mendatar untuk melihat seluruh kolom.</p>
      <div className="overflow-x-auto rounded-panel border border-border bg-surface [&>div]:overflow-visible" role="region" aria-label="Tabel data; geser mendatar bila diperlukan" tabIndex={0}>
        <Table>
          <TableCaption className="px-3 pb-3 text-left">{caption}</TableCaption>
          <TableHeader>
            <TableRow>
              <TableHead scope="col">Tahun</TableHead>
              <TableHead scope="col">Jenis PUU</TableHead>
              <TableHead scope="col">Kategori</TableHead>
              <TableHead scope="col">Contoh perbuatan</TableHead>
              <TableHead scope="col">Status simulasi</TableHead>
              <TableHead scope="col">Ancaman simulasi</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {rows.length ? rows.map((row) => (
              <TableRow key={row.id}>
                <TableCell className="tabular-nums">{row.year}</TableCell>
                <TableCell>{row.kind}</TableCell>
                <TableCell>{row.category}</TableCell>
                <TableCell className="whitespace-normal">
                  <span className="block">{row.title}</span>
                  <code className="text-xs text-muted">{row.id}</code>
                </TableCell>
                <TableCell>{row.status}</TableCell>
                <TableCell>{row.sanction}</TableCell>
              </TableRow>
            )) : (
              <TableRow>
                <TableCell colSpan={6} className="whitespace-normal py-7 text-center text-muted">
                  Tidak ada data untuk kombinasi filter ini. Hapus satu atau beberapa filter untuk melihat hasil.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>
    </>
  )
}

function downloadCsv(rows, filename) {
  const csv = `\uFEFF${dataPidanaCsv(rows)}`
  const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }))
  const link = document.createElement('a')
  link.href = url
  link.download = filename
  document.body.append(link)
  link.click()
  link.remove()
  window.setTimeout(() => URL.revokeObjectURL(url), 0)
}

function CsvButton({ rows, filename, className = '' }) {
  return (
    <Button type="button" className={className} onClick={() => downloadCsv(rows, filename)}>
      Unduh CSV
    </Button>
  )
}

function FilterForm({ route, filters, yearError, setYearError, categories, inForce = false }) {
  function applyFilters(event) {
    event.preventDefault()
    const formData = new FormData(event.currentTarget)
    const from = String(formData.get('dari') || '').trim()
    const to = String(formData.get('sampai') || '').trim()
    const error = validateYearRange(from, to)
    setYearError(error)

    if (error) {
      document.getElementById(fieldIds[error.field])?.focus()
      return
    }

    const query = new URLSearchParams()
    for (const key of [...yearKeys, 'jenis', ...(inForce ? [] : ['status']), 'kategori']) {
      const value = String(formData.get(key) || '').trim()
      if (value) query.set(key, value)
    }
    const slug = inForce ? 'berlaku' : 'warehouse'
    window.location.hash = dataHref(slug, query).slice(1)
  }

  const initialError = yearError

  return (
    <form key={route?.href} noValidate onSubmit={applyFilters} aria-label={inForce ? 'Filter katalog tindak pidana berlaku' : 'Filter data warehouse'} className="rounded-panel border border-border bg-surface p-5 sm:p-6">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-xl">Saring kumpulan contoh</h2>
        <a href={dataHref(inForce ? 'berlaku' : 'warehouse')} className="inline-flex min-h-11 items-center text-sm text-primary underline underline-offset-4">Hapus filter</a>
      </div>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <div className="space-y-2">
          <Label htmlFor={fieldIds.dari}>Tahun dari</Label>
          <Input
            id={fieldIds.dari}
            name="dari"
            type="number"
            min="1945"
            max="2100"
            step="1"
            placeholder="1945"
            defaultValue={filters.from}
            aria-invalid={initialError?.field === 'dari'}
            aria-describedby={initialError?.field === 'dari' ? yearErrorId : undefined}
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor={fieldIds.sampai}>Sampai tahun</Label>
          <Input
            id={fieldIds.sampai}
            name="sampai"
            type="number"
            min="1945"
            max="2100"
            step="1"
            placeholder="2025"
            defaultValue={filters.to}
            aria-invalid={initialError?.field === 'sampai'}
            aria-describedby={initialError?.field === 'sampai' ? yearErrorId : undefined}
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="data-kind">Jenis PUU</Label>
          <select id="data-kind" name="jenis" defaultValue={filters.kind} className="min-h-11 w-full rounded-control border border-control-border bg-surface px-3 py-2 text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus">
            <option value="">Semua jenis</option>
            {['UU', 'PP', 'Peraturan teknis'].map((kind) => <option key={kind} value={kind}>{kind}</option>)}
          </select>
        </div>
        {!inForce && (
          <div className="space-y-2">
            <Label htmlFor="data-status">Status simulasi</Label>
            <select id="data-status" name="status" defaultValue={filters.status} className="min-h-11 w-full rounded-control border border-control-border bg-surface px-3 py-2 text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus">
              <option value="">Semua status</option>
              {['Berlaku', 'Tidak berlaku'].map((status) => <option key={status} value={status}>{status}</option>)}
            </select>
          </div>
        )}
        <div className="space-y-2">
          <Label htmlFor="data-category">Kategori</Label>
          <select id="data-category" name="kategori" defaultValue={filters.category} className="min-h-11 w-full rounded-control border border-control-border bg-surface px-3 py-2 text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus">
            <option value="">Semua kategori</option>
            {categories.map((category) => <option key={category} value={category}>{category}</option>)}
          </select>
        </div>
        <div className="flex items-end">
          <Button type="submit" className="w-full sm:w-auto">Terapkan filter</Button>
        </div>
      </div>
      {yearError && (
        <p id={yearErrorId} className="mt-4 text-sm text-destructive" role="alert">
          {yearError.message} Gunakan rentang tahun 1945–2100.
        </p>
      )}
      <p className="mt-4 text-sm text-muted">Rentang tahun yang tersedia untuk filter: 1945–2100. Filter dipulihkan dari alamat halaman.</p>
    </form>
  )
}

function YearChart({ byYear }) {
  const maxCount = Math.max(1, ...byYear.map(({ count }) => count))
  const accessibleSummary = byYear.map(({ year, count }) => `${year}: ${count} entri`).join('; ') || 'Tidak ada entri pada filter ini.'

  return (
    <section className="my-9" aria-labelledby="year-chart-heading">
      <div className="mb-4 flex flex-wrap items-baseline justify-between gap-2">
        <h3 id="year-chart-heading" className="text-lg">Entri contoh menurut tahun</h3>
        <p className="text-sm text-muted">Unit: baris simulasi</p>
      </div>
      <div role="img" tabIndex={0} aria-label={`Diagram batang, jumlah baris contoh per tahun. ${accessibleSummary}`} className="overflow-x-auto rounded-panel border border-border bg-surface px-4 pt-5 pb-3 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-focus">
        {byYear.length ? (
          <div className="flex min-h-52 min-w-max items-end gap-3" aria-hidden="true">
            {byYear.map(({ year, count }) => (
              <div key={year} className="flex w-14 flex-col items-center gap-2 text-xs tabular-nums text-muted">
                <span>{count}</span>
                <span className="flex h-36 w-full items-end justify-center">
                  <span className="block w-7 rounded-t-sm bg-primary" style={{ height: `${Math.max(8, (count / maxCount) * 100)}%` }} />
                </span>
                <span>{year}</span>
              </div>
            ))}
          </div>
        ) : (
          <p className="py-12 text-center text-muted">Tidak ada data untuk filter ini.</p>
        )}
      </div>
      <p className="mt-3 text-sm leading-6 text-muted">Diagram dapat digeser mendatar untuk melihat setiap tahun. Tabel di bawah memuat baris lengkap; keduanya merangkum data contoh yang sama, bukan jumlah kasus.</p>
    </section>
  )
}

function WarehousePage({ route }) {
  const entries = getDataPidanaEntries()
  const { filters, yearError, setYearError } = useRouteFilters(route)
  const rows = filterDataPidana(entries, filters)
  const summary = summarizeDataPidana(rows)
  const categories = [...new Set(entries.map((entry) => entry.category))].sort((a, b) => a.localeCompare(b, 'id'))
  const period = summary.years.length ? `Periode pada hasil: ${summary.years[0]}–${summary.years.at(-1)}.` : 'Tidak ada entri pada filter ini.'

  return (
    <>
      <PageHeader title="Data warehouse">Jelajahi contoh pemetaan perbuatan pidana dalam peraturan menurut periode, jenis PUU, status, dan kategori.</PageHeader>
      <DemoNotice><strong>Data demonstrasi — bukan data resmi.</strong> Seluruh entri, jumlah, dan klasifikasi di sini adalah simulasi. Data bukan hitungan perkara atau inventaris hukum yang telah diverifikasi.</DemoNotice>
      <FilterForm route={route} filters={filters} yearError={yearError} setYearError={setYearError} categories={categories} />
      <section className="mt-12" aria-labelledby="warehouse-results-heading">
        <div className="mb-5 flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 id="warehouse-results-heading" aria-live="polite" className="text-2xl tracking-tight">{summary.count.toLocaleString('id-ID')} entri simulasi</h2>
            <p className="mt-2 text-sm leading-6 text-muted">{period} Jumlah mengikuti baris contoh yang cocok dengan filter.</p>
          </div>
          <CsvButton rows={rows} filename="data-pidana-simulasi.csv" />
        </div>
        <Tabs defaultValue="grafik" className="mt-8">
          <TabsList aria-label="Tampilan hasil data">
            <TabsTrigger value="grafik">Grafik</TabsTrigger>
            <TabsTrigger value="tabel">Tabel</TabsTrigger>
          </TabsList>
          <TabsContent value="grafik">
            <YearChart byYear={summary.byYear} />
          </TabsContent>
          <TabsContent value="tabel">
            <div className="mb-4 mt-6">
              <h3 className="text-lg">Data dalam tabel</h3>
              <p className="mt-1 text-sm text-muted">Tabel ini memuat baris yang sama dengan hitungan dan unduhan.</p>
            </div>
            <DataTable rows={rows} caption="Baris simulasi menurut tahun, jenis PUU, kategori, status, dan ancaman." />
          </TabsContent>
        </Tabs>
      </section>
      <p className="mt-9 flex flex-wrap gap-x-6 gap-y-3">
        <a href={dataHref('dataset')} className="text-primary underline underline-offset-4">Buka kamus data →</a>
        <a href={dataHref('metode')} className="text-primary underline underline-offset-4">Baca batas metode →</a>
      </p>
    </>
  )
}

function InForcePage({ route }) {
  const entries = getDataPidanaEntries()
  const { filters, yearError, setYearError } = useRouteFilters(route)
  const inForceFilters = { ...filters, status: 'Berlaku' }
  const rows = filterDataPidana(entries, inForceFilters)
  const categories = [...new Set(entries.filter((entry) => entry.status === 'Berlaku').map((entry) => entry.category))].sort((a, b) => a.localeCompare(b, 'id'))

  return (
    <>
      <PageHeader title="Tindak pidana berlaku">Katalog contoh dengan label status “Berlaku”. Label tersebut adalah atribut simulasi, bukan verifikasi keberlakuan hukum.</PageHeader>
      <DemoNotice><strong>Katalog sintetis.</strong> ID berawalan SIM dan uraian perbuatan dibuat untuk demonstrasi. Ini bukan daftar ketentuan yang telah diverifikasi dan bukan hitungan kasus.</DemoNotice>
      <FilterForm route={route} filters={filters} yearError={yearError} setYearError={setYearError} categories={categories} inForce />
      <section className="mt-12" aria-labelledby="inforce-results-heading">
        <div className="mb-5 flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 id="inforce-results-heading" aria-live="polite" className="text-2xl tracking-tight">{rows.length.toLocaleString('id-ID')} contoh berstatus berlaku</h2>
            <p className="mt-2 text-sm leading-6 text-muted">Kumpulan hasil selalu menerapkan filter “Berlaku” dan filter lain yang dipilih.</p>
          </div>
          <CsvButton rows={rows} filename="katalog-berlaku-simulasi.csv" />
        </div>
        <DataTable rows={rows} caption="Baris simulasi berstatus berlaku menurut filter saat ini." />
      </section>
    </>
  )
}

const dictionaryFields = [
  ['id', 'ID simulasi', 'Teks unik; contoh memakai awalan SIM-.'],
  ['title', 'Nama contoh perbuatan', 'Uraian fiktif untuk demonstrasi.'],
  ['year', 'Tahun', 'Bilangan 1945–2100; tahun simulasi.'],
  ['kind', 'Jenis PUU', 'UU, PP, atau Peraturan teknis.'],
  ['category', 'Kategori', 'Label tema contoh.'],
  ['status', 'Status simulasi', 'Berlaku atau Tidak berlaku; bukan verifikasi hukum.'],
  ['sanction', 'Ancaman simulasi', 'Uraian fiktif, bukan sanksi hukum aktual.'],
  ['published', 'Publikasi lokal', 'Boolean; hanya true yang muncul pada tampilan publik.'],
]

function DatasetPage() {
  const entries = getDataPidanaEntries()

  return (
    <>
      <PageHeader title="Dataset">Unduh data contoh dan baca definisi setiap kolom sebelum menafsirkan nilainya.</PageHeader>
      <DemoNotice><strong>Unduhan berisi data simulasi.</strong> File dibuat dari data publik yang tersedia dalam prototipe ini. Data lokal yang berstatus draft tidak disertakan.</DemoNotice>
      <section className="mb-10 flex flex-wrap items-end justify-between gap-5 border-y border-border py-6" aria-labelledby="dataset-download-heading">
        <div>
          <p className="mb-2 text-sm text-muted">Format terbuka · CSV · UTF-8</p>
          <h2 id="dataset-download-heading" className="text-2xl">{entries.length.toLocaleString('id-ID')} baris contoh publik</h2>
          <p className="mt-2 max-w-[65ch] text-sm leading-6 text-muted">Unduhan berisi seluruh entri publik yang tersedia, termasuk entri lokal yang telah ditandai terbit di browser ini.</p>
        </div>
        <CsvButton rows={entries} filename="data-pidana-simulasi.csv" />
      </section>
      <section aria-labelledby="dictionary-heading">
        <h2 id="dictionary-heading" className="mb-4 text-2xl">Kamus data</h2>
        <DataDictionary />
        <p className="mt-3 text-sm leading-6 text-muted">Nilai lokal yang berstatus draft tidak muncul dalam dataset publik.</p>
      </section>
    </>
  )
}

function DataDictionary() {
  return (
    <>
      <p className="mb-2 text-sm text-muted">Pada layar kecil, geser kamus mendatar untuk melihat seluruh definisi.</p>
      <div className="overflow-x-auto rounded-panel border border-border bg-surface [&>div]:overflow-visible" role="region" aria-label="Kamus kolom dataset; geser mendatar bila diperlukan" tabIndex={0}>
        <Table>
          <TableCaption className="px-3 pb-3 text-left">Nama dan arti kolom dalam file CSV.</TableCaption>
          <TableHeader>
            <TableRow><TableHead scope="col">Kolom</TableHead><TableHead scope="col">Label</TableHead><TableHead scope="col">Definisi dan batasan</TableHead></TableRow>
          </TableHeader>
          <TableBody>
            {dictionaryFields.map(([key, label, definition]) => (
              <TableRow key={key}>
                <TableCell><code>{key}</code></TableCell>
                <TableCell>{label}</TableCell>
                <TableCell className="whitespace-normal">{definition}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </>
  )
}

function MethodsPage() {
  return (
    <>
      <PageHeader title="Metode dan batasan">Cara membaca prototipe dan memahami batas data yang ditampilkan.</PageHeader>
      <article className="max-w-[72ch] space-y-8 leading-7">
        <section aria-labelledby="method-synthetic">
          <h2 id="method-synthetic" className="mb-3 text-2xl">Data untuk mencoba alur, bukan menyimpulkan keadaan hukum</h2>
          <p className="text-muted">Baris contoh yang dikurasi memakai ID sintetis berawalan <code>SIM-</code>. Nama perbuatan, kategori, tahun, jenis PUU, status, dan ancaman disusun secara fiktif untuk memperlihatkan bentuk katalog dan perilaku filter.</p>
        </section>
        <section aria-labelledby="method-count">
          <h2 id="method-count" className="mb-3 text-2xl">Apa yang dihitung?</h2>
          <p className="text-muted">Angka pada warehouse menghitung baris contoh yang cocok dengan filter. Angka tersebut bukan jumlah perkara, tindak pidana aktual, undang-undang, atau pasal yang telah divalidasi.</p>
        </section>
        <section aria-labelledby="method-status">
          <h2 id="method-status" className="mb-3 text-2xl">Status dan rentang tahun</h2>
          <p className="text-muted">“Berlaku” dan “Tidak berlaku” adalah label simulasi. Contoh tahun sejak 1945 digunakan untuk menguji cakupan filter historis, bukan klaim adanya inventaris lengkap sejak kemerdekaan.</p>
        </section>
        <section aria-labelledby="method-research">
          <h2 id="method-research" className="mb-3 text-2xl">Jika digunakan untuk riset</h2>
          <p className="text-muted">Data nyata memerlukan sumber primer, definisi unit analisis, pencatatan riwayat perubahan, verifikasi, dan dokumentasi kurasi. Prototipe ini belum melakukan proses tersebut.</p>
        </section>
      </article>
    </>
  )
}

function ReportsPage() {
  return (
    <>
      <PageHeader title="Laporan">Catatan dan publikasi terkait pengembangan basis data pidana.</PageHeader>
      <DemoNotice>Materi laporan di sini adalah rancangan editorial. Tidak ada temuan empiris atau klaim substantif yang disajikan pada prototipe.</DemoNotice>
      <ol className="divide-y divide-border border-y border-border">
        <li className="py-7">
          <article className="max-w-[70ch] space-y-3">
            <p className="text-sm text-muted">Catatan prototipe · edisi 01 · demonstrasi</p>
            <h2 className="text-2xl">Membaca sebaran kriminalisasi: rancangan eksplorasi</h2>
            <p className="leading-7 text-muted">Contoh pola penyajian laporan yang dapat dikembangkan ketika data tervalidasi tersedia. Data pendukung belum tersedia pada prototipe.</p>
            <p className="text-sm text-muted">Status: contoh editorial · tanpa temuan empiris</p>
          </article>
        </li>
        <li className="py-7">
          <article className="max-w-[70ch] space-y-3">
            <p className="text-sm text-muted">Dokumentasi</p>
            <h2 className="text-2xl">Catatan penggunaan data contoh</h2>
            <p className="leading-7 text-muted">Penjelasan untuk membaca batas interpretasi, label simulasi, dan kamus data sebelum menggunakan contoh dalam alur demo.</p>
            <p className="flex flex-wrap gap-x-6 gap-y-3">
              <a href={dataHref('metode')} className="text-primary underline underline-offset-4">Baca metode →</a>
              <a href={dataHref('dataset')} className="text-primary underline underline-offset-4">Buka kamus data →</a>
            </p>
          </article>
        </li>
      </ol>
    </>
  )
}

function AboutPage() {
  return (
    <>
      <PageHeader title="Tentang Data Pidana">Ruang eksplorasi data yang dirancang untuk membantu pembaca memeriksa konteks dan batas interpretasi.</PageHeader>
      <DemoNotice>Ini prototipe independen untuk demonstrasi tender. Data contoh bersifat fiktif; halaman ini bukan publikasi resmi dan bukan nasihat hukum.</DemoNotice>
      <article className="max-w-[72ch] space-y-8 leading-7">
        <section aria-labelledby="data-purpose">
          <h2 id="data-purpose" className="mb-3 text-2xl">Tujuan rancangan</h2>
          <p className="text-muted">Ruang Data Pidana merangkai eksplorasi tren, katalog contoh perbuatan dalam peraturan, dataset, dan penjelasan metode. Prototipe ini memperagakan navigasi dan filter dengan data simulasi, bukan menyampaikan temuan riset.</p>
        </section>
        <section aria-labelledby="data-local-state">
          <h2 id="data-local-state" className="mb-3 text-2xl">Perubahan lokal</h2>
          <p className="text-muted">Entri editorial yang ditandai terbit di browser ini dapat ikut tampil pada dataset publik. Entri draft tidak disertakan. Keadaan tersebut tersimpan lokal pada browser dan bukan integrasi ke layanan bersama.</p>
          <a href={routeHref(['cms'])} className="text-primary underline underline-offset-4">Buka Studio Editorial · demo →</a>
        </section>
        <section aria-labelledby="data-trust">
          <h2 id="data-trust" className="mb-3 text-2xl">Membaca hasil</h2>
          <p className="text-muted">Angka menghitung baris simulasi yang cocok dengan filter. Label status dan uraian ancaman bukan verifikasi hukum; periksa sumber primer sebelum menarik kesimpulan.</p>
        </section>
      </article>
    </>
  )
}

function DataPageContent({ route, slug }) {
  switch (slug) {
    case 'warehouse': return <WarehousePage route={route} />
    case 'berlaku': return <InForcePage route={route} />
    case 'dataset': return <DatasetPage />
    case 'metode': return <MethodsPage />
    case 'laporan': return <ReportsPage />
    case 'tentang': return <AboutPage />
    default: return <WarehousePage route={route} />
  }
}

export function DataPage({ route }) {
  const requestedSlug = route?.path?.[1] || 'warehouse'
  const slug = Object.hasOwn(pageTitles, requestedSlug) ? requestedSlug : 'warehouse'

  return (
    <div className="mx-auto w-full max-w-7xl px-5 py-9 sm:px-8 sm:py-12">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <a href={routeHref()} className="min-h-11 inline-flex items-center text-sm text-primary underline underline-offset-4">← Portal Pusat Informasi Pidana</a>
        <p className="text-sm font-medium">DATA PIDANA <span className="text-muted">· DEMO</span></p>
      </div>
      <DataSubnav slug={slug} />
      <div>
        <DataPageContent route={route} slug={slug} />
      </div>
      <footer className="mt-14 flex flex-wrap justify-between gap-3 border-t border-border pt-5 text-sm text-muted">
        <span>Rancangan sub-situs · data contoh fiktif</span>
        <a href={routeHref()} className="underline underline-offset-4">Kembali ke portal</a>
      </footer>
    </div>
  )
}
