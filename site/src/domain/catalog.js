import { baseRules } from './fixtures.js';
import { getPublishedRules } from './publication-store.js';

export const normalizeSearchText = (value) => String(value ?? '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();

/** Public catalogue records: curated fixtures plus explicitly published local studio records. */
export function getRules({ includePublished = true } = {}) {
  const local = includePublished ? getPublishedRules().map((rule) => ({
    ...rule,
    isSynthetic: true,
    status: 'Perlu verifikasi',
    summary: `Rekaman sintetis studio editorial demo. ${rule.summary || ''}`,
  })) : [];
  return [...baseRules.map((rule) => ({ ...rule, units: rule.units.map((unit) => ({ ...unit })) })), ...local]
    .sort((a, b) => Number(b.year || 0) - Number(a.year || 0));
}

export function findRule(id, options) {
  return getRules(options).find((rule) => rule.id === id) || null;
}

export function filterRules(rules, filters = {}) {
  const query = String(filters.q ?? filters.query ?? '').trim();
  const full = String(filters.text ?? filters.teks ?? '').trim();
  return rules.filter((rule) => {
    const haystack = searchableRule(rule);
    if (filters.kind && rule.kind !== filters.kind) return false;
    if (filters.year && String(rule.year) !== String(filters.year)) return false;
    if (filters.topic && rule.topic !== filters.topic) return false;
    if (filters.status && rule.status !== filters.status) return false;
    if (!matchesTerms(haystack, query) || !matchesTerms(haystack, full)) return false;
    return true;
  });
}

/** Apply catalogue filters from URL query parameters; includes `teks` metadata-index search. */
export function readCatalogFilters(searchParams) {
  const params = searchParams instanceof URLSearchParams ? searchParams : new URLSearchParams(searchParams || '');
  return {
    q: params.get('q') || '',
    kind: params.get('jenis') || '',
    year: params.get('tahun') || '',
    topic: params.get('topik') || '',
    status: params.get('status') || '',
    text: params.get('teks') || '',
  };
}

export function filterCatalog(rules, filters = {}) { return filterRules(rules, filters); }

function searchableRule(rule) {
  const labels = [rule.title, rule.number, rule.kind, rule.year, rule.topic, rule.summary, `UU ${rule.number}/${rule.year}`, `UU No ${rule.number} Tahun ${rule.year}`, `Undang-Undang Nomor ${rule.number} Tahun ${rule.year}`, `PP ${rule.number}/${rule.year}`, `PP No ${rule.number} Tahun ${rule.year}`, rule.id === 'uu-1-2023' ? 'KUHP' : '', rule.id === 'uu-20-2025' ? 'KUHAP' : '', ...(rule.units || []).flatMap((unit) => [unit.label, unit.text])];
  return normalizeSearchText(labels.join(' '));
}

function matchesTerms(haystack, query) {
  const terms = normalizeSearchText(query).split(/[^a-z0-9]+/).filter(Boolean);
  return terms.every((term) => haystack.includes(term));
}

export function writeCatalogFilters(filters = {}) {
  const params = new URLSearchParams();
  for (const [key, value] of [['q', filters.q], ['jenis', filters.kind], ['tahun', filters.year], ['topik', filters.topic], ['status', filters.status], ['teks', filters.text]]) {
    if (value != null && String(value).trim()) params.set(key, String(value).trim());
  }
  return params;
}
