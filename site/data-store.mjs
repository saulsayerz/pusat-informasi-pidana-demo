const KEY = 'pip-demo-data-entries-v1';
const examples = [
  { id: 'SIM-1945-001', title: 'Perbuatan simulasi terhadap ketertiban umum', year: 1945, kind: 'UU', category: 'Ketertiban umum', status: 'Berlaku', sanction: 'Pidana simulasi: denda', published: true },
  { id: 'SIM-1960-002', title: 'Pelanggaran simulasi tata kelola barang', year: 1960, kind: 'UU', category: 'Ekonomi', status: 'Tidak berlaku', sanction: 'Pidana simulasi: kurungan', published: true },
  { id: 'SIM-1981-003', title: 'Pelanggaran simulasi keselamatan publik', year: 1981, kind: 'UU', category: 'Keselamatan publik', status: 'Berlaku', sanction: 'Pidana simulasi: penjara dan denda', published: true },
  { id: 'SIM-1999-004', title: 'Perbuatan simulasi terkait lingkungan', year: 1999, kind: 'UU', category: 'Lingkungan', status: 'Berlaku', sanction: 'Pidana simulasi: denda', published: true },
  { id: 'SIM-2004-005', title: 'Pelanggaran simulasi administrasi layanan', year: 2004, kind: 'PP', category: 'Administrasi', status: 'Tidak berlaku', sanction: 'Pidana simulasi: denda', published: true },
  { id: 'SIM-2010-006', title: 'Perbuatan simulasi terhadap hak warga', year: 2010, kind: 'UU', category: 'Hak warga', status: 'Berlaku', sanction: 'Pidana simulasi: penjara', published: true },
  { id: 'SIM-2016-007', title: 'Pelanggaran simulasi ruang digital', year: 2016, kind: 'Peraturan teknis', category: 'Digital', status: 'Berlaku', sanction: 'Pidana simulasi: denda', published: true },
  { id: 'SIM-2023-008', title: 'Perbuatan simulasi terkait lingkungan', year: 2023, kind: 'PP', category: 'Lingkungan', status: 'Berlaku', sanction: 'Pidana simulasi: penjara dan denda', published: true },
  { id: 'SIM-2025-009', title: 'Pelanggaran simulasi tata kelola data', year: 2025, kind: 'Peraturan teknis', category: 'Digital', status: 'Berlaku', sanction: 'Pidana simulasi: denda', published: true },
];
const kinds = ['UU', 'PP', 'Peraturan teknis'];
const statuses = ['Berlaku', 'Tidak berlaku'];
const cleanText = (value, max, fallback = '') => {
  if (typeof value !== 'string') return fallback;
  const text = value.trim().replace(/[\u0000-\u001f\u007f]/g, '');
  if (!text || text.length > max) throw new TypeError(`Nilai teks harus 1–${max} karakter.`);
  return text;
};
function localEntries() {
  try {
    const value = JSON.parse(localStorage.getItem(KEY) || '[]');
    return Array.isArray(value) ? value.filter((entry) => entry && typeof entry.id === 'string') : [];
  } catch { return []; }
}
/** Public data includes curated simulations and only locally published entries. */
export function readDataEntries() {
  const local = typeof localStorage === 'undefined' ? [] : localEntries().filter((entry) => entry.published === true);
  return [...examples.map((entry) => ({ ...entry })), ...local.map((entry) => ({ ...entry }))];
}
/** Upsert one browser-only CMS preview record; unpublished records stay private. */
export function saveDataEntry(entry) {
  if (typeof localStorage === 'undefined') throw new Error('Penyimpanan lokal tidak tersedia.');
  if (!entry || typeof entry !== 'object') throw new TypeError('Data entri tidak valid.');
  const id = cleanText(entry.id, 48);
  if (!/^[\w-]+$/.test(id)) throw new TypeError('ID hanya boleh berisi huruf, angka, garis bawah, dan tanda hubung.');
  const year = Number(entry.year);
  if (!Number.isInteger(year) || year < 1945 || year > 2100) throw new TypeError('Tahun harus di antara 1945 dan 2100.');
  const kind = cleanText(entry.kind, 32);
  const status = cleanText(entry.status, 32);
  if (!kinds.includes(kind) || !statuses.includes(status)) throw new TypeError('Jenis atau status tidak dikenal.');
  const record = { id, title: cleanText(entry.title, 180), year, kind, category: cleanText(entry.category, 80), status,
    sanction: cleanText(entry.sanction, 180), published: entry.published === true };
  const records = localEntries();
  const index = records.findIndex((item) => item.id === id);
  if (index < 0 && records.length >= 500) throw new RangeError('Batas 500 entri lokal tercapai.');
  if (index < 0) records.push(record); else records[index] = record;
  localStorage.setItem(KEY, JSON.stringify(records));
  return { ...record };
}
export function resetDataEntries() {
  if (typeof localStorage !== 'undefined') localStorage.removeItem(KEY);
}
