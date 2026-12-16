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
