import { useEffect, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, ArrowUpRight, BookOpen, Check, Copy, Search } from 'lucide-react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../../components/ui/tabs.jsx';
import Button from '../../components/Button.jsx';
import Input from '../../components/Input.jsx';
import { filterCatalog, getRules, readCatalogFilters, writeCatalogFilters } from '../../domain/catalog.js';
import { safeSourceUrl } from '../../domain/sources.js';
import { findRule } from '../../domain/catalog.js';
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

export function MetadataPage({ route }) {
  const id = route?.path?.[1];
  const rule = findRule(id);
  if (!rule) return <NotFound />;
  const source = safeSourceUrl(rule.source);
  const readerPath = rule.id === 'uu-1-2023' ? ['kuhp'] : rule.id === 'uu-20-2025' ? ['kuhap'] : ['baca', rule.id];
  const units = Array.isArray(rule.units) ? rule.units : [];
  return <div className="mx-auto w-full max-w-5xl px-5 py-9 sm:px-8 sm:py-14">
    <a className={`${crumb} mb-3 inline-flex min-h-11 items-center gap-2`} href={routeHref(['peraturan'])}><ArrowLeft aria-hidden="true" className="size-4" />Kembali ke katalog</a>
    <PageHeading title={rule.title} description={rule.summary || 'Ringkasan belum tersedia.'} />
    <div className="mb-8 flex flex-wrap gap-2 text-sm"><InfoTag>{rule.kind || 'Peraturan'}</InfoTag><InfoTag>Nomor {rule.number || '—'} · Tahun {rule.year || '—'}</InfoTag><InfoTag>{rule.status || 'Perlu verifikasi'}</InfoTag>{rule.isSynthetic && <InfoTag>Data sintetis studio</InfoTag>}</div>
    <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1.2fr)_minmax(17rem,0.8fr)]">
      <section aria-labelledby="metadata-heading" className={`${surface} p-5 sm:p-7`}>
        <h2 id="metadata-heading" className="text-xl">Identitas dan rujukan</h2>
        <dl className="mt-5 divide-y divide-border">
          <MetaRow label="Jenis">{rule.kind || 'Belum diisi'}</MetaRow>
          <MetaRow label="Nomor / tahun">{rule.number || '—'} / {rule.year || '—'}</MetaRow>
          <MetaRow label="Topik">{rule.topic || 'Belum diklasifikasikan'}</MetaRow>
          <MetaRow label="Status informasi"><span>{rule.status || 'Perlu verifikasi'}</span><span className="ml-2 text-xs text-muted">Belum diverifikasi</span></MetaRow>
          <MetaRow label="Sumber katalog">{source ? <a className={crumb} href={source} target="_blank" rel="noopener noreferrer">Buka katalog Peraturan.go.id <ArrowUpRight aria-hidden="true" className="inline size-4" /></a> : rule.isSynthetic ? 'Rekaman sintetis studio; tidak memiliki tautan sumber hukum.' : 'Tautan sumber belum tersedia.'}</MetaRow>
          <MetaRow label="Catatan data">{rule.isSynthetic ? 'Rekaman sintetis dari Studio Editorial di browser ini.' : 'Periksa status, perubahan, dan versi naskah melalui katalog sumber.'}</MetaRow>
        </dl>
      </section>
      <aside className={`${surface} p-5 sm:p-7`} aria-labelledby="reader-card-title">
        <div className="mb-3 flex size-10 items-center justify-center rounded-full bg-subtle text-primary"><BookOpen aria-hidden="true" className="size-5" /></div>
        <h2 id="reader-card-title" className="text-xl">Baca terstruktur</h2>
        <p className="mt-2 text-sm leading-6 text-muted">{rule.isSynthetic ? 'Konten CMS adalah data sintetis untuk demonstrasi alur editorial.' : 'Struktur baca merupakan sampel navigasi dan bukan reproduksi naskah resmi.'}</p>
        <a href={routeHref(readerPath)} className="mt-5 inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-control bg-primary px-4 py-2 text-sm text-on-primary hover:bg-primary-hover">Buka halaman baca <ArrowRight aria-hidden="true" className="size-4" /></a>
        {source && <a href={source} target="_blank" rel="noopener noreferrer" className={`${crumb} mt-4 inline-flex min-h-11 items-center gap-1`}>Periksa katalog resmi <ArrowUpRight aria-hidden="true" className="size-4" /></a>}
        {units.length > 0 && <div className="mt-6 border-t border-border pt-4"><p className="text-xs font-semibold uppercase tracking-wide text-muted">Struktur tersedia · contoh</p><ul className="mt-3 space-y-2">{units.slice(0, 5).map((unit) => <li key={unit.id}><a className="inline-flex min-h-11 items-center text-sm text-primary underline decoration-border underline-offset-4 hover:decoration-current" href={routeHref(readerPath, { bagian: unit.id })}>{unit.label}</a></li>)}</ul></div>}
      </aside>
    </div>
    <p className="mt-8 max-w-none rounded-panel border border-border bg-subtle p-4 text-sm leading-6">Metadata ditampilkan untuk membantu penelusuran, bukan sebagai klaim status hukum. Verifikasi naskah, status, dan perubahan pada sumber resmi.</p>
  </div>;
}

function InfoTag({ children }) { return <span className="rounded-full border border-border bg-surface px-3 py-1.5 text-xs font-medium">{children}</span>; }
function MetaRow({ label, children }) { return <div className="grid gap-1 py-3 sm:grid-cols-[9rem_1fr] sm:gap-4"><dt className="text-sm text-muted">{label}</dt><dd className="min-w-0 text-sm leading-6">{children}</dd></div>; }

export function ReaderPage({ route }) {
  const [activeTabs, setActiveTabs] = useState({});
  const [copied, setCopied] = useState(false);
  const [citationFallback, setCitationFallback] = useState('');
  const routeId = route?.path?.[1];
  const id = route?.path?.[0] === 'kuhp' ? 'uu-1-2023' : route?.path?.[0] === 'kuhap' ? 'uu-20-2025' : routeId;
  const rule = findRule(id);
  const units = Array.isArray(rule?.units) ? rule.units : [];
  const selectedUnit = route?.query?.get('bagian') || '';
  const path = id === 'uu-1-2023' ? ['kuhp'] : id === 'uu-20-2025' ? ['kuhap'] : ['baca', id || ''];
  const selectedIndex = units.findIndex((unit) => unit.id === selectedUnit);
  const citationUnit = units[selectedIndex >= 0 ? selectedIndex : 0];

  useEffect(() => {
    setCopied(false);
    setCitationFallback('');
    if (!selectedUnit) return;
    const target = document.getElementById(selectedUnit);
    if (!target) return;
    target.scrollIntoView({ block: 'start' });
    const heading = target.querySelector('h2');
    (heading || target).focus({ preventScroll: true });
  }, [id, selectedUnit]);



  async function copyCitation() {
    const citation = `${rule.kind || 'Peraturan'} Nomor ${rule.number || '—'} Tahun ${rule.year || '—'}, “${rule.title}”, ${citationUnit?.label || 'bagian yang dipilih'}. Prototipe Pusat Informasi Pidana; verifikasi naskah pada sumber resmi.`;
    try {
      if (!navigator.clipboard?.writeText) throw new Error('Clipboard tidak tersedia');
      await navigator.clipboard.writeText(citation);
      setCopied(true);
    } catch {
      setCitationFallback(citation);
    }
  }

  if (!rule) return <NotFound />;
  const source = safeSourceUrl(rule.source);
  const tabKeys = ['explanation', 'legal', 'history', 'annotation'];
  const tabLabels = ['Penjelasan', 'Informasi hukum', 'Riwayat', 'Anotasi'];

  return <div className="mx-auto w-full max-w-6xl px-5 py-9 sm:px-8 sm:py-14">
    <a className={`${crumb} mb-3 inline-flex min-h-11 items-center gap-2`} href={routeHref(['peraturan', rule.id])}><ArrowLeft aria-hidden="true" className="size-4" />Metadata peraturan</a>
    <PageHeading title={rule.title} description={`${rule.kind || 'Peraturan'} Nomor ${rule.number || '—'} Tahun ${rule.year || '—'}`} />
    <div className="mb-6 flex flex-wrap gap-3">
      <Button variant="secondary" onClick={copyCitation}>{copied ? <Check aria-hidden="true" className="mr-2 size-4" /> : <Copy aria-hidden="true" className="mr-2 size-4" />}{copied ? 'Sitasi disalin' : 'Salin sitasi demo'}</Button>
      {source && <a href={source} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center gap-2 rounded-control border border-control-border bg-surface px-4 py-2 text-sm hover:bg-subtle">Buka katalog Peraturan.go.id <ArrowUpRight aria-hidden="true" className="size-4" /></a>}
    </div>
    <p className="mb-8 max-w-none rounded-panel border border-border bg-subtle p-4 text-sm leading-6">{rule.isSynthetic ? 'Konten ini berasal dari studio demo browser dan bukan dokumen resmi.' : 'Bukan naskah autentik. Struktur, ringkasan, dan penjelasan adalah contoh antarmuka, bukan kutipan hukum.'} Verifikasi bunyi, versi, dan status pada sumber resmi.</p>
    <div className="grid items-start gap-8 lg:grid-cols-[15rem_minmax(0,1fr)]">
      <nav aria-label="Daftar isi dokumen" className={`${surface} p-5 lg:sticky lg:top-6`}><h2 className="text-base">Struktur dokumen</h2>{units.length ? <ol className="mt-4 space-y-1">{units.map((unit) => <li key={unit.id}><a aria-current={selectedUnit === unit.id ? 'location' : undefined} className={`block min-h-11 rounded-control px-3 py-2 text-sm leading-5 underline decoration-transparent underline-offset-4 hover:bg-subtle hover:decoration-current ${selectedUnit === unit.id ? 'bg-accent font-medium text-primary' : 'text-foreground'}`} href={routeHref(path, { bagian: unit.id })}>{unit.label}</a></li>)}</ol> : <p className="mt-3 text-sm leading-6 text-muted">Struktur belum tersedia untuk rekaman ini.</p>}<p className="mt-4 border-t border-border pt-3 text-xs leading-5 text-muted">Daftar ini menunjukkan struktur contoh, bukan daftar isi naskah autentik.</p></nav>
      <article className="min-w-0">
        {units.length ? <div className="space-y-6">{units.map((unit, index) => {
          const active = activeTabs[index] ?? 0;
          const headingId = `${rule.id}-${unit.id}-heading`;
          return <section key={unit.id} id={unit.id} tabIndex={-1} aria-labelledby={headingId} className={`${surface} scroll-mt-6 p-5 focus:outline-none sm:p-7`}>
            <h2 id={headingId} tabIndex={-1} className="text-xl leading-snug focus:outline-none sm:text-2xl">{unit.label}</h2>
            <p className="mt-4 whitespace-pre-wrap text-base leading-7">{unit.text || 'Belum ada teks sampel.'}</p>
            <Tabs value={tabKeys[active]} onValueChange={(value) => setActiveTabs((current) => ({ ...current, [index]: tabKeys.indexOf(value) }))} className="mt-6 border-t border-border pt-4">
              <TabsList variant="line" aria-label={`Informasi terkait ${unit.label}`} className="flex h-auto w-full flex-wrap justify-start gap-1 rounded-none border-b border-border p-0">
                {tabLabels.map((label, tabIndex) => <TabsTrigger key={label} value={tabKeys[tabIndex]} className={`min-h-11 flex-none rounded-t-control px-3 text-sm text-muted data-[state=active]:border-transparent data-[state=active]:text-primary data-[state=active]:after:bg-highlight`}>{label}</TabsTrigger>)}
              </TabsList>
              {tabLabels.map((label, tabIndex) => <TabsContent key={label} value={tabKeys[tabIndex]} className="min-h-20 py-4 text-sm leading-6">{unit[tabKeys[tabIndex]] || 'Belum tersedia pada data demo.'}</TabsContent>)}
            </Tabs>
          </section>;
        })}</div> : <section className={`${surface} p-6 sm:p-8`}><h2 className="text-xl">Metadata tersedia, struktur baca belum tersedia</h2><p className="mt-3 max-w-2xl text-sm leading-6 text-muted">Rekaman ini belum memiliki unit pembaca terstruktur. Periksa katalog resmi untuk menelusuri dokumen sumber.</p>{source && <a href={source} target="_blank" rel="noopener noreferrer" className={`${crumb} mt-4 inline-flex min-h-11 items-center gap-1`}>Buka katalog Peraturan.go.id <ArrowUpRight aria-hidden="true" className="size-4" /></a>}</section>}
        <p aria-live="polite" className="mt-4 min-h-6 text-sm text-muted">{copied ? 'Sitasi demo berhasil disalin. Periksa kembali detailnya sebelum digunakan.' : ''}</p>
        {citationFallback && <div className="mt-3 space-y-2"><label htmlFor="citation-copy-fallback" className="block text-sm font-medium">Clipboard tidak tersedia. Salin sitasi demo ini secara manual.</label><Input id="citation-copy-fallback" readOnly value={citationFallback} onFocus={(event) => event.currentTarget.select()} /></div>}
      </article>
    </div>
  </div>;
}

function NotFound() {
  return <div className="mx-auto w-full max-w-3xl px-5 py-14 sm:px-8"><h1 className="text-3xl">Rekaman tidak ditemukan</h1><p className="mt-3 leading-7 text-muted">Periksa tautan atau kembali ke katalog untuk memilih rekaman yang tersedia.</p><a href={routeHref(['peraturan'])} className={`${crumb} mt-5 mb-3 inline-flex min-h-11 items-center gap-2`}>Kembali ke katalog <ArrowRight aria-hidden="true" className="size-4" /></a></div>;
}
