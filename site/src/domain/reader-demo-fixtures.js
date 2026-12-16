import { baseRules } from './fixtures.js';
const legacyUnits = baseRules.find(rule => rule.id === 'uu-1-2023').units;
// Clearly simulated reader content to demonstrate hierarchy and version navigation.
const leaf = (id, label, text) => ({ id, label, level: 'Pasal', text, explanation: 'Catatan penjelasan simulasi untuk antarmuka pembaca.', legal: 'Belum diverifikasi terhadap naskah resmi.', history: 'Perubahan ini hanya contoh demonstrasi.', annotationMetadata: { author: 'Tim demo', editor: 'Editor demo', updatedAt: '16 Desember 2026', references: ['Referensi simulasi'], comments: 'Anotasi contoh, bukan analisis hukum.', citation: 'Cantumkan sumber resmi dan versi yang diverifikasi.' } });
const pasal1 = leaf('pasal-1', 'Pasal 1 · Asas legalitas (simulasi)', 'Unit contoh untuk memperagakan navigasi pasal. Bukan kutipan naskah.');
const pasal2 = leaf('pasal-2', 'Pasal 2 · Ruang lingkup (simulasi)', 'Unit contoh tersedia pada versi awal simulasi.');
const pasal3 = leaf('pasal-3', 'Pasal 3 · Ketentuan lanjutan (simulasi)', 'Unit contoh ditambahkan pada revisi simulasi.');
const nested = (id, label, level, children) => ({ id, label, ...(legacyUnits.find(unit => unit.id === id) || {}), level, children });

export const readerDemo = {
  'uu-1-2023': {
    versions: [
      { id: 'awal', label: 'Versi awal · 2023 (simulasi)', date: '2023', simulated: true, note: 'Versi awal ilustratif; bukan reproduksi naskah resmi.' },
      { id: 'revisi-demo', label: 'Revisi · 2026 (simulasi)', date: '2026', simulated: true, note: 'Revisi simulasi mengubah unit tersedia. Bukan catatan perubahan hukum.' },
    ],
    trees: {
      awal: [nested('buku-i', 'Buku Kesatu · Ketentuan Umum', 'Buku', [nested('bab-i', 'Bab I · Ketentuan Umum', 'Bab', [nested('bagian-i', 'Bagian Kesatu · Asas', 'Bagian', [nested('paragraf-i', 'Paragraf 1 · Asas dasar', 'Paragraf', [{ ...pasal1, ...legacyUnits.find(unit => unit.id === 'pasal-1') }, { ...pasal2, ...legacyUnits.find(unit => unit.id === 'pasal-2') }])])])])],
      'revisi-demo': [nested('buku-i', 'Buku Kesatu · Ketentuan Umum', 'Buku', [nested('bab-i', 'Bab I · Ketentuan Umum', 'Bab', [nested('bagian-i', 'Bagian Kesatu · Asas', 'Bagian', [nested('paragraf-i', 'Paragraf 1 · Asas dasar', 'Paragraf', [pasal2, pasal3])])])])],
    },
  },
};
