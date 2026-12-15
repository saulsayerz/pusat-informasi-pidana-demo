import { DATA_PIDANA_EXAMPLES } from './data-fixtures.js';

export const DATA_ENTRIES_STORAGE_KEY = 'pip-demo-data-entries-v1';
const kinds = ['UU', 'PP', 'Peraturan teknis'];
const statuses = ['Berlaku', 'Tidak berlaku'];
const storage = () => { try { return globalThis.localStorage || null; } catch { return null; } };

function localEntries() {
  try {
    const value = JSON.parse(storage()?.getItem(DATA_ENTRIES_STORAGE_KEY) || '[]');
    return Array.isArray(value) ? value.filter((entry) => entry && typeof entry.id === 'string') : [];
  } catch { return []; }
}

/** Public data includes curated simulations and only locally published entries. */
export function readDataEntries() {
  const local = localEntries().filter((entry) => entry.published === true);
  return [...DATA_PIDANA_EXAMPLES.map((entry) => ({ ...entry })), ...local.map((entry) => ({ ...entry }))];
}

const cleanText = (value, max) => {
  if (typeof value !== 'string') throw new TypeError(`Nilai teks harus 1–${max} karakter.`);
  const text = value.trim().replace(/[\u0000-\u001f\u007f]/g, '');
  if (!text || text.length > max) throw new TypeError(`Nilai teks harus 1–${max} karakter.`);
  return text;
};

/** Upsert one browser-only CMS preview record; unpublished records stay private. */
export function saveDataEntry(entry) {
  const target = storage();
  if (!target) throw new Error('Penyimpanan lokal tidak tersedia.');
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
  target.setItem(DATA_ENTRIES_STORAGE_KEY, JSON.stringify(records));
  return { ...record };
}

export function resetDataEntries() {
  try { storage()?.removeItem(DATA_ENTRIES_STORAGE_KEY); } catch { /* unavailable browser storage */ }
}
