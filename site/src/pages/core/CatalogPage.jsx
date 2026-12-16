import { useEffect, useRef } from 'react';
import { ArrowRight, Check, ChevronDown, Search } from 'lucide-react';
import Button from '../../components/Button.jsx';
import Input from '../../components/Input.jsx';
import { filterCatalog, getRules, readCatalogFilters, writeCatalogFilters } from '../../domain/catalog.js';
import { routeHref } from '../../routes.js';

const surface = 'rounded-panel border border-border bg-surface';
const crumb = 'text-sm font-medium text-primary underline decoration-transparent underline-offset-4 hover:decoration-current';

function PageHeading({ title, description }) {
  return <header className="mb-8 max-w-3xl space-y-3 sm:mb-10">
    <h1 className="text-3xl leading-tight tracking-tight sm:text-4xl">{title}</h1>
    <p className="max-w-2xl text-base leading-7 text-muted">{description}</p>
  </header>;
}

export function CatalogPage({ route }) {
  const resultsHeading = useRef(null);
  const submittedHref = useRef(null);
  const rules = getRules();
  const filters = readCatalogFilters(route?.query);
  const results = filterCatalog(rules, filters);
  const kinds = [...new Set(rules.map((rule) => rule.kind).filter(Boolean))];
  const years = [...new Set(rules.map((rule) => String(rule.year)).filter(Boolean))].sort((a, b) => Number(b) - Number(a));
  const topics = [...new Set(rules.map((rule) => rule.topic).filter(Boolean))].sort((a, b) => a.localeCompare(b, 'id'));
  const statuses = [...new Set(rules.map((rule) => rule.status).filter(Boolean))];

  useEffect(() => {
    if (submittedHref.current !== route.href) return;
    submittedHref.current = null;
    resultsHeading.current?.focus();
  }, [route.href]);

  const submit = (event) => {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const query = writeCatalogFilters({ q: data.get('q'), kind: data.get('jenis'), year: data.get('tahun'), topic: data.get('topik'), status: data.get('status'), text: data.get('teks') });
    const href = routeHref(['peraturan'], query);
    if (href === route.href) {
      resultsHeading.current?.focus();
      return;
    }
    submittedHref.current = href;
    window.location.hash = href.slice(1);
  };

  return <div className="mx-auto w-full max-w-6xl px-5 py-9 sm:px-8 sm:py-14">
    <PageHeading title="Peraturan" description="Cari berdasarkan nama, nomor, atau topik. Buka metadata untuk melihat sumber katalog dan contoh struktur baca." />
    <details className="group mb-8 border-y border-border">
      <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-4 rounded-control py-3 text-base [&::-webkit-details-marker]:hidden">
        <span>Jelajah koleksi contoh<span className="ml-3 hidden text-sm text-muted sm:inline">Subjek, jenis, dan tahun</span></span>
        <ChevronDown aria-hidden="true" className="size-4 shrink-0 transition-transform group-open:rotate-180" />
      </summary>
      <nav aria-label="Jelajah koleksi" className="divide-y divide-border pb-2">
        {[["Subjek dan tematik", topics, "topic"], ["Jenis", kinds, "kind"], ["Tahun", years, "year"]].map(([label, options, key]) => <div key={key} className="grid gap-3 py-4 sm:grid-cols-[10rem_minmax(0,1fr)] sm:gap-5">
          <h2 className="text-sm leading-6 text-muted sm:pt-2.5">{label}</h2>
          <ul className="flex min-w-0 flex-wrap gap-2">{options.map(option => {
            const selected = filters[key] === option;
            const href = routeHref(['peraturan'], writeCatalogFilters({ ...filters, [key]: selected ? '' : option }));
            return <li key={option}><a aria-current={selected ? 'true' : undefined} onClick={() => { submittedHref.current = href; }} className={`inline-flex min-h-11 items-center gap-2 rounded-control border px-3 py-2 text-sm leading-6 transition-colors hover:border-primary hover:bg-surface ${selected ? 'border-primary bg-primary text-on-primary hover:bg-primary-hover' : 'border-border bg-surface text-foreground hover:text-primary'}`} href={href}>{selected && <Check aria-hidden="true" className="size-4 shrink-0" />}{option}</a></li>;
          })}</ul>
        </div>)}
      </nav>
    </details>
    <div className="grid items-start gap-8 lg:grid-cols-[18rem_minmax(0,1fr)] lg:gap-10">
      <form key={route.href} onSubmit={submit} className={`${surface} space-y-5 p-5 sm:p-6`} role="search" aria-label="Cari dan saring peraturan">
        <div className="flex items-center gap-2 border-b border-border pb-4"><Search aria-hidden="true" className="size-5 text-primary" /><h2 className="text-lg">Cari dan saring</h2></div>
        <div className="space-y-2"><label htmlFor="catalog-q" className="block text-sm font-medium">Kata kunci, judul, atau nomor</label><Input id="catalog-q" name="q" defaultValue={filters.q} placeholder="KUHP atau UU 1/2023" enterKeyHint="search" spellCheck={false} /></div>
        <details className="group" open={Boolean(filters.kind || filters.year || filters.topic || filters.status || filters.text)}>
          <summary className="min-h-11 cursor-pointer rounded-control py-3 text-sm font-medium underline decoration-border underline-offset-4 hover:decoration-current focus-visible:outline-2 focus-visible:outline-focus">Filter lanjutan</summary>
          <div className="mt-4 space-y-4">
            <SelectField id="catalog-kind" name="jenis" label="Jenis peraturan" value={filters.kind} options={kinds} empty="Semua jenis" />
            <SelectField id="catalog-year" name="tahun" label="Tahun" value={filters.year} options={years} empty="Semua tahun" />
            <SelectField id="catalog-topic" name="topik" label="Topik" value={filters.topic} options={topics} empty="Semua topik" />
            <SelectField id="catalog-status" name="status" label="Status informasi" value={filters.status} options={statuses} empty="Semua label" />
            <div className="space-y-2"><label htmlFor="catalog-text" className="block text-sm font-medium">Kata dalam ringkasan atau teks sampel</label><Input id="catalog-text" name="teks" defaultValue={filters.text} placeholder="Cari metadata dan contoh" /><p className="text-xs leading-5 text-muted">Pencarian ini menjangkau metadata dan teks sampel yang tersedia, bukan naskah hukum lengkap.</p></div>
          </div>
        </details>
        <div className="flex flex-wrap gap-3"><Button type="submit"><Search aria-hidden="true" className="mr-2 size-4" />Terapkan</Button><a href={routeHref(['peraturan'])} className="inline-flex min-h-11 items-center px-3 text-sm font-medium text-primary underline underline-offset-4">Atur ulang</a></div>
      </form>

      <section aria-labelledby="catalog-results-title" className="min-w-0">
        <div className="mb-4 flex flex-wrap items-end justify-between gap-3 border-b border-border pb-4">
          <div><h2 id="catalog-results-title" ref={resultsHeading} tabIndex={-1} className="text-xl">Hasil penelusuran</h2><p role="status" className="mt-1 text-sm text-muted">{results.length} rekaman · koleksi contoh</p></div>
          <span className="rounded-full border border-border px-3 py-1 text-xs font-medium text-muted">Status perlu diverifikasi</span>
        </div>
        <div className="divide-y divide-border">
          {results.length ? results.map((rule) => <article key={rule.id} className="py-6 first:pt-2">
            <p className="mb-2 text-xs leading-6 text-muted">{rule.kind || 'Peraturan'} <span aria-hidden="true">·</span> No. {rule.number || '—'} / {rule.year || '—'} <span aria-hidden="true">·</span> {rule.status || 'Perlu verifikasi'}</p>
            <h3 className="text-xl leading-snug tracking-tight"><a className="text-primary underline decoration-primary/35 underline-offset-4 hover:decoration-primary" href={routeHref(['peraturan', rule.id])}>{rule.title}</a></h3>
            <p className="mt-2 max-w-3xl text-sm leading-6 text-muted">{rule.summary || 'Ringkasan belum tersedia.'}</p>
            <div className="mt-3 flex flex-col items-start gap-1 text-sm text-muted sm:flex-row sm:flex-wrap sm:items-center sm:gap-x-4"><span>Topik: {rule.topic || 'Belum diklasifikasikan'}</span><a className={`${crumb} inline-flex min-h-11 items-center gap-2`} href={routeHref(['peraturan', rule.id])}>Metadata dan sumber <ArrowRight aria-hidden="true" className="size-3.5" /></a></div>
          </article>) : <div className={`${surface} p-6 sm:p-8`}><h3 className="text-lg">Belum ada hasil</h3><p className="mt-2 max-w-lg text-sm leading-6 text-muted">Periksa ejaan atau hapus sebagian filter untuk melihat kembali rekaman katalog.</p><a href={routeHref(['peraturan'])} className={`${crumb} mt-4 inline-flex min-h-11 items-center`}>Atur ulang pencarian</a></div>}
        </div>
      </section>
    </div>
    <p className="mt-10 max-w-none rounded-panel border border-border bg-subtle p-4 text-sm leading-6 text-foreground">Koleksi ini adalah sampel prototipe. Status, perubahan, versi, dan naskah autentik harus diperiksa pada sumber resmi.</p>
  </div>;
}

function SelectField({ id, name, label, value, options, empty }) {
  return <div className="space-y-2"><label htmlFor={id} className="block text-sm font-medium">{label}</label><select id={id} name={name} defaultValue={value} className="min-h-11 w-full rounded-control border border-control-border bg-surface px-3 py-2 text-base text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus sm:text-sm"><option value="">{empty}</option>{options.map((option) => <option key={option} value={option}>{option}</option>)}</select></div>;
}
