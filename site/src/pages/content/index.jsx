import { articles, reports, topics } from '../../domain/fixtures.js'
import { routeHref } from '../../routes.js'
import { buttonVariants } from '../../components/Button.jsx'
import './content.css'

const linkClass = 'font-medium text-primary underline decoration-primary/40 underline-offset-4 hover:decoration-primary focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-focus'
const pageClass = 'content-frame mx-auto w-full max-w-6xl px-5 py-12 sm:px-8 sm:py-16'

function LocalLink({ to, children, className = linkClass, ...props }) {
  return <a href={routeHref(to)} className={className} {...props}>{children}</a>
}

function PageIntro({ title, children }) {
  return (
    <header className="content-intro mb-10 max-w-[70ch] space-y-4">
      <h1 className="text-3xl tracking-tight sm:text-4xl">{title}</h1>
      {children && <div className="max-w-[66ch] text-lg leading-8 text-muted">{children}</div>}
    </header>
  )
}

function Notice({ children }) {
  return (
    <aside className="content-notice my-8 rounded-panel border border-border bg-subtle px-5 py-4 text-sm leading-6" role="note">
      {children}
    </aside>
  )
}

function ContentFrame({ children }) {
  return <div className={pageClass}>{children}</div>
}

function ThematicPage() {
  return (
    <ContentFrame>
      <PageIntro title="UU Tematik">
        Koleksi tematik membantu menemukan dokumen lintas jenis peraturan. Pengelompokan pada halaman ini adalah contoh dan tidak mengklaim cakupan lengkap.
      </PageIntro>
      <ul className="divide-y divide-border border-y border-border">
        {topics.map((topic) => (
          <li key={topic.id} className="grid gap-3 py-7 sm:grid-cols-[minmax(12rem,0.7fr)_1.3fr_auto] sm:items-start sm:gap-8">
            <div>
              <p className="mb-2 text-sm text-muted">{topic.count}</p>
              <h2 className="text-2xl tracking-tight">{topic.name}</h2>
            </div>
            <p className="max-w-[60ch] leading-7 text-muted">{topic.description}</p>
            <a className={`${linkClass} sm:whitespace-nowrap`} href={routeHref(['peraturan'], { topik: topic.name })}>
              Telusuri peraturan <span aria-hidden="true">→</span>
            </a>
          </li>
        ))}
      </ul>
      <Notice>Hubungan antara tema dan peraturan memerlukan telaah serta penyuntingan sebelum publikasi. Daftar ini tidak mewakili klasifikasi yang lengkap.</Notice>
    </ContentFrame>
  )
}

function ArticleListPage() {
  return (
    <ContentFrame>
      <PageIntro title="Artikel & catatan">
        Bacaan contoh tentang kebijakan pidana, cara menelusuri peraturan, dan praktik anotasi yang dapat diperiksa.
      </PageIntro>
      <Notice>Seluruh tulisan dalam prototipe ini merupakan materi editorial contoh, bukan pernyataan resmi atau nasihat hukum.</Notice>
      <ol className="content-article-list divide-y divide-border border-y border-border">
        {articles.map((article) => (
          <li key={article.id} className="py-7 sm:py-9">
            <article className="content-article-row grid gap-4 sm:grid-cols-[12rem_1fr] sm:gap-8">
              <p className="flex flex-wrap gap-x-2 text-sm leading-6 text-muted sm:block">
                <span>{article.category}</span><span className="hidden sm:inline" aria-hidden="true">·</span><time>{article.date}</time>
              </p>
              <div className="max-w-[70ch]">
                <h2 className="text-2xl tracking-tight sm:text-3xl">
                  <LocalLink to={['artikel', article.id]}>{article.title}</LocalLink>
                </h2>
                <p className="mt-3 leading-7 text-muted">{article.dek}</p>
                <p className="mt-3 text-sm text-muted">{article.author}</p>
              </div>
            </article>
          </li>
        ))}
      </ol>
    </ContentFrame>
  )
}

function ArticleDetailPage({ id }) {
  const article = articles.find((item) => item.id === id)
  if (!article) return <NotFoundPage title="Artikel tidak ditemukan" />

  return (
    <ContentFrame>
      <p className="mb-8"><LocalLink to={['artikel']}>← Kembali ke semua artikel</LocalLink></p>
      <article className="mx-auto max-w-[70ch]">
        <p className="mb-4 text-sm text-muted">{article.category} · {article.date}</p>
        <h1 className="text-3xl tracking-tight sm:text-4xl">{article.title}</h1>
        <p className="mt-5 text-xl leading-8 text-muted">{article.dek}</p>
        <p className="mt-5 text-sm text-muted">Oleh {article.author}</p>
        <Notice>Materi editorial contoh untuk prototipe. Tidak mewakili pernyataan resmi organisasi mana pun dan bukan nasihat hukum.</Notice>
        <div className="space-y-6 text-base leading-8">
          {article.body.map((paragraph, index) => <p key={`${article.id}-${index}`}>{paragraph}</p>)}
        </div>
        <p className="mt-10 border-t border-border pt-6"><LocalLink to={['artikel']}>Lihat bacaan lainnya →</LocalLink></p>
      </article>
    </ContentFrame>
  )
}

function ReportsPage() {
  return (
    <ContentFrame>
      <PageIntro title="Laporan dan metode">
        Contoh struktur dokumentasi untuk laporan, metode, serta koleksi data Pusat Informasi Pidana.
      </PageIntro>
      <Notice>Dokumen dan keterangan di bawah ini adalah ilustrasi. Halaman ini tidak menyajikan statistik kriminalitas atau temuan penelitian aktual.</Notice>
      <ol className="divide-y divide-border border-y border-border">
        {reports.map((report, index) => (
          <li key={report.title} className="grid gap-3 py-7 sm:grid-cols-[3rem_1fr_auto] sm:items-start sm:gap-6">
            <span className="text-sm tabular-nums text-muted">{String(index + 1).padStart(2, '0')}</span>
            <article className="max-w-[70ch]">
              <p className="text-sm text-muted">{report.type} · {report.year}</p>
              <h2 className="mt-2 text-2xl tracking-tight">{report.title}</h2>
              <p className="mt-3 leading-7 text-muted">{report.description}</p>
            </article>
            <LocalLink to={['data']} className={`${linkClass} sm:whitespace-nowrap`}>Baca konteks data →</LocalLink>
          </li>
        ))}
      </ol>
      <section className="mt-12 max-w-[70ch] space-y-4" aria-labelledby="report-method-heading">
        <h2 id="report-method-heading" className="text-2xl">Catatan tentang data contoh</h2>
        <p className="leading-7 text-muted">Prototipe ini tidak memuat statistik tindak pidana yang dapat diperlakukan sebagai temuan. Dokumentasi produk perlu menjelaskan sumber, rentang waktu, kriteria klasifikasi, proses validasi, batasan, dan tanggal pembaruan.</p>
        <LocalLink to={['panduan']}>Baca panduan kesiapan prototipe →</LocalLink>
      </section>
    </ContentFrame>
  )
}

function AboutPage() {
  return (
    <ContentFrame>
      <PageIntro title="Informasi hukum yang dapat ditelusuri.">
        Pusat Informasi Pidana dirancang sebagai ruang untuk menghubungkan peraturan, data tindak pidana, dan pembacaan kritis atas kebijakan pidana di Indonesia.
      </PageIntro>
      <Notice>Prototipe independen untuk demonstrasi tender. Bukan situs resmi, bukan publikasi resmi, dan bukan nasihat hukum.</Notice>
      <article className="max-w-[70ch] space-y-8 leading-7">
        <section aria-labelledby="about-purpose">
          <h2 id="about-purpose" className="mb-3 text-2xl">Tujuan</h2>
          <p className="text-muted">Ruang informasi dapat membantu peneliti, praktisi, masyarakat, dan pembentuk kebijakan menemukan sumber serta memahami konteks. Informasi perlu disajikan dengan atribusi, batasan, dan jalur verifikasi yang jelas.</p>
        </section>
        <section aria-labelledby="about-demo">
          <h2 id="about-demo" className="mb-3 text-2xl">Cara membaca demo</h2>
          <p className="text-muted">Metadata KUHP dan KUHAP menaut ke katalog peraturan. Ringkasan, struktur baca, artikel, status tambahan, anotasi, dan laporan pada prototipe merupakan sampel editorial; isinya tidak diklaim sebagai teks atau analisis resmi.</p>
        </section>
        <section aria-labelledby="about-principles">
          <h2 id="about-principles" className="mb-3 text-2xl">Prinsip yang dituju</h2>
          <ul className="list-disc space-y-2 pl-6 text-muted">
            <li>Sumber primer dan riwayat yang dapat ditelusuri.</li>
            <li>Pemisahan teks peraturan dari penjelasan dan anotasi.</li>
            <li>Transparansi penulis, editor, pembaruan, dan keterbatasan.</li>
            <li>Desain yang dapat diakses dari berbagai perangkat.</li>
          </ul>
        </section>
        <section aria-labelledby="about-identity">
          <h2 id="about-identity" className="mb-3 text-2xl">Identitas proyek</h2>
          <p className="text-muted">“Pusat Informasi Pidana” adalah nama kerja prototipe. Nama final, pengelola, kebijakan redaksi, dan kontak resmi perlu ditetapkan oleh pemilik proyek.</p>
        </section>
      </article>
    </ContentFrame>
  )
}

const milestones = [
  { period: 'Januari–Februari', name: 'UX dan desain', body: 'Menyusun alur, struktur informasi, dan rancangan antarmuka bersama kebutuhan pengguna.', try: 'Jelajahi halaman KUHP dan KUHAP', to: ['kuhp'], evidence: 'Produksi: telaah alur dan aksesibilitas; demo ini bukan bukti persetujuan desain.' },
  { period: 'Januari–April', name: 'Input Data Pidana lama', body: 'TEAM mengembangkan dan menyesuaikan backend input yang sudah ada pada Januari–April. Setelah data diterima pada akhir April, ICJR mulai memasukkan data pada Mei.', try: 'Lihat contoh Data Pidana', to: ['data'], evidence: 'Produksi: uji formulir input dan rekonsiliasi hasil terhadap data yang disepakati; data pada demo adalah contoh.' },
  { period: 'Februari–Oktober', name: 'Konversi dan CMS', body: 'Pekerjaan konversi dan CMS berjalan bertahap; CMS direncanakan operasional pada Oktober.', try: 'Lihat panduan prototipe', to: ['panduan'], evidence: 'Produksi: bandingkan hasil konversi PDF semantik; uji draf/terbit dan pastikan draf tidak bocor ke publik.' },
  { period: 'Maret–November', name: 'Portal publik', body: 'Portal publik dikembangkan bertahap hingga November: pencarian, bacaan, tematik, peraturan, artikel, dan laporan.', try: 'Jelajahi UU Tematik', to: ['tematik'], evidence: 'Produksi: pemeriksaan antarmuka dan audit aksesibilitas WCAG 2.2 AA.' },
  { period: 'Mei–Juli', name: 'Subsite sampel Data Pidana', body: 'Subsite sampel direncanakan pada Mei–Juli, setelah ICJR mulai memasukkan data pada Mei.', try: 'Lihat contoh Data Pidana', to: ['data'], evidence: 'Produksi: rekonsiliasi grafik, tabel, dan unduhan terhadap fixture data yang disepakati; contoh demo belum diverifikasi sebagai data produksi.' },
  { period: 'Juni–Oktober', name: 'Integrasi', body: 'Integrasi antarkomponen direncanakan berlangsung Juni–Oktober di staging atau lingkungan uji terisolasi yang disetujui.', try: 'Baca panduan demo', to: ['panduan'], evidence: 'Rencana uji: lakukan integrasi di staging/lingkungan uji terisolasi yang disetujui; bukan pengujian langsung pada produksi.' },
  { period: 'November', name: 'UAT dengan data nyata', body: 'UAT dengan data nyata dijadwalkan pada November, sesudah integrasi di staging atau lingkungan uji terisolasi.', try: 'Telusuri halaman tematik', to: ['tematik'], evidence: 'UAT terencana: verifikasi data nyata di lingkungan yang disetujui; demo ini hanya memakai contoh.' },
  { period: 'November–Desember', name: 'Dokumentasi, pelatihan, dan serah terima', body: 'Dokumentasi dan dua sesi pelatihan direncanakan pada November–Desember. Serah terima dijadwalkan pada Desember; peluncuran publik awal 2028.', try: 'Buka panduan demo', to: ['panduan'], evidence: 'Produksi: lakukan uji pemulihan cadangan dan catat hasil serah terima. Garansi perbaikan bug gratis enam bulan sejak BAST.' },
]

function SchedulePage() {
  return (
    <ContentFrame>
      <PageIntro title="Jadwal pelaksanaan">
        Rencana 2027, bukan status penyelesaian. Jadwal ini merangkum rentang kerja, rencana uji, dan jalur yang dapat dicoba dalam demo.
      </PageIntro>
      <Notice><strong>Rencana, bukan status.</strong> Ini adalah demo navigasi dengan konten rencana. Pengujian produksi—termasuk verifikasi PDF sampel, perlindungan draf, audit WCAG 2.2 AA, dan uji pemulihan cadangan—belum dinyatakan telah dilakukan.</Notice>
      <section aria-labelledby="schedule-heading">
        <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
          <h2 id="schedule-heading" className="text-2xl">Dari rancangan menuju serah terima</h2>
          <span className="text-sm text-muted">2027 → awal 2028</span>
        </div>
        <ol className="divide-y divide-border border-y border-border">
          {milestones.map((item, index) => (
            <li key={item.name} className="grid gap-3 py-7 sm:grid-cols-[4rem_13rem_1fr] sm:gap-6">
              <span className="text-sm tabular-nums text-muted">{String(index + 1).padStart(2, '0')}</span>
              <div>
                <p className="mb-2 text-sm text-muted">{item.period}</p>
                <h3 className="text-xl">{item.name}</h3>
              </div>
              <div className="max-w-[70ch] space-y-3 leading-7">
                <p>{item.body}</p>
                <p className="text-sm text-muted"><strong>Contoh uji/bukti:</strong> {item.evidence}</p>
                <LocalLink to={item.to}>{item.try} →</LocalLink>
              </div>
            </li>
          ))}
        </ol>
      </section>
      <section className="mt-12 max-w-[70ch] space-y-4" aria-labelledby="schedule-after">
        <h2 id="schedule-after" className="text-2xl">Peluncuran dan garansi</h2>
        <p className="leading-7 text-muted">Peluncuran publik direncanakan pada awal 2028. Garansi perbaikan bug gratis berlangsung enam bulan sejak BAST. Tanggal tersebut adalah rencana, bukan konfirmasi pelaksanaan.</p>
        <a className={buttonVariants({ variant: 'primary' })} href={routeHref(['panduan'])}>Lihat panduan demo</a>
      </section>
    </ContentFrame>
  )
}

function GuidePage() {
  const items = [
    { title: 'UU Tematik', description: 'Jelajahi contoh koleksi isu dan lanjutkan ke filter peraturan terkait.', to: ['tematik'] },
    { title: 'Artikel & catatan', description: 'Buka materi editorial contoh dan periksa label serta atribusinya.', to: ['artikel'] },
    { title: 'Laporan dan metode', description: 'Baca batas data contoh dan struktur dokumentasi yang diperagakan.', to: ['laporan'] },
    { title: 'Metadata dan sumber', description: 'Buka metadata KUHP, lalu ikuti tautan katalog resmi yang tersedia.', to: ['peraturan', 'uu-1-2023'] },
    { title: 'Baca terstruktur', description: 'Lihat contoh navigasi dokumen dan materi yang belum diverifikasi.', to: ['kuhp'] },
    { title: 'Data Pidana', description: 'Lihat data contoh; hasil dan visualisasi demo tidak mewakili statistik aktual.', to: ['data'] },
    { title: 'Aksesibilitas', description: 'Baca target aksesibilitas dan hal yang masih memerlukan pengujian.', to: ['aksesibilitas'] },
  ]

  return (
    <ContentFrame>
      <PageIntro title="Panduan demo">
        Ikuti jalur ini untuk meninjau pengalaman publik dan mengenali batas prototipe.
      </PageIntro>
      <Notice>Seluruh jalur ini memperagakan pengalaman prototipe. Status hukum, data, teks, dan hasil editorial perlu diverifikasi sebelum digunakan di luar demo.</Notice>
      <ol className="divide-y divide-border border-y border-border">
        {items.map((item, index) => (
          <li key={item.title} className="grid gap-3 py-5 sm:grid-cols-[3rem_1fr_auto] sm:items-baseline sm:gap-6">
            <span className="text-sm tabular-nums text-muted">{String(index + 1).padStart(2, '0')}</span>
            <div className="max-w-[65ch]">
              <h2 className="text-xl">{item.title}</h2>
              <p className="mt-2 leading-7 text-muted">{item.description}</p>
            </div>
            <LocalLink to={item.to} className={`${linkClass} sm:whitespace-nowrap`}>Coba jalur →</LocalLink>
          </li>
        ))}
      </ol>
      <section className="mt-12 max-w-[70ch] space-y-4" aria-labelledby="guide-readiness">
        <h2 id="guide-readiness" className="text-2xl">Batas kesiapan produksi</h2>
        <ul className="list-disc space-y-2 pl-6 leading-7 text-muted">
          <li>Autentikasi, otorisasi, keamanan, log audit, pencadangan, dan pemulihan.</li>
          <li>Integrasi API dan database untuk Data Pidana dan pengelolaan peraturan.</li>
          <li>Dokumen autentik, konversi tervalidasi, status dan riwayat yang bersumber.</li>
          <li>Dataset nyata, metodologi final, dan laporan yang disunting serta diberi atribusi.</li>
          <li>Audit aksesibilitas, privasi, keamanan, kinerja, dan pengujian integrasi.</li>
          <li>Alur editorial, persetujuan publikasi, kebijakan koreksi, dan pemeliharaan.</li>
        </ul>
      </section>
    </ContentFrame>
  )
}

function AccessibilityPage() {
  return (
    <ContentFrame>
      <PageIntro title="Pernyataan aksesibilitas">
        Kami menargetkan pengalaman yang dapat digunakan oleh sebanyak mungkin orang. Halaman ini mencatat sasaran prototipe, bukan sertifikasi atau klaim kepatuhan.
      </PageIntro>
      <Notice>Prototipe belum diaudit terhadap WCAG 2.2 AA. Pernyataan ini bukan klaim kesesuaian.</Notice>
      <article className="max-w-[70ch] space-y-8 leading-7">
        <section aria-labelledby="access-target">
          <h2 id="access-target" className="mb-3 text-2xl">Target</h2>
          <p className="text-muted">Prototipe menyediakan pengaturan ukuran teks dan kontras tinggi yang tersimpan di perangkat, termasuk tindakan untuk mengembalikan pengaturan awal. Alur juga ditujukan untuk penggunaan melalui keyboard, pembaca layar, pembesaran, perangkat seluler, dan preferensi gerak yang dikurangi.</p>
        </section>
        <section aria-labelledby="access-review">
          <h2 id="access-review" className="mb-3 text-2xl">Hal yang perlu diuji</h2>
          <p className="text-muted">Pemeriksaan lengkap masih perlu mencakup kontras semua keadaan, pembesaran hingga 200%, reflow, pembaca layar, urutan fokus, navigasi sentuh, serta tinjauan dengan pengguna penyandang disabilitas. Hasilnya perlu dicatat sebelum membuat klaim kesesuaian.</p>
        </section>
        <section aria-labelledby="access-contact">
          <h2 id="access-contact" className="mb-3 text-2xl">Masukan</h2>
          <p className="text-muted">Saluran kontak aksesibilitas resmi belum dikonfigurasi untuk prototipe ini. Pemilik proyek perlu menyediakan kanal pelaporan kendala dan proses tindak lanjut sebelum peluncuran.</p>
        </section>
      </article>
      <p className="mt-10"><LocalLink to={['panduan']}>Buka daftar kesiapan prototipe →</LocalLink></p>
    </ContentFrame>
  )
}

function NotFoundPage({ title = 'Halaman tidak ditemukan' }) {
  return (
    <ContentFrame>
      <PageIntro title={title}>Tautan ini belum tersedia. Kembali ke daftar untuk melanjutkan.</PageIntro>
      <LocalLink to={['artikel']}>Lihat semua artikel →</LocalLink>
    </ContentFrame>
  )
}

export function ContentPage({ route }) {
  const path = Array.isArray(route?.path) ? route.path : []
  const section = path[0]
  const id = path[1]

  switch (section) {
    case 'tematik': return <ThematicPage />
    case 'artikel': return id ? <ArticleDetailPage id={id} /> : <ArticleListPage />
    case 'laporan': return <ReportsPage />
    case 'tentang': return <AboutPage />
    case 'panduan': return <GuidePage />
    case 'jadwal': return <SchedulePage />
    case 'aksesibilitas': return <AccessibilityPage />
    default: return <NotFoundPage />
  }
}
