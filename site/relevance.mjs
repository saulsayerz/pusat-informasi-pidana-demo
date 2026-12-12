// A browser-only sketch of the proposed research workflow. The weights below
// are illustrative topic tags, not an AI model or assertions about legal links.
const profiles = {
  'uu-1-2023': { short: 'KUHP', terms: { kuhp: 22, 'asas legalitas': 18, 'pasal 1': 6, 'pencemaran nama baik': 17, penghinaan: 10, 'kebebasan berekspresi': 5, pemidanaan: 8, 'hukum pidana': 7 } },
  'uu-40-1999': { short: 'UU Pers', terms: { 'pemberitaan pers': 8, pers: 4, jurnalistik: 8, 'kebebasan berekspresi': 4, 'hak jawab': 12 } },
  'uu-1-2026': { short: 'Penyesuaian', terms: { 'penyesuaian pidana': 24, 'kebebasan berekspresi': 7, 'asas legalitas': 7, kuhp: 5, pemidanaan: 6 } },
  'uu-14-2008': { short: 'UU KIP', terms: { 'keterbukaan informasi': 22, 'informasi publik': 14, kip: 16, 'kebebasan berekspresi': 4 } },
  'uu-20-2025': { short: 'KUHAP', terms: { kuhap: 22, 'hukum acara pidana': 16, 'hak tersangka': 15, penyidikan: 10, penahanan: 9, 'asas legalitas': 3 } },
  'uu-32-2009': { short: 'UU Lingkungan', terms: { 'lingkungan hidup': 14, 'pencemaran lingkungan': 9, 'pencemaran air': 9, limbah: 6, 'penegakan hukum lingkungan': 12 } },
  'pp-22-2021': { short: 'PP Lingkungan', terms: { 'lingkungan hidup': 9, limbah: 4, 'baku mutu': 9, amdal: 12 } },
};

const examples = [
  { id: 'ekspresi', label: 'Ekspresi & pers', query: 'Apa yang perlu saya baca tentang pencemaran nama baik, pemberitaan pers, dan kebebasan berekspresi?' },
  { id: 'lingkungan', label: 'Isu lingkungan', query: 'Peraturan mana yang bisa saya telusuri untuk isu limbah dan perlindungan lingkungan hidup?' },
  { id: 'acara', label: 'Hak tersangka', query: 'Di mana saya mulai menelusuri hak tersangka saat penyidikan dan penahanan?' },
  { id: 'pasal', label: 'KUHP · Pasal 1', query: 'Mulai dari KUHP Pasal 1 (contoh navigasi): telusuri topik asas legalitas.' },
];

const hubs = {
  1: [[537, 172]],
  2: [[169, 172], [551, 172]],
  3: [[160, 165], [537, 92], [558, 255]],
  4: [[163, 105], [552, 94], [554, 257], [153, 259]],
};

const esc = (text = '') => String(text).replace(/[&<>"']/g, char => (
  { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[char]
));
const normalize = text => String(text).normalize('NFKD').replace(/\p{M}/gu, '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
const number = index => String(index + 1).padStart(2, '0');
const code = rule => `${rule.kind === 'Peraturan Pemerintah' ? 'PP' : 'UU'} ${rule.number}/${rule.year}`;
const arrow = '<span aria-hidden="true">→</span>';

export function rankRelevance(query, catalog) {
  const cleaned = normalize(query);
  if (!cleaned) return [];
  const words = ` ${cleaned} `;
  const has = phrase => words.includes(` ${normalize(phrase)} `);
  return catalog.flatMap(rule => {
    if (!Object.hasOwn(profiles, rule.id) || rule.isSynthetic) return [];
    const profile = profiles[rule.id];
    let terms = Object.entries(profile.terms).filter(([phrase]) => has(phrase));
    if (has(code(rule))) terms = [[code(rule), 36], ...terms];
    if (!terms.length) return [];
    const score = terms.reduce((total, [, weight]) => total + weight, 0);
    const matched = terms.sort((a, b) => b[1] - a[1]).slice(0, 2).map(([phrase]) => phrase);
    return [{ rule, short: profile.short, score, matched }];
  }).sort((a, b) => b.score - a.score || a.rule.id.localeCompare(b.rule.id)).slice(0, 4);
}

const suggestedExample = route => examples.find(example => example.id === route.query.get('contoh')) || examples[0];
const reason = entry => `Kata kunci contoh yang cocok: ${entry.matched.map(term => `“${term}”`).join(', ')}.`;
const sources = (entry, safeSource) => {
  const link = safeSource(entry.rule.source);
  return `<a href="#/peraturan/${encodeURIComponent(entry.rule.id)}">Metadata ${arrow}</a>${link ? `<a href="${esc(link)}" target="_blank" rel="noopener">Sumber resmi <span aria-hidden="true">↗</span></a>` : ''}`;
};

function selectedDetail(results, selected, safeSource) {
  const entry = results[selected];
  if (!entry) return '';
  return `<div class="relevance-detail-title"><span class="relevance-detail-index" aria-hidden="true">${number(selected)}</span>
    <div><p class="relevance-small-label">SOROTAN · ${esc(code(entry.rule))}</p><h3>${esc(entry.rule.title)}</h3></div></div>
    <p>${esc(reason(entry))}</p><div class="relevance-links">${sources(entry, safeSource)}</div>`;
}

function graph(results) {
  const slots = hubs[results.length];
  const lines = slots.map(([x,y]) => `<line x1="360" y1="174" x2="${x}" y2="${y}"/>`).join('');
  const max = results[0].score;
  return `<div class="relevance-field" role="group" aria-label="Gelembung peraturan berdasarkan kecocokan dengan pertanyaan">
    <svg class="relevance-connectors" viewBox="0 0 720 348" preserveAspectRatio="none" aria-hidden="true" focusable="false">
      <ellipse cx="360" cy="174" rx="185" ry="113"/><ellipse cx="360" cy="174" rx="282" ry="151"/>${lines}
    </svg>
    <div class="relevance-origin" aria-hidden="true"><span>∷</span><small>TITIK AWAL</small><strong>Pertanyaan</strong></div>
    ${results.map((entry, index) => {
      const [x,y] = slots[index];
      const size = 88 + 66 * entry.score / max;
      return `<button class="relevance-node relevance-node-${index + 1}" type="button" data-relevance-node="${index}"
        style="--node-x:${x / 7.2}%;--node-y:${y / 3.48}%;--node-size:${size / 7.2}%"
        aria-label="${esc(`Sorot ${entry.rule.title}, peringkat ${index + 1}`)}" aria-pressed="${index === 0}">
        <span class="relevance-node-rank" aria-hidden="true">${number(index)}</span><strong>${esc(entry.short)}</strong><small>${esc(code(entry.rule))}</small>
      </button>`;
    }).join('')}
  </div>`;
}

function mapContent(results, safeSource) {
  if (!results.length) return `<div class="relevance-empty"><span class="eyebrow">Koleksi contoh</span><h3>Belum ada saran yang cocok</h3><p>Coba kata kunci yang lebih umum atau salah satu contoh. Hasil kosong tidak berarti tidak ada aturan yang relevan.</p></div>`;
  return `${graph(results)}<div class="relevance-legend"><span aria-hidden="true" class="relevance-scale"></span><span>Gelembung lebih besar = kecocokan lebih tinggi. Garis menuju pertanyaan, bukan relasi hukum.</span></div>
    <div class="relevance-detail" data-relevance-detail aria-live="polite">${selectedDetail(results, 0, safeSource)}</div>`;
}

function orderedResults(results, safeSource) {
  if (!results.length) return '';
  return `<section class="relevance-list surface" aria-labelledby="relevance-list-title">
    <header><span class="eyebrow">Alternatif peta</span><h2 id="relevance-list-title">Daftar rujukan terurut</h2></header>
    <ol>${results.map((entry, i) => `<li><span class="relevance-list-rank" aria-hidden="true">${number(i)}</span><div>
      <p class="relevance-small-label">${esc(code(entry.rule))}</p><h3>${esc(entry.rule.title)}</h3><p>${esc(reason(entry))}</p>
      <div class="relevance-links">${sources(entry, safeSource)}</div></div></li>`).join('')}</ol>
  </section>`;
}

function summary(results) {
  return results.length ? `${results.length} rujukan contoh ditemukan. Pilih gelembung untuk melihat sumbernya.` : 'Tidak ada saran dari koleksi contoh. Coba contoh pertanyaan lain.';
}

export function renderRelevance(route, catalog, safeSource) {
  const example = suggestedExample(route);
  const results = rankRelevance(example.query, catalog);
  return { title: 'Peta Relevansi PUU', html: `<div class="relevance-page container">
    <div class="relevance-demo-frame">
      <header class="relevance-heading">
        <div><p class="eyebrow">Lab penelusuran hukum <span aria-hidden="true"> / </span> Simulasi AI</p><h1>Peta Relevansi PUU</h1>
          <p>Mulai dari pertanyaan atau pasal, lalu lihat peraturan mana yang bisa dibaca lebih dulu.</p></div>
        <span class="relevance-badge"><span aria-hidden="true"></span> Konsep opsional</span>
      </header>
      <div class="relevance-grid">
        <section class="relevance-card surface relevance-assistant" aria-labelledby="relevance-asisten">
          <header class="relevance-asisten-head"><span class="relevance-asisten-icon" aria-hidden="true">✦</span>
            <div><h2 id="relevance-asisten">Asisten penelusuran</h2><p>Simulasi lokal · tanpa model AI</p></div></header>
          <form data-relevance-form>
            <label for="relevance-query">Pertanyaan atau topik</label>
            <textarea id="relevance-query" name="q" maxlength="240" rows="3" aria-describedby="relevance-privacy" required>${esc(example.query)}</textarea>
            <button class="btn primary relevance-submit" type="submit">Petakan peraturan ${arrow}</button>
            <p id="relevance-privacy">Masukkan topik umum saja. Isian tidak dikirim atau disimpan.</p>
          </form>
          <div class="relevance-examples" role="group" aria-label="Contoh pertanyaan dan pasal">
            <strong class="relevance-small-label">Coba contoh</strong>
            <div>${examples.map(item => `<button type="button" data-relevance-example="${item.id}" aria-pressed="${example.id === item.id}">${esc(item.label)}</button>`).join('')}</div>
          </div>
          <div class="relevance-message"><span class="relevance-small-label">Tanggapan simulasi</span><p data-relevance-summary>${esc(summary(results))}</p></div>
        </section>
        <section class="relevance-card surface relevance-map" aria-labelledby="relevance-map-title">
          <header class="relevance-map-head"><div><span class="eyebrow">Peta interaktif</span><h2 id="relevance-map-title">Peraturan terkait</h2></div><span class="relevance-count" data-relevance-count>${results.length} rujukan</span></header>
          <div data-relevance-map>${mapContent(results, safeSource)}</div>
        </section>
      </div>
    </div>
    <div data-relevance-list>${orderedResults(results, safeSource)}</div>
    <p class="notice relevance-warning"><strong>Batas simulasi:</strong> Peringkat dibuat dari kecocokan kata kunci pada katalog contoh, bukan dari model AI atau telaah hukum. Ukuran gelembung bukan ukuran kedudukan hukum. Periksa naskah, versi, dan relevansi pada sumber resmi.</p>
  </div>` };
}

export function bindRelevance(root, route, { announce }, catalog, safeSource) {
  const form = root.querySelector('[data-relevance-form]');
  const input = form.elements.q;
  const map = root.querySelector('[data-relevance-map]');
  const exampleButtons = [...root.querySelectorAll('[data-relevance-example]')];
  let results = rankRelevance(suggestedExample(route).query, catalog);

  function run(query, exampleId = '') {
    results = rankRelevance(query.slice(0, 240), catalog);
    map.innerHTML = mapContent(results, safeSource);
    root.querySelector('[data-relevance-list]').innerHTML = orderedResults(results, safeSource);
    root.querySelector('[data-relevance-count]').textContent = `${results.length} rujukan`;
    root.querySelector('[data-relevance-summary]').textContent = summary(results);
    exampleButtons.forEach(button => button.setAttribute('aria-pressed', String(button.dataset.relevanceExample === exampleId)));
    announce(summary(results));
  }

  form.addEventListener('submit', event => {
    event.preventDefault();
    run(input.value.trim());
  });
  input.addEventListener('input', () => exampleButtons.forEach(button => button.setAttribute('aria-pressed', 'false')));
  exampleButtons.forEach(button => button.addEventListener('click', () => {
    const example = examples.find(item => item.id === button.dataset.relevanceExample);
    input.value = example.query;
    run(example.query, example.id);
  }));
  map.addEventListener('click', event => {
    const button = event.target.closest('[data-relevance-node]');
    if (!button) return;
    map.querySelectorAll('[data-relevance-node]').forEach(node => node.setAttribute('aria-pressed', String(node === button)));
    map.querySelector('[data-relevance-detail]').innerHTML = selectedDetail(results, Number(button.dataset.relevanceNode), safeSource);
  });
}
