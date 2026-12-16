import { ArrowRight } from 'lucide-react'
import { getRules } from '../../domain/catalog.js'
import { articles } from '../../domain/fixtures.js'
import { routeHref } from '../../routes.js'

const sectionClass = 'mx-auto w-full max-w-6xl px-5 py-12 sm:px-8 sm:py-16'
const linkClass = 'inline-flex min-h-11 items-center gap-2 text-primary underline decoration-primary/40 underline-offset-4 hover:decoration-primary'

function TextLink({ to, children, label }) {
  return <a href={routeHref(to)} aria-label={label} className={linkClass}>{children}<ArrowRight aria-hidden="true" className="size-4 shrink-0" /></a>
}

function RecentRegulations() {
  const rules = getRules()
  const recent = rules.slice(0, 4)
  const kinds = new Set(rules.map((rule) => rule.kind).filter(Boolean))
  const topics = new Set(rules.map((rule) => rule.topic).filter(Boolean))
  return (
    <section aria-labelledby="home-regulations-title" className="border-t border-border bg-background">
      <div className={sectionClass}>
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="mb-3 text-sm text-muted">Koleksi peraturan</p>
            <h2 id="home-regulations-title" className="text-3xl tracking-tight sm:text-4xl">Dokumen untuk mulai dibaca</h2>
          </div>
          <TextLink to={['peraturan']}>Lihat semua peraturan</TextLink>
        </div>
        <p className="mt-5 text-sm leading-6 text-muted" aria-label="Ringkasan koleksi contoh">
          {rules.length.toLocaleString('id-ID')} peraturan · {kinds.size.toLocaleString('id-ID')} jenis · {topics.size.toLocaleString('id-ID')} tema
          <span className="ml-2">(termasuk publikasi lokal)</span>
        </p>
        <ul className="mt-8 divide-y divide-border border-y border-border">
          {recent.map(rule => (
            <li key={rule.id} className="grid grid-cols-[3.5rem_minmax(0,1fr)] items-start gap-x-4 gap-y-2 py-5 sm:grid-cols-[7rem_minmax(0,1fr)_auto] sm:items-center sm:gap-x-8 sm:py-6">
              <p className="pt-1 text-lg tabular-nums text-muted sm:text-xl">{rule.year}</p>
              <div className="min-w-0">
                <h3 className="text-lg leading-snug sm:text-xl"><a className="text-primary underline decoration-primary/40 underline-offset-4 hover:decoration-primary" href={routeHref(['peraturan', rule.id])}>{rule.title}</a></h3>
                <p className="mt-2 text-sm leading-6 text-muted">{rule.kind}{rule.number ? ` No. ${rule.number}` : ''} Tahun {rule.year}{rule.topic ? ` · ${rule.topic}` : ''}</p>
              </div>
              <div className="col-start-2 sm:col-start-auto"><TextLink to={['peraturan', rule.id]} label={`Lihat ${rule.title}`}>Lihat</TextLink></div>
            </li>
          ))}
        </ul>
        <p role="note" className="mt-5 max-w-none rounded-control border border-border bg-subtle px-4 py-3 text-sm leading-6 text-muted">Data peraturan yang tampil sebagian adalah sampel demo. Periksa metadata, status, dan naskah melalui tautan sumber resmi sebelum mengutip.</p>
      </div>
    </section>
  )
}

function ArticlePreview({ article, featured = false }) {
  return (
    <article className={featured ? 'mt-6 rounded-panel border border-highlight/60 bg-accent/70 p-5 sm:p-7' : 'py-6 first:pt-0'}>
      <p className="text-sm leading-6 text-muted">{article.category} · {article.date}</p>
      <h3 className={`mt-2 leading-snug tracking-tight ${featured ? 'text-2xl sm:text-3xl' : 'text-xl'}`}><a className="text-primary underline decoration-primary/40 underline-offset-4 hover:decoration-primary" href={routeHref(['artikel', article.id])}>{article.title}</a></h3>
      <p className={`mt-3 leading-7 ${featured ? 'text-foreground' : 'text-muted'}`}>{article.dek}</p>
      {featured && <div className="mt-4"><TextLink to={['artikel', article.id]}>Baca tulisan</TextLink></div>}
    </article>
  )
}

function RecentArticles() {
  const [featured, ...related] = articles
  return (
    <section aria-labelledby="home-articles-title" className="border-t border-border bg-surface">
      <div className={`${sectionClass} grid gap-8 lg:grid-cols-[1.2fr_0.9fr] lg:gap-10`}>
        <div className="min-w-0">
          <p className="mb-3 text-sm text-muted">Bacaan terbaru</p>
          <h2 id="home-articles-title" className="text-3xl tracking-tight sm:text-4xl">Gagasan dan cara membaca</h2>
          {featured && <ArticlePreview article={featured} featured />}
        </div>
        <div className="min-w-0 lg:pt-1">
          <div className="divide-y divide-border border-b border-border">{related.map(article => <ArticlePreview key={article.id} article={article} />)}</div>
          <p role="note" className="mt-4 max-w-none rounded-control border border-border bg-subtle px-4 py-3 text-sm leading-6 text-muted">Artikel di halaman ini merupakan materi editorial contoh.</p>
        </div>
      </div>
    </section>
  )
}

export default function HomeCollections() {
  return <><RecentRegulations /><RecentArticles /></>
}
