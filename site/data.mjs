import { readDataEntries } from './data-store.mjs';

const nav = [['warehouse', 'Data warehouse'], ['berlaku', 'Tindak pidana berlaku'], ['dataset', 'Dataset'], ['metode', 'Metode'], ['laporan', 'Laporan'], ['tentang', 'Tentang']];
const esc = (value) => String(value ?? '').replace(/[&<>"']/g, (char) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char]);
const routeFor = (slug) => `#/data/${slug}`;
const link = (slug, text, cls = '') => `<a class="${cls}" href="${routeFor(slug)}">${text}</a>`;
const all = () => readDataEntries();
const filters = (query) => ({ from: query?.get('dari') || '', to: query?.get('sampai') || '', kind: query?.get('jenis') || '', status: query?.get('status') || '', category: query?.get('kategori') || '' });
function filtered(data, f) { return data.filter((d) => (!f.from || d.year >= Number(f.from)) && (!f.to || d.year <= Number(f.to)) && (!f.kind || d.kind === f.kind) && (!f.status || d.status === f.status) && (!f.category || d.category === f.category)); }
function table(rows, caption = 'Daftar data simulasi') {
 return `<div class="dp-table-wrap" tabindex="0" role="region" aria-label="Tabel data; geser mendatar bila diperlukan"><table class="dp-table"><caption>${esc(caption)}</caption><thead><tr><th scope="col">Tahun</th><th scope="col">Jenis PUU</th><th scope="col">Kategori</th><th scope="col">Contoh perbuatan</th><th scope="col">Status</th><th scope="col">Ancaman simulasi</th></tr></thead><tbody>${rows.length ? rows.map((d) => `<tr><td>${d.year}</td><td>${esc(d.kind)}</td><td>${esc(d.category)}</td><td>${esc(d.title)} <span class="dp-id">${esc(d.id)}</span></td><td>${esc(d.status)}</td><td>${esc(d.sanction)}</td></tr>`).join('') : '<tr><td colspan="6">Tidak ada data untuk kombinasi filter ini.</td></tr>'}</tbody></table></div>`;
}
function heading(kicker, title, intro) { return `<header class="dp-page-head"><p class="eyebrow">${kicker}</p><h1>${title}</h1><p>${intro}</p></header>`; }
function downloadButton() { return '<button class="btn primary" type="button" data-download>Unduh CSV <span aria-hidden="true">↓</span></button>'; }
function warehouse(query) {
 const f = filters(query), rows = filtered(all(), f), years = [...new Set(rows.map((r) => r.year))].sort((a,b)=>a-b);
 const counts = years.map((year) => [year, rows.filter((r) => r.year === year).length]);
 const max = Math.max(1, ...counts.map((item) => item[1]));
 const chart = `<div class="dp-chart" role="img" aria-label="Diagram batang jumlah contoh simulasi berdasarkan tahun; rincian tersedia pada tabel data di bawah."><div class="dp-bars">${counts.map(([year, count]) => `<div class="dp-bar-item"><span class="dp-bar-value">${count}</span><span class="dp-bar" style="--bar-height:${Math.max(8, count / max * 100)}%"></span><span class="dp-bar-year">${year}</span></div>`).join('') || '<p class="dp-empty">Tidak ada data untuk filter ini.</p>'}</div><p class="dp-chart-note">Jumlah contoh simulasi per tahun · unit: entri contoh</p></div>`;
 const cats = [...new Set(all().map((d) => d.category))].sort();
 return `${heading('DATA PIDANA / 01', 'Data warehouse', 'Jelajahi contoh pemetaan perbuatan pidana dalam peraturan menurut periode, jenis PUU, status, dan kategori.')}
 <div class="notice dp-notice"><strong>Data demonstrasi — bukan data resmi.</strong> Seluruh entri, jumlah, dan klasifikasi pada halaman ini bersifat simulasi; bukan hitungan perkara, bukan inventaris hukum tersertifikasi, dan tidak mewakili ICJR.</div>
 <form class="surface dp-filters" data-filters aria-label="Filter data warehouse"><div class="section-head"><div><p class="eyebrow">JELAJAHI DATA</p><h2>Saring kumpulan contoh</h2></div><button class="dp-reset" type="button" data-reset>Hapus filter</button></div><div class="dp-filter-grid">
 <label>Tahun dari<input type="number" name="dari" min="1945" max="2100" placeholder="1945" value="${esc(f.from)}"></label><label>Sampai tahun<input type="number" name="sampai" min="1945" max="2100" placeholder="2025" value="${esc(f.to)}"></label>
 <label>Jenis PUU<select name="jenis"><option value="">Semua jenis</option>${['UU','PP','Peraturan teknis'].map(x=>`<option ${f.kind===x?'selected':''}>${x}</option>`).join('')}</select></label>
 <label>Status simulasi<select name="status"><option value="">Semua status</option>${['Berlaku','Tidak berlaku'].map(x=>`<option ${f.status===x?'selected':''}>${x}</option>`).join('')}</select></label>
 <label>Kategori<select name="kategori"><option value="">Semua kategori</option>${cats.map(x=>`<option ${f.category===x?'selected':''}>${esc(x)}</option>`).join('')}</select></label><button class="btn primary dp-apply" type="submit">Terapkan filter</button></div></form>
 <section class="surface dp-results"><div class="section-head dp-result-head"><div><p class="eyebrow">RINGKASAN TERPILIH</p><h2>${rows.length.toLocaleString('id-ID')} <span>entri simulasi</span></h2><p class="dp-caption">${years.length ? `Periode data contoh ${years[0]}–${years.at(-1)}.` : 'Tak ada entri pada filter ini.'} Angka menunjukkan baris contoh, bukan jumlah kasus.</p></div>${downloadButton()}</div>${chart}<h3 class="dp-table-title">Data dalam tabel</h3><p class="dp-caption">Tabel ini memuat nilai yang sama dengan diagram dan dapat digunakan tanpa visual.</p>${table(rows, 'Contoh simulasi menurut tahun, jenis PUU, kategori, status, dan ancaman')}</section>
 <div class="dp-lower-links">${link('dataset','Lihat kamus data →')} ${link('metode','Baca batasan metode →')}</div>`;
}
function berlaku(query) {
 const f = filters(query), rows = filtered(all(), f);
 return `${heading('DATA PIDANA / 02','Tindak pidana berlaku','Katalog contoh yang berstatus “Berlaku” dalam data simulasi. Status ini hanya atribut contoh, bukan verifikasi keberlakuan hukum.')}
 <div class="notice dp-notice"><strong>Katalog sintetis.</strong> ID berawalan SIM dan uraian perbuatan dibuat untuk demonstrasi. Ini bukan daftar ketentuan pidana yang telah diverifikasi dan bukan hitungan kasus.</div>
 <form class="surface dp-filters" data-filters aria-label="Filter katalog"><div class="dp-filter-grid"><label>Periode dari<input type="number" name="dari" min="1945" max="2100" value="${esc(f.from)}" placeholder="1945"></label><label>Sampai<input type="number" name="sampai" min="1945" max="2100" value="${esc(f.to)}" placeholder="2025"></label><label>Jenis PUU<select name="jenis"><option value="">Semua jenis</option>${['UU','PP','Peraturan teknis'].map(x=>`<option ${f.kind===x?'selected':''}>${x}</option>`).join('')}</select></label><label>Kategori<select name="kategori"><option value="">Semua kategori</option>${[...new Set(all().map(d=>d.category))].map(x=>`<option ${f.category===x?'selected':''}>${esc(x)}</option>`).join('')}</select></label><button class="btn primary dp-apply" type="submit">Terapkan filter</button></div></form>
 <section class="surface dp-results"><div class="section-head"><div><p class="eyebrow">KATALOG SIMULASI</p><h2>${rows.length} contoh berstatus berlaku</h2></div>${downloadButton()}</div>${table(rows, 'Katalog perbuatan simulasi dengan status berlaku')}</section>`;
}
const contentPages = {
 metode: () => `${heading('DATA PIDANA / 04','Metode dan batasan','Cara membaca prototipe dan batas interpretasi data yang ditampilkan.')}
 <div class="dp-prose surface"><h2>Data untuk menguji pengalaman, bukan kesimpulan hukum</h2><p>Seluruh baris menggunakan ID sintetis berawalan <code>SIM-</code>. Nama perbuatan, kategori, tahun, jenis PUU, status, dan ancaman disusun secara fiktif untuk memperlihatkan bentuk katalog dan perilaku filter.</p><h3>Apa yang dihitung?</h3><p>Angka pada warehouse menghitung baris contoh yang lolos filter. Angka tersebut bukan jumlah perkara, tindak pidana aktual, undang-undang, maupun pasal yang telah divalidasi.</p><h3>Status dan rentang tahun</h3><p>“Berlaku” dan “Tidak berlaku” adalah label simulasi. Contoh tahun sejak 1945 dipakai untuk menguji cakupan filter historis, bukan klaim adanya inventaris lengkap sejak kemerdekaan.</p><h3>Untuk penggunaan riset</h3><p>Data riil memerlukan sumber primer, definisi unit analisis, pencatatan riwayat perubahan, verifikasi ahli, dan dokumentasi proses kurasi. Prototipe ini belum melakukan hal tersebut.</p></div>` ,
 laporan: () => `${heading('DATA PIDANA / 05','Laporan','Catatan dan publikasi terkait pengembangan basis data pidana.')}
 <section class="surface dp-report"><span class="tag">CATATAN PROTOTIPE</span><p class="eyebrow">EDISI 01 · DEMONSTRASI</p><h2>Membaca sebaran kriminalisasi: rancangan eksplorasi</h2><p>Halaman ini memperlihatkan pola penyajian laporan yang dapat dikembangkan ketika data tervalidasi tersedia. Tidak ada temuan empiris atau klaim substantif yang disajikan pada prototipe.</p><p class="dp-caption">Status: contoh editorial · data pendukung belum tersedia</p></section><section class="surface dp-report"><p class="eyebrow">DOKUMENTASI</p><h2>Catatan penggunaan data contoh</h2><p>Gunakan halaman <a href="#/data/metode">Metode</a> dan kamus Dataset untuk memahami batas interpretasi.</p></section>`,
 tentang: () => `${heading('DATA PIDANA / 06','Tentang Data Pidana','Sub-situs eksplorasi data dalam rancangan Pusat Informasi Pidana.')}
 <div class="dp-prose surface"><h2>Ruang untuk memahami kebijakan pidana</h2><p>Rancangan Data Pidana menyatukan eksplorasi tren, katalog perbuatan dalam peraturan, dataset unduhan, dan penjelasan metode. Tujuannya ialah membuat data lebih mudah dibaca, diperiksa, dan digunakan secara bertanggung jawab.</p><p>Prototipe statis ini menggunakan data fiktif dan tidak mengumpulkan data dari layanan eksternal. Identitas visual dan konten demonstrasi bukan publikasi resmi maupun pernyataan ICJR.</p><div class="notice dp-notice">Untuk mengelola konten rancangan, gunakan alur Add/Edit pada portal demo. Perubahan tersimpan hanya di browser ini.</div><a class="btn" href="#/studio">Kembali ke portal / Studio Desk</a></div>`
};
function dataset() {
 const fields = [['id','ID simulasi','Teks unik; contoh memakai awalan SIM-.'],['title','Nama contoh perbuatan','Uraian fiktif untuk demonstrasi.'],['year','Tahun','Bilangan 1945–2100; tahun simulasi.'],['kind','Jenis PUU','UU, PP, atau Peraturan teknis.'],['category','Kategori','Label tema contoh.'],['status','Status simulasi','Berlaku atau Tidak berlaku; bukan verifikasi hukum.'],['sanction','Ancaman simulasi','Uraian fiktif, bukan sanksi hukum aktual.'],['published','Publikasi lokal','Boolean; hanya true yang muncul pada tampilan publik.']];
 return `${heading('DATA PIDANA / 03','Dataset','Unduh data yang sedang ditampilkan beserta definisi setiap kolom.')}
 <div class="notice dp-notice"><strong>Unduhan berisi data simulasi.</strong> File dibuat langsung dari data yang tersedia di prototipe ini. Tidak ada permintaan ke API atau layanan eksternal.</div><section class="surface dp-download"><div><p class="eyebrow">FORMAT TERBUKA</p><h2>CSV · UTF-8</h2><p>Berisi ${all().length} baris contoh publik; termasuk data lokal yang telah ditandai terbit di browser ini.</p></div>${downloadButton()}</section>
 <section class="surface dp-results"><div class="section-head"><div><p class="eyebrow">REFERENSI STRUKTUR</p><h2>Kamus data</h2></div></div><div class="dp-table-wrap"><table class="dp-table"><caption>Nama dan arti kolom dalam file CSV</caption><thead><tr><th scope="col">Kolom</th><th scope="col">Label</th><th scope="col">Definisi / batasan</th></tr></thead><tbody>${fields.map(([a,b,c])=>`<tr><td><code>${a}</code></td><td>${b}</td><td>${c}</td></tr>`).join('')}</tbody></table></div><p class="dp-caption">Nilai lokal yang berstatus draft tidak disertakan dalam dataset publik.</p></section>`;
}
export function renderData(route) {
 const slug = route.path?.[1] || 'warehouse';
 const known = nav.some(([key]) => key === slug) ? slug : 'warehouse';
 const titles = { warehouse:'Data warehouse', berlaku:'Tindak pidana berlaku', dataset:'Dataset', metode:'Metode', laporan:'Laporan', tentang:'Tentang Data Pidana' };
 const active = nav.map(([key,label])=>`<a href="${routeFor(key)}" ${key===known?'aria-current="page"':''}>${label}</a>`).join('');
 const body = known === 'warehouse' ? warehouse(route.query) : known === 'berlaku' ? berlaku(route.query) : known === 'dataset' ? dataset() : contentPages[known]();
 return { title: titles[known], html: `<div class="dp-shell"><div class="dp-topline"><a href="#/studio" class="dp-back">← Portal Pusat Informasi Pidana</a><span class="dp-mark"><i aria-hidden="true"></i> DATA PIDANA <span>· DEMO</span></span></div><nav class="dp-nav" aria-label="Navigasi Data Pidana">${active}</nav><main class="dp-content">${body}</main><footer class="dp-footer"><span>Rancangan sub-situs · Data contoh fiktif</span><a href="#/studio">Kembali ke portal</a></footer></div>` };
}
function csvCell(value) { let text = String(value ?? ''); if (/^[\s]*[=+@\-]/.test(text)) text = `'${text}`; return `"${text.replace(/"/g, '""')}"`; }
function download(rows, filename = 'data-pidana-simulasi.csv') {
 const cols = ['id','title','year','kind','category','status','sanction','published'];
 const csv = '\uFEFF' + [cols, ...rows.map((r) => cols.map((k) => r[k] ?? ''))].map((row) => row.map(csvCell).join(',')).join('\r\n');
 const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' })); const a = document.createElement('a'); a.href = url; a.download = filename; a.click(); URL.revokeObjectURL(url);
}
export function bindData(root, route, { refresh, announce, navigate }) {
 if (typeof document !== 'undefined' && !document.querySelector('[data-data-pidana-styles]')) {
  const stylesheet = document.createElement('link'); stylesheet.rel = 'stylesheet'; stylesheet.href = new URL('./data.css', import.meta.url).href; stylesheet.dataset.dataPidanaStyles = ''; document.head.append(stylesheet);
 }
 root.querySelector('[data-filters]')?.addEventListener('submit', (event) => {
  event.preventDefault(); const form = event.currentTarget; const data = new FormData(form); const from = Number(data.get('dari') || 1945), to = Number(data.get('sampai') || 2100);
  if (from < 1945 || from > 2100 || to < 1945 || to > 2100 || from > to) { announce?.('Rentang tahun tidak valid. Gunakan 1945–2100 dan pastikan tahun awal tidak melewati tahun akhir.'); form.querySelector('[name=dari]')?.focus(); return; }
  const q = new URLSearchParams(); for (const key of ['dari','sampai','jenis','status','kategori']) if (data.get(key)) q.set(key, String(data.get(key)));
  const slug = route.path?.[1] === 'berlaku' ? 'berlaku' : 'warehouse'; navigate?.(`#/data/${slug}${q.size ? `?${q}` : ''}`);
 });
 root.querySelector('[data-reset]')?.addEventListener('click', () => navigate?.(`#/data/${route.path?.[1] || 'warehouse'}`));
 root.querySelectorAll('[data-download]').forEach((button) => button.addEventListener('click', () => {
  const slug = route.path?.[1] || 'warehouse'; const rows = slug === 'berlaku' ? all().filter((r) => r.status === 'Berlaku') : filtered(all(), filters(route.query));
  download(rows, slug === 'berlaku' ? 'katalog-berlaku-simulasi.csv' : 'data-pidana-simulasi.csv'); announce?.(`Unduhan CSV dibuat: ${rows.length} baris data simulasi.`);
 }));
}
