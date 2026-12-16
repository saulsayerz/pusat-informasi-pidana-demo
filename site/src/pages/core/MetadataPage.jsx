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

function NotFound() {
  return <div className="mx-auto w-full max-w-3xl px-5 py-14 sm:px-8"><h1 className="text-3xl">Rekaman tidak ditemukan</h1><p className="mt-3 leading-7 text-muted">Periksa tautan atau kembali ke katalog untuk memilih rekaman yang tersedia.</p><a href={routeHref(['peraturan'])} className={`${crumb} mt-5 mb-3 inline-flex min-h-11 items-center gap-2`}>Kembali ke katalog <ArrowRight aria-hidden="true" className="size-4" /></a></div>;
}
