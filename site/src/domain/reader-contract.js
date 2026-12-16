import { readerDemo } from './reader-demo-fixtures.js';

/** Optional reader data contracts. Flat legacy `units` remain the fallback. */
const levelFrom = (unit) => unit.level || (/^buku/i.test(unit.id || unit.label) ? 'Buku' : /^bab/i.test(unit.id || unit.label) ? 'Bab' : /^bagian/i.test(unit.id || unit.label) ? 'Bagian' : /^paragraf/i.test(unit.id || unit.label) ? 'Paragraf' : /^pasal/i.test(unit.id || unit.label) ? 'Pasal' : 'Unit');

export function getReaderTree(rule, versionId) {
  const demo = readerDemo[rule?.id];
  if (demo) return demo.trees[versionId] || demo.trees.awal;
  const version = rule?.versions?.find(v => v.id === versionId);
  if (Array.isArray(version?.hierarchy)) return version.hierarchy;
  if (Array.isArray(version?.units)) return version.units;
  if (Array.isArray(rule?.hierarchy)) return rule.hierarchy;
  if (Array.isArray(rule?.structure)) return rule.structure;
  const units = Array.isArray(rule?.units) ? rule.units : [];
  return units.map((unit) => ({ ...unit, level: levelFrom(unit), children: Array.isArray(unit.children) ? unit.children : [] }));
}

export function flattenReaderTree(tree) {
  return tree.flatMap((node) => [node, ...flattenReaderTree(node.children || [])]);
}

export function getReaderVersions(rule) {
  if (readerDemo[rule?.id]) return readerDemo[rule.id].versions;
  if (Array.isArray(rule?.versions) && rule.versions.length) return rule.versions;
  return [{ id: 'awal', label: `Naskah awal · ${rule?.year || '—'}`, date: rule?.year || '', simulated: true, note: 'Versi simulasi untuk demonstrasi. Periksa naskah autentik dan status pada sumber resmi.' }];
}

export function getAnnotationMetadata(unit) {
  if (unit?.annotationMetadata) return unit.annotationMetadata;
  const text = typeof unit?.annotation === 'string' ? unit.annotation : '';
  const pick = (label) => text.match(new RegExp(`${label}\\s*:\\s*([^.;]+)`, 'i'))?.[1]?.trim() || '';
  return { author: pick('Penulis'), editor: pick('Editor'), updatedAt: pick('diperbarui'), references: [], comments: text || '', citation: pick('Rekomendasi sitasi') };
}
