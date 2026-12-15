import { scenarios } from './relevance-fixtures.js';

const MAX_NODES = 24;
const MAX_EDGES = 40;
const SAFE_SOURCE_HOSTS = new Set(['peraturan.go.id', 'www.peraturan.go.id']);
const norm = value => String(value ?? '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
const text = value => typeof value === 'string' && value.trim().length > 0;
const unique = values => [...new Set((Array.isArray(values) ? values : []).filter(text))];

function validSource(source) {
  if (!text(source?.id) || !text(source.title) || !text(source.url)) return false;
  try {
    const url = new URL(source.url);
    return url.protocol === 'https:' && SAFE_SOURCE_HOSTS.has(url.hostname) && !url.username && !url.password && (!url.port || url.port === '443');
  } catch { return false; }
}

function canonicalEdgeKey(edge) {
  const endpoints = edge.directed || edge.sourceId <= edge.targetId
    ? [edge.sourceId, edge.targetId]
    : [edge.targetId, edge.sourceId];
  return `${endpoints[0]}|${endpoints[1]}|${norm(edge.type)}|${edge.directed ? 'directed' : 'undirected'}`;
}

/** Validate and sanitize an adapter snapshot. Bad records are discarded; usable records survive as partial. */
export function validateSnapshot(snapshot) {
  const issues = [];
  const rawSources = Array.isArray(snapshot?.sources) ? snapshot.sources : [];
  const sources = [];
  const sourceIds = new Set();
  for (const source of rawSources) {
    if (!validSource(source) || sourceIds.has(source.id)) { issues.push('Invalid or duplicate source'); continue; }
    sourceIds.add(source.id);
    sources.push({ id: source.id, title: source.title.trim(), url: source.url, ...(text(source.locator) ? { locator: source.locator.trim() } : {}), ...(text(source.verifiedAt) ? { verifiedAt: source.verifiedAt } : {}) });
  }
  const sourceMap = new Map(sources.map(source => [source.id, source]));
  const nodesById = new Map();
  for (const node of Array.isArray(snapshot?.nodes) ? snapshot.nodes : []) {
    const sourceIdsForNode = unique(node?.sourceIds).filter(id => sourceMap.has(id));
    const valid = text(node?.id) && text(node?.identifier) && text(node?.shortLabel) && text(node?.explanation) &&
      Number.isFinite(node?.relevance) && node.relevance >= 0 && node.relevance <= 1 && sourceIdsForNode.length > 0 &&
      ['provision', 'instrument', 'decision', 'jurisprudence'].includes(node?.entityType ?? 'provision');
    if (!valid || nodesById.has(node.id)) { issues.push('Invalid, duplicate, or unreferenced node'); continue; }
    nodesById.set(node.id, { ...node, entityType: node.entityType ?? 'provision', relevance: Math.max(0, Math.min(1, node.relevance)), sourceIds: sourceIdsForNode });
  }
  const nodeIds = new Set(nodesById.keys());
  const edgesById = new Map();
  const canonicalEdges = new Set();
  for (const edge of Array.isArray(snapshot?.edges) ? snapshot.edges : []) {
    const supportingSourceIds = unique(edge?.supportingSourceIds).filter(id => sourceMap.has(id));
    const directed = edge?.directed === true;
    const evidenceKind = edge?.evidenceKind;
    const key = edge?.sourceId && edge?.targetId && edge?.type ? canonicalEdgeKey({ ...edge, directed }) : '';
    const valid = text(edge?.id) && text(edge?.sourceId) && text(edge?.targetId) && edge.sourceId !== edge.targetId &&
      nodeIds.has(edge.sourceId) && nodeIds.has(edge.targetId) && text(edge?.type) && text(edge?.tooltip) && text(edge?.explanation) &&
      ['documented', 'inferred', 'conditional'].includes(evidenceKind) && supportingSourceIds.length > 0 &&
      (evidenceKind !== 'conditional' || text(edge?.limitations)) && !edgesById.has(edge.id) && !canonicalEdges.has(key);
    if (!valid) { issues.push('Invalid, duplicate, or unsupported relationship'); continue; }
    canonicalEdges.add(key);
    edgesById.set(edge.id, { ...edge, directed, supportingSourceIds });
  }
  const allNodes = [...nodesById.values()];
  const allEdges = [...edgesById.values()];
  if (allNodes.length > MAX_NODES || allEdges.length > MAX_EDGES) issues.push('Snapshot exceeded the supported size');
  const nodes = allNodes.slice(0, MAX_NODES);
  const retainedIds = new Set(nodes.map(node => node.id));
  const edges = allEdges.filter(edge => retainedIds.has(edge.sourceId) && retainedIds.has(edge.targetId)).slice(0, MAX_EDGES);
  const usedSourceIds = new Set([...nodes.flatMap(node => node.sourceIds), ...edges.flatMap(edge => edge.supportingSourceIds)]);
  const retainedSources = sources.filter(source => usedSourceIds.has(source.id));
  const status = issues.length ? (nodes.length ? 'partial' : 'empty') : (nodes.length ? 'complete' : 'empty');
  return {
    status,
    origin: snapshot?.origin === 'ai' ? 'ai' : 'mock',
    context: snapshot?.context && typeof snapshot.context === 'object' ? snapshot.context : { scenarios: [] },
    nodes,
    edges,
    sources: retainedSources,
    ...(text(snapshot?.message) ? { message: snapshot.message } : {}),
    ...(issues.length ? { validationIssues: issues.length } : {})
  };
}

function matchingScenarios(prompt) {
  const normalized = norm(prompt);
  if (!normalized) return [];
  return scenarios.filter(scenario => explicitNodeMatch(prompt, [scenario]) || scenario.aliases.some(alias => {
    const token = norm(alias);
    return token && (` ${normalized} `).includes(` ${token} `);
  }));
}

function explicitNodeMatch(prompt, chosen) {
  const normalized = ` ${norm(prompt)} `;
  return chosen.flatMap(scenario => scenario.nodes).find(node => {
    const forms = [node.identifier, node.regulationId, node.id, node.shortLabel].filter(Boolean).map(norm);
    return forms.some(form => form && normalized.includes(` ${form} `));
  });
}

/** Deterministic local adapter. It never persists or sends prompt text. */
export async function analyze({ prompt, previousContext = null, signal } = {}) {
  if (signal?.aborted) throw new DOMException('Dibatalkan', 'AbortError');
  await new Promise((resolve, reject) => {
    const abort = () => {
      clearTimeout(timer);
      reject(new DOMException('Dibatalkan', 'AbortError'));
    };
    const timer = setTimeout(() => {
      signal?.removeEventListener('abort', abort);
      resolve();
    }, 120);
    signal?.addEventListener('abort', abort, { once: true });
  });
  if (signal?.aborted) throw new DOMException('Dibatalkan', 'AbortError');
  const matches = matchingScenarios(prompt);
  const knownScenarioIds = new Set(scenarios.map(scenario => scenario.id));
  const previousIds = unique(previousContext?.scenarios).filter(id => knownScenarioIds.has(id));
  const chosenIds = unique([...previousIds, ...matches.map(scenario => scenario.id)]);
  const chosen = chosenIds.map(id => scenarios.find(scenario => scenario.id === id)).filter(Boolean);
  if (!chosen.length || !matches.length) {
    return validateSnapshot({ status: 'empty', origin: 'mock', context: { scenarios: previousIds }, nodes: [], edges: [], sources: [], message: 'Belum ada rujukan dalam koleksi demo.' });
  }

  const focused = explicitNodeMatch(prompt, chosen);
  let nodes = chosen.flatMap(scenario => scenario.nodes);
  let edges = chosen.flatMap(scenario => scenario.edges);
  // An exact supported reference narrows emphasis to its scenario and directly connected records.
  if (focused) {
    const relatedIds = new Set([focused.id]);
    edges.forEach(edge => { if (edge.sourceId === focused.id) relatedIds.add(edge.targetId); if (edge.targetId === focused.id) relatedIds.add(edge.sourceId); });
    nodes = nodes.map(node => ({ ...node, relevance: relatedIds.has(node.id) ? Math.min(1, node.relevance + (node.id === focused.id ? .12 : .04)) : node.relevance * .82 }));
  }
  const sourceRecords = chosen.flatMap(scenario => scenario.sources);
  return validateSnapshot({ status: 'complete', origin: 'mock', context: { scenarios: chosen.map(scenario => scenario.id), ...(focused ? { focus: focused.id } : {}) }, nodes, edges, sources: sourceRecords });
}
