const title = 'Jadwal pelaksanaan';

const milestones = [
	{
		period: 'Januari–Februari',
		name: 'UX dan desain',
		body: 'Menyusun alur, struktur informasi, dan rancangan antarmuka bersama kebutuhan pengguna.',
		try: 'Jelajahi halaman KUHP dan KUHAP',
		href: '#/kuhp',
		evidence: 'Produksi: telaah alur dan aksesibilitas; demo ini bukan bukti persetujuan desain.',
	},
	{
		period: 'Januari–April',
		name: 'Input Data Pidana lama',
		body: 'TEAM mengembangkan dan menyesuaikan backend input yang sudah ada pada Januari–April. Setelah data diterima pada akhir April, ICJR mulai memasukkan data pada Mei.',
		try: 'Lihat contoh pengelolaan data',
		href: '#/cms/data',
		evidence: 'Produksi: uji formulir input dan rekonsiliasi hasil terhadap data yang disepakati; data pada demo adalah contoh.',
	},
	{
		period: 'Februari–Oktober',
		name: 'Konversi dan CMS',
		body: 'Pekerjaan konversi dan CMS berjalan bertahap; CMS direncanakan operasional pada Oktober.',
		try: 'Buka alur konversi',
		href: '#/cms/konversi',
		evidence: 'Produksi: bandingkan hasil konversi PDF semantik; uji draf/terbit dan pastikan draf tidak bocor ke publik.',
	},
	{
		period: 'Maret–November',
		name: 'Portal publik',
		body: 'Portal publik dikembangkan bertahap hingga November: pencarian, bacaan, tematik, peraturan, artikel, dan laporan.',
		try: 'Coba pencarian peraturan',
		href: '#/peraturan',
		evidence: 'Produksi: pemeriksaan antarmuka dan audit aksesibilitas WCAG 2.2 AA.',
	},
	{
		period: 'Mei–Juli',
		name: 'Subsite sampel Data Pidana',
		body: 'Subsite sampel direncanakan pada Mei–Juli, setelah ICJR mulai memasukkan data pada Mei.',
		try: 'Lihat contoh Data Pidana',
		href: '#/data/warehouse',
		evidence: 'Produksi: rekonsiliasi grafik, tabel, dan unduhan terhadap fixture data yang disepakati; contoh demo belum diverifikasi sebagai data produksi.',
	},
	{
		period: 'Juni–Oktober',
		name: 'Integrasi',
		body: 'Integrasi antarkomponen direncanakan berlangsung Juni–Oktober di staging atau lingkungan uji terisolasi yang disetujui.',
		try: 'Lihat panduan demo',
		href: '#/panduan',
		evidence: 'Rencana uji: lakukan integrasi di staging/lingkungan uji terisolasi yang disetujui; bukan pengujian langsung pada produksi.',
	},
	{
		period: 'November',
		name: 'UAT dengan data nyata',
		body: 'UAT dengan data nyata dijadwalkan pada November, sesudah integrasi di staging atau lingkungan uji terisolasi.',
		try: 'Telusuri halaman publik',
		href: '#/tematik',
		evidence: 'UAT terencana: verifikasi data nyata di lingkungan yang disetujui; demo ini hanya memakai contoh.',
	},
	{
		period: 'November–Desember',
		name: 'Dokumentasi, pelatihan, dan serah terima',
		body: 'Dokumentasi dan dua sesi pelatihan direncanakan pada November–Desember. Serah terima dijadwalkan pada Desember; peluncuran publik awal 2028.',
		try: 'Buka panduan',
		href: '#/panduan',
		evidence: 'Produksi: lakukan uji pemulihan cadangan dan catat hasil serah terima. Garansi perbaikan bug gratis enam bulan sejak BAST.',
	},
];

const stripMap = [
	{ match: (p) => p[0] === 'cms' && p[1] === 'data', text: 'Backend input dikembangkan/disesuaikan Jan–Apr; ICJR mulai input Mei. Rencana uji: formulir dan rekonsiliasi data.', href: '#/jadwal' },
	{ match: (p) => p[0] === 'cms', text: 'CMS · Feb–Okt; operasional direncanakan Oktober. Rencana uji: PDF semantik serta alur draf/terbit.', href: '#/jadwal' },
	{ match: (p) => p[0] === 'data', text: 'Subsite sampel Mei–Jul. Rencana uji: grafik, tabel, dan CSV cocok dengan fixture; integrasi Jun–Okt, UAT data nyata Nov.', href: '#/jadwal' },
	{ match: (p) => ['kuhp', 'kuhap', 'baca'].includes(p[0]), text: 'Portal publik · Mar–Nov. Rencana uji pembaca: jangkar, versi, sumber, dan catatan saling cocok.', href: '#/jadwal' },
	{ match: (p) => p[0] === 'peraturan', text: 'Portal publik · Mar–Nov. Rencana uji pencarian: filter gabungan dan metadata cocok.', href: '#/jadwal' },
	{ match: (p) => ['tematik', 'artikel', 'laporan'].includes(p[0]), text: 'Portal publik · Mar–Nov; verifikasi integrasi data nyata Nov.', href: '#/jadwal' },
];

export function renderSchedule(route) {
	const cards = milestones.map((item, index) => `
		<li class="schedule-item">
			<div class="schedule-marker" aria-hidden="true">${String(index + 1).padStart(2, '0')}</div>
			<div class="schedule-card surface">
				<p class="eyebrow">${item.period}</p>
				<h2>${item.name}</h2>
				<p>${item.body}</p>
				<p class="schedule-evidence"><strong>Contoh uji/bukti produksi:</strong> ${item.evidence}</p>
				<a class="btn" href="${item.href}">${item.try} <span aria-hidden="true">→</span></a>
			</div>
		</li>`).join('');

	return {
		title,
		html: `<div class="container schedule-page">
			<header class="schedule-intro">
				<p class="eyebrow">Rencana 2027, bukan status penyelesaian</p>
				<h1>${title}</h1>
				<p class="schedule-lede">Jadwal ini merangkum rencana kerja agar mudah dibaca: apa yang direncanakan, kapan rentangnya, dan contoh bagaimana hasilnya kelak diuji. Ini bukan laporan progres, jaminan tanggal, atau bukti pekerjaan telah selesai.</p>
				<div class="notice" role="note"><strong>Rencana, bukan status.</strong> Halaman ini adalah demo navigasi dengan konten contoh. Pengujian produksi—termasuk verifikasi PDF sampel, perlindungan draf, audit WCAG 2.2 AA, dan uji pemulihan cadangan—belum dinyatakan telah dilakukan.</div>
			</header>
			<section class="schedule-section" aria-labelledby="schedule-heading">
				<div class="section-head"><div><p class="eyebrow">Rentang utama</p><h2 id="schedule-heading">Dari rancangan menuju serah terima</h2></div><span class="tag">2027 → awal 2028</span></div>
				<ol class="schedule-timeline">${cards}</ol>
			</section>
			<section class="schedule-footer surface"><p class="eyebrow">Sesudah serah terima</p><h2>Peluncuran dan garansi</h2><p>Peluncuran publik direncanakan pada awal 2028. Garansi perbaikan bug gratis berlangsung enam bulan sejak BAST. Tanggal tersebut adalah rencana, bukan konfirmasi pelaksanaan.</p><a class="btn primary" href="#/panduan">Lihat panduan demo</a></section>
		</div>`,
	};
}

export function renderScheduleStrip(route) {
	const path = Array.isArray(route?.path) ? route.path : [];
	if (!path.length || path[0] === 'jadwal' || path[0] === 'info') return '';
	const item = stripMap.find((entry) => entry.match(path));
	if (!item) return '';
	return `<aside class="schedule-strip" aria-label="Konteks jadwal"><span class="schedule-strip-label">Dalam rencana kerja</span><span>${item.text}</span><a href="${item.href}">Lihat jadwal <span aria-hidden="true">→</span></a></aside>`;
}
