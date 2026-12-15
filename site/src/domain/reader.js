import { findRule } from './catalog.js';

export function getReaderUnits(ruleOrId) {
  const rule = typeof ruleOrId === 'string' ? findRule(ruleOrId) : ruleOrId;
  return Array.isArray(rule?.units) ? rule.units : [];
}

export function findReaderUnit(ruleOrId, unitId) {
  return getReaderUnits(ruleOrId).find((unit) => unit.id === unitId) || null;
}

export function readerUnitHref(ruleOrId, unitId) {
  const rule = typeof ruleOrId === 'string' ? findRule(ruleOrId) : ruleOrId;
  if (!rule?.id || !unitId) return '';
  const pathname = rule.id === 'uu-1-2023' ? 'kuhp' : rule.id === 'uu-20-2025' ? 'kuhap' : `baca/${encodeURIComponent(rule.id)}`;
  return `#/${pathname}?bagian=${encodeURIComponent(unitId)}`;
}

export function getAdjacentReaderUnit(ruleOrId, unitId) {
  const units = getReaderUnits(ruleOrId);
  const index = units.findIndex((unit) => unit.id === unitId);
  return { previous: index > 0 ? units[index - 1] : null, next: index >= 0 && index < units.length - 1 ? units[index + 1] : null };
}
