import { readDataEntries } from './data-store.js';
export { DATA_PIDANA_EXAMPLES } from './data-fixtures.js';


export function getDataPidanaEntries() { return readDataEntries(); }

export function readDataPidanaFilters(params) {
  const query = params instanceof URLSearchParams ? params : new URLSearchParams(params || '');
  return { from: query.get('dari') || '', to: query.get('sampai') || '', kind: query.get('jenis') || '', status: query.get('status') || '', category: query.get('kategori') || '' };
}

export function filterDataPidana(entries, filters = {}) {
  return entries.filter((entry) => (!filters.from || Number(entry.year) >= Number(filters.from))
    && (!filters.to || Number(entry.year) <= Number(filters.to))
    && (!filters.kind || entry.kind === filters.kind)
    && (!filters.status || entry.status === filters.status)
    && (!filters.category || entry.category === filters.category));
}

export function summarizeDataPidana(entries) {
  const years = [...new Set(entries.map((entry) => Number(entry.year)))].sort((a, b) => a - b);
  return { count: entries.length, years, byYear: years.map((year) => ({ year, count: entries.filter((entry) => Number(entry.year) === year).length })) };
}

export function dataPidanaCsv(entries) {
  const columns = ['id', 'title', 'year', 'kind', 'category', 'status', 'sanction', 'published'];
  const cell = (value) => {
    let text = String(value ?? '');
    if (/^[\s]*[=+@-]/.test(text)) text = `'${text}`;
    return `"${text.replace(/"/g, '""')}"`;
  };
  return [columns.join(','), ...entries.map((entry) => columns.map((column) => cell(entry[column])).join(','))].join('\r\n');
}
