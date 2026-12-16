/** Browser-only studio publication state. Existing pip.cms.v1 data is kept in its original shape. */
export const PUBLICATION_STORAGE_KEY = 'pip.cms.v1';
const memory = { value: null };

function browserStorage() {
  try { return globalThis.localStorage || null; } catch { return null; }
}

function emptyState() {
  const now = new Date().toISOString();
  const sampleText = 'CONTOH FIKSI — BUKAN NASKAH RESMI\nBUKU KESATU\nPENGELOLAAN ARSIP (CONTOH)\n\nBAB I\nKETENTUAN SIMULASI\n\nBagian Kesatu\nContoh Struktur\n\nParagraf 1\nTeks Placeholder\n\nPasal 1\n[PLACEHOLDER FIKSI] Setiap ketentuan dalam naskah contoh ini hanya digunakan untuk mendemonstrasikan struktur editor dan bukan merupakan norma hukum.\n\nPasal 2\n[PLACEHOLDER FIKSI] Isi ini tidak menggambarkan peraturan perundang-undangan yang berlaku.';
  const unit = (id, label, text = '') => ({ id, label, text, explanation: '', legal: '', history: '', annotation: '' });
  return { role: 'Super Admin', docs: [{ id: 'contoh-editor', title: 'Peraturan Contoh Pengelolaan Arsip', kind: 'UU', number: 'CONTOH', year: 2026, topic: 'Contoh fiktif · bukan hukum berlaku', summary: 'Naskah fiktif untuk demonstrasi alur editorial; bukan dokumen atau ketentuan resmi.', source: 'Naskah fiktif buatan demo — bukan naskah resmi; tidak ada tautan sumber.', status: 'published', text: sampleText, units: [unit('buku-1', 'Buku Kesatu · Pengelolaan Arsip (Contoh)'), unit('bab-1', 'Bab I · Ketentuan Simulasi'), unit('bagian-1', 'Bagian Kesatu · Contoh Struktur'), unit('paragraf-1', 'Paragraf 1 · Teks Placeholder'), unit('pasal-1', 'Pasal 1', '[PLACEHOLDER FIKSI] Setiap ketentuan dalam naskah contoh ini hanya digunakan untuk mendemonstrasikan struktur editor dan bukan merupakan norma hukum.'), unit('pasal-2', 'Pasal 2', '[PLACEHOLDER FIKSI] Isi ini tidak menggambarkan peraturan perundang-undangan yang berlaku.')], updated: now }], activity: [{ text: 'Naskah fiktif contoh diterbitkan untuk demo', when: now, role: 'Super Admin' }], content: [{ title: 'Metode', kind: 'Halaman', status: 'draft' }, { title: 'Laporan pemetaan tindak pidana', kind: 'Laporan', status: 'draft' }, { title: 'Dataset contoh', kind: 'Dataset', status: 'draft' }, { title: 'Tentang Pusat Informasi Pidana', kind: 'About', status: 'draft' }] };
}

function isStudioState(value) {
  return value && typeof value === 'object' && Array.isArray(value.docs) && Array.isArray(value.activity);
}

export function loadPublicationState() {
  const storage = browserStorage();
  try {
    const raw = storage?.getItem(PUBLICATION_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (isStudioState(parsed)) {
        memory.value = parsed;
        return parsed;
      }
    }
  } catch { /* Fall back to the in-memory demo state if storage is unavailable or malformed. */ }
  if (!memory.value) memory.value = emptyState();
  return memory.value;
}

/** Persist the supplied legacy-compatible studio state without dropping unknown fields. */
export function savePublicationState(state) {
  if (!isStudioState(state)) throw new TypeError('Data publikasi lokal tidak valid.');
  memory.value = state;
  try { browserStorage()?.setItem(PUBLICATION_STORAGE_KEY, JSON.stringify(state)); } catch { /* Browser storage can be disabled. */ }
  return state;
}

export function getPublishedRules() {
  const state = loadPublicationState();
  // Legacy CMS format stores all records in `docs`, with publication represented by status.
  const docs = state.docs.filter((doc) => doc && doc.status === 'published');
  // Read legacy alternate collections too, while preserving the actual stored object.
  const alternates = [state.publishedRules, state.rules].filter(Array.isArray).flat()
    .filter((rule) => rule && (rule.published === true || rule.status === 'published'));
  const seen = new Set();
  return [...docs, ...alternates].filter((rule) => {
    if (!rule.id || !rule.title || seen.has(rule.id)) return false;
    seen.add(rule.id);
    return true;
  }).map((rule) => ({
    id: rule.id, title: rule.title, kind: rule.kind, number: rule.number, year: Number(rule.year),
    topic: rule.topic, summary: rule.summary, source: rule.source, units: Array.isArray(rule.units) ? rule.units : [],
    publishedAt: rule.publishedAt || rule.updated,
    ...(Array.isArray(rule.hierarchy) ? { hierarchy: rule.hierarchy } : {}),
    ...(Array.isArray(rule.versions) ? { versions: rule.versions } : {}),
  }));
}

/** Reset only the studio publication key; other local demo data remains intact. */
export function resetPublicationState() {
  memory.value = null;
  try { browserStorage()?.removeItem(PUBLICATION_STORAGE_KEY); } catch { /* ignore unavailable storage */ }
}
