import { useEffect, useId, useMemo, useRef, useState } from 'react'
import { ArrowDownLeft, ArrowUpRight, ChevronDown, ChevronUp, Expand, Focus, Minus, Plus, RotateCcw, Search, Sparkles, X } from 'lucide-react'
import Button from '../../components/Button.jsx'
import { analyze } from '../../domain/relevance-analysis.js'
import { scenarios } from '../../domain/relevance-fixtures.js'
import { safeSourceUrl } from '../../domain/sources.js'
import { findRule } from '../../domain/catalog.js'
import { routeHref } from '../../routes.js'
import './relevance.css'

const examples = [
  ['Pers', 'Apa hubungan aturan tentang pers dan kebebasan berekspresi?'],
  ['Lingkungan', 'Peraturan terkait limbah dan lingkungan hidup'],
  ['UU Pers 1999', 'UU 40 1999 pers'],
]

function legacyExample(query) {
  const value = query.get('contoh')?.toLowerCase()
  return value ? examples.find(([label, prompt]) => label.toLowerCase() === value || prompt.toLowerCase().includes(value))?.[1] ?? '' : ''
}

const relationshipTypes = { 'Direct legal reference': 'Dasar hukum', 'Amendment or replacement': 'Pencabutan atau penggantian' }
const evidence = { documented: 'Tercatat di sumber contoh', inferred: 'Inferensi demo', conditional: 'Bersyarat' }
const overviewNodes = scenarios.flatMap(scenario => scenario.nodes)
const overviewEdges = scenarios.flatMap(scenario => scenario.edges)
const primaryNodeIds = new Set(scenarios.map(scenario => scenario.nodes[0]?.id).filter(Boolean))

function supportedResultNodes(snapshot) {
  if (!snapshot?.nodes.length) return []
  const linkedIds = new Set(snapshot.edges.flatMap(edge => [edge.sourceId, edge.targetId]))
  const focusedId = snapshot.context?.focus
  if (!focusedId) return linkedIds.size ? snapshot.nodes.filter(node => linkedIds.has(node.id)) : snapshot.nodes
  const focusedIds = new Set([focusedId])
  snapshot.edges.forEach(edge => {
    if (edge.sourceId === focusedId) focusedIds.add(edge.targetId)
    if (edge.targetId === focusedId) focusedIds.add(edge.sourceId)
  })
  return snapshot.nodes.filter(node => focusedIds.has(node.id))
}

function Point({ x, y, node, primary, active, selected, quiet, onSelect }) {
  const title = `${node.identifier}. ${node.regulationName}`
  return (
    <g role="button" tabIndex="0" aria-label={`Pilih ${title}`} aria-pressed={selected} className={`law-node law-node--${node.topic.toLowerCase().replaceAll(' ', '-')} ${primary ? 'is-primary' : ''} ${active ? 'is-active' : ''} ${selected ? 'is-selected' : ''} ${quiet ? 'is-quiet' : ''}`} transform={`translate(${x} ${y})`} onClick={() => onSelect(node)} onKeyDown={event => { if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); onSelect(node) } }}>
      <title>{title}</title>
      <circle className="law-node__orbit" r={primary ? 36 : 29} />
      <circle className="law-node__halo" r={primary ? 32 : 25} />
      <circle className="law-node__ring" r={primary ? 24 : 18} />
      <circle className="law-node__core" r={primary ? 14 : 10} />
      <text y={primary ? 49 : 42} textAnchor="middle" className="law-node__label">{node.shortLabel}</text>
      <text y={primary ? 63 : 55} textAnchor="middle" className="law-node__meta">{node.identifier}</text>
    </g>
  )
}

function GraphCanvas({ nodes, edges, selected, emphasized, expanded, onSelectNode, onSelectEdge, zoom }) {
  const marker = useId()
  const [compact, setCompact] = useState(() => window.matchMedia('(max-width: 760px)').matches)
  useEffect(() => {
    const media = window.matchMedia('(max-width: 760px)')
    const update = () => setCompact(media.matches)
    media.addEventListener('change', update)
    return () => media.removeEventListener('change', update)
  }, [])
  const positions = useMemo(() => {
    const overview = new Map([
      ['uu40-1999:instrument', { x: 270, y: 220 }],
      ['uu11-1966:instrument', { x: 115, y: 160 }],
      ['uu14-2008:instrument', { x: 120, y: 330 }],
      ['uu32-2009:instrument', { x: 730, y: 220 }],
      ['pp22-2021:instrument', { x: 870, y: 150 }],
      ['uu97-1997:instrument', { x: 865, y: 325 }],
    ])
    if (compact) {
      const mobilePoints = [[120, 75], [330, 75], [70, 145], [300, 235], [130, 235], [390, 285]]
      nodes.forEach((node, index) => {
        const [x, y] = mobilePoints[index] ?? [230, 180]
        overview.set(node.id, { x, y })
      })
    }
    const focused = selected?.kind === 'node'
    if (!focused) return new Map(nodes.map(node => [node.id, overview.get(node.id) ?? { x: 500, y: 310 }]))
    const focus = nodes.find(node => node.id === selected.id)
    const incident = edges.filter(edge => edge.sourceId === selected.id || edge.targetId === selected.id)
    const related = new Set(incident.flatMap(edge => [edge.sourceId, edge.targetId]))
    const grouped = nodes.filter(node => related.has(node.id) && node.id !== selected.id)
    const peripheral = nodes.filter(node => !related.has(node.id) && node.id !== selected.id)
    const positions = new Map([[selected.id, compact ? { x: 110, y: 180 } : { x: expanded ? 235 : 330, y: 310 }]])
    grouped.forEach((node, index) => positions.set(node.id, compact ? { x: 340, y: 115 + index * 125 } : { x: expanded ? 690 : 560, y: 200 + index * (220 / Math.max(1, grouped.length - 1)) }))
    peripheral.forEach((node, index) => positions.set(node.id, compact ? { x: 40 + index * 85, y: index % 2 ? 320 : 40 } : { x: 105 + index * 132, y: index % 2 ? 520 : 95 }))
    if (focus && !positions.has(focus.id)) positions.set(focus.id, { x: 330, y: 310 })
    return positions
  }, [nodes, edges, selected, expanded, compact])

  return (
    <svg className="law-map" viewBox={compact ? '0 0 460 380' : '0 0 1000 620'} role="group" aria-label="Grafik hubungan peraturan. Pilih simpul atau garis untuk melihat keterangan." style={{ '--map-scale': zoom }}>
      <defs>
        <radialGradient id={`${marker}-ground`}><stop stopColor="var(--color-primary)" stopOpacity=".08" /><stop offset="1" stopColor="var(--color-background)" stopOpacity="0" /></radialGradient>
        <marker id={`${marker}-arrow`} viewBox="0 0 8 8" refX="7" refY="4" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0 8 4 0 8Z" fill="var(--color-primary)" /></marker>
      </defs>
      <circle cx={compact ? 230 : 500} cy={compact ? 190 : 310} r={compact ? 200 : 300} fill={`url(#${marker}-ground)`} />
      <g className="law-edges">
        {edges.map(edge => {
          const start = positions.get(edge.sourceId)
          const end = positions.get(edge.targetId)
          if (!start || !end) return null
          const curve = (start.x + end.x) / 2
          const selectedEdge = selected?.kind === 'edge' && selected.id === edge.id
          const focusedEdge = selected?.kind === 'node' && (edge.sourceId === selected.id || edge.targetId === selected.id)
          const emphasizedEdge = emphasized.has(edge.sourceId) && emphasized.has(edge.targetId)
          const activeEdge = selectedEdge || focusedEdge || emphasizedEdge
          const quietEdge = emphasized.size > 0 && !activeEdge
          const path = `M${start.x} ${start.y} Q${curve} ${(start.y + end.y) / 2 - 26} ${end.x} ${end.y}`
          return <g key={edge.id} role="button" tabIndex="0" aria-label={`${edge.tooltip} Pilih hubungan.`} aria-pressed={selectedEdge} className={`law-edge ${activeEdge ? 'is-active' : ''} ${quietEdge ? 'is-quiet' : ''} ${selectedEdge ? 'is-selected' : ''}`} onClick={() => onSelectEdge(edge)} onKeyDown={event => { if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); onSelectEdge(edge) } }}><title>{edge.tooltip}</title><path className="law-edge__hit" d={path} /><path className="law-edge__line" d={path} markerEnd={edge.directed ? `url(#${marker}-arrow)` : undefined} /></g>
        })}
      </g>
      {nodes.map(node => {
        const point = positions.get(node.id)
        const connected = selected?.kind === 'node' && edges.some(edge => (edge.sourceId === selected.id || edge.targetId === selected.id) && (edge.sourceId === node.id || edge.targetId === node.id))
        const isSelected = selected?.kind === 'node' && selected.id === node.id
        const active = isSelected || emphasized.has(node.id) || connected
        return <Point key={node.id} x={point.x} y={point.y} node={node} primary={primaryNodeIds.has(node.id)} active={active} selected={isSelected} quiet={emphasized.size > 0 && !active} onSelect={onSelectNode} />
      })}
      {nodes.length === 0 && <text x="500" y="315" textAnchor="middle" className="law-map__empty">Pilih contoh pertanyaan untuk menelusuri hubungan hukum.</text>}
    </svg>
  )
}

function DetailPanel({ item, snapshot, hasBranch, onClose, onBranch }) {
  if (!item) return null
  const isNode = Boolean(item.regulationName)
  const sourceIds = item.sourceIds ?? item.supportingSourceIds ?? []
  const sources = (snapshot?.sources ?? scenarios.flatMap(scenario => scenario.sources)).filter(source => sourceIds.includes(source.id))
  const rule = item.regulationId && findRule(item.regulationId)
  return <aside className="law-detail" aria-labelledby="law-detail-title">
    <div className="law-detail__head"><div><span className="law-detail__eyebrow">Detail hukum</span><h2 id="law-detail-title">{isNode ? item.identifier : item.tooltip}</h2></div><button type="button" className="law-icon-button" aria-label="Tutup detail" title="Tutup detail" onClick={onClose}><X /></button></div>
    {isNode && <p className="law-detail__name">{item.regulationName}</p>}
    {item.type && <p className="law-detail__type">{relationshipTypes[item.type] ?? item.type} · {evidence[item.evidenceKind]}</p>}
    <p className="law-detail__copy">{item.explanation}</p>
    {item.limitations && <p className="law-detail__copy law-detail__muted">{item.limitations}</p>}
    {rule && <a className="law-detail__link" href={routeHref(['peraturan', rule.id])}>Buka metadata {item.shortLabel}<ArrowUpRight aria-hidden="true" /></a>}
    <div className="law-detail__sources"><h3>Sumber contoh</h3>{sources.map(source => <a key={source.id} href={safeSourceUrl(source.url) || undefined} target="_blank" rel="noreferrer">{source.title}<ArrowUpRight aria-hidden="true" /></a>)}</div>
    {isNode && hasBranch && <Button className="w-full" onClick={() => onBranch(item)}>Jelajahi cabang <ArrowUpRight aria-hidden="true" className="ml-2 size-4" /></Button>}
    {isNode && !hasBranch && <p className="law-detail__muted">Belum ada hubungan lain dalam koleksi demo.</p>}
  </aside>
}

export function RelevancePage({ route }) {
  const [prompt, setPrompt] = useState(() => legacyExample(route.query))
  const [snapshot, setSnapshot] = useState(null)
  const [selected, setSelected] = useState(null)
  const [detailOpen, setDetailOpen] = useState(false)
  const [pending, setPending] = useState(false)
  const [message, setMessage] = useState('')
  const [expanded, setExpanded] = useState(false)
  const [analysisCollapsed, setAnalysisCollapsed] = useState(false)
  const [zoom, setZoom] = useState(1)
  const inputRef = useRef(null)
  const request = useRef(null)
  const nodes = overviewNodes
  const edges = overviewEdges
  const resultNodes = useMemo(() => supportedResultNodes(snapshot), [snapshot])
  const emphasized = useMemo(() => new Set(resultNodes.map(node => node.id)), [resultNodes])

  useEffect(() => () => request.current?.abort(), [])

  useEffect(() => { setPrompt(legacyExample(route.query)) }, [route.href])

  async function submit(event) {
    event.preventDefault()
    const question = prompt.trim()
    if (!question) { inputRef.current?.focus(); setMessage('Ketik pertanyaan atau pilih salah satu contoh.'); return }
    request.current?.abort()
    const controller = new AbortController()
    request.current = controller
    setPending(true)
    setMessage('Menelusuri koleksi contoh…')
    try {
      const result = await analyze({ prompt: question, previousContext: snapshot?.context, signal: controller.signal })
      if (controller.signal.aborted) return
      setSnapshot(result)
      setSelected(null)
      setDetailOpen(false)
      setExpanded(false)
      setAnalysisCollapsed(false)
      setMessage(result.nodes.length ? 'Simulasi lokal · ditampilkan dari data hubungan dalam demo.' : result.message)
    } catch {
      if (!controller.signal.aborted) setMessage('Penelusuran gagal. Silakan kirim ulang pertanyaan.')
    } finally { if (request.current === controller && !controller.signal.aborted) setPending(false) }
  }

  const selectNode = node => { setSelected({ kind: 'node', ...node }); setDetailOpen(true); setExpanded(false); setAnalysisCollapsed(true) }
  const selectEdge = edge => { setSelected({ kind: 'edge', ...edge }); setDetailOpen(true); setExpanded(false); setAnalysisCollapsed(true) }
  const toggleBranch = () => { setExpanded(value => !value); setDetailOpen(false); setAnalysisCollapsed(true) }
  const showAnalysis = () => { setDetailOpen(false); setExpanded(false); setAnalysisCollapsed(false) }
  const reset = () => { request.current?.abort(); setSnapshot(null); setSelected(null); setDetailOpen(false); setPrompt(''); setExpanded(false); setZoom(1); setPending(false); setMessage('Tampilan kembali ke peta menyeluruh.') }

  return <section className="law-workspace" aria-label="Peta Hukum">
    <div className="law-workspace__topline"><div><h1>Peta Hukum</h1><p>Telusuri hubungan peraturan dari sumber contoh.</p></div><span className="law-simulation-label"><span />Koleksi simulasi</span></div>
    <div className="law-canvas" data-focused={Boolean(snapshot?.nodes.length)}>
      <GraphCanvas nodes={nodes} edges={edges} selected={selected} emphasized={emphasized} expanded={expanded} onSelectNode={selectNode} onSelectEdge={selectEdge} zoom={zoom} />
      <div className="law-toolbar" role="toolbar" aria-label="Kontrol peta">
        <button type="button" className="law-icon-button" aria-label="Perkecil" title="Perkecil" onClick={() => setZoom(value => Math.max(.75, value - .1))}><Minus /></button>
        <span aria-live="polite">{Math.round(zoom * 100)}%</span>
        <button type="button" className="law-icon-button" aria-label="Perbesar" title="Perbesar" onClick={() => setZoom(value => Math.min(1.35, value + .1))}><Plus /></button>
        <i aria-hidden="true" />
        <button type="button" className="law-icon-button" aria-label="Pusatkan peta" title="Pusatkan peta" onClick={() => setZoom(1)}><Focus /></button>
        <button type="button" className="law-icon-button" aria-label="Kembalikan peta" title="Kembalikan peta" onClick={reset}><RotateCcw /></button>
        <button type="button" className="law-icon-button" aria-label={expanded ? 'Tutup cabang' : 'Tampilkan cabang'} aria-pressed={expanded} title="Perluas cabang" disabled={selected?.kind !== 'node' || !edges.some(edge => edge.sourceId === selected.id || edge.targetId === selected.id)} onClick={toggleBranch}><Expand /></button>
      </div>
      <div className="law-legend"><span><i className="law-legend__node" />Peraturan</span><span><i className="law-legend__edge" />Hubungan tercatat</span></div>
      {expanded && selected?.kind === 'node' && !detailOpen && <div className="law-branch" role="region" aria-label={`Cabang ${selected.shortLabel}`}><div><span>Cabang peraturan</span><strong>{selected.shortLabel}</strong></div>{edges.filter(edge => edge.sourceId === selected.id || edge.targetId === selected.id).map(edge => <button key={edge.id} type="button" onClick={() => selectEdge(edge)}>{edge.tooltip}<ArrowUpRight /></button>)}</div>}
      {selected && detailOpen && <DetailPanel item={selected} snapshot={snapshot} hasBranch={edges.some(edge => edge.sourceId === selected.id || edge.targetId === selected.id)} onClose={() => { setSelected(null); setDetailOpen(false); setExpanded(false) }} onBranch={() => { setExpanded(true); setDetailOpen(false); setAnalysisCollapsed(true) }} />}
      {snapshot && <div className={`law-analysis ${analysisCollapsed ? 'is-collapsed' : ''}`} role="region" aria-label="Analisis simulasi"><div className="law-analysis__head"><span><Sparkles aria-hidden="true" />Analisis simulasi</span><div><button type="button" className="law-icon-button" aria-label={analysisCollapsed ? 'Tampilkan analisis' : 'Ringkas analisis'} aria-expanded={!analysisCollapsed} title={analysisCollapsed ? 'Tampilkan analisis' : 'Ringkas analisis'} onClick={() => { if (analysisCollapsed) showAnalysis(); else setAnalysisCollapsed(true) }}>{analysisCollapsed ? <ChevronUp /> : <ChevronDown />}</button><button type="button" className="law-icon-button" aria-label="Tutup analisis" title="Tutup analisis" onClick={() => setSnapshot(null)}><X /></button></div></div><div className="law-analysis__body"><p>{message}</p><div className="law-analysis__items">{resultNodes.map(node => <button key={node.id} type="button" onClick={() => selectNode(node)}><span>{node.shortLabel}</span><small>{node.identifier}</small><ArrowUpRight /></button>)}</div></div></div>}
      <form className="law-composer" onSubmit={submit}>
        {!snapshot && !selected && examples.map(([label, value]) => <button key={label} className="law-suggestion" type="button" onClick={() => { setPrompt(value); inputRef.current?.focus() }}>{label}</button>)}
        <div className="law-composer__field"><Search aria-hidden="true" /><input ref={inputRef} aria-label="Pertanyaan hukum" enterKeyHint="search" placeholder="Tanyakan sesuatu tentang hukum pidana…" value={prompt} onChange={event => setPrompt(event.target.value)} maxLength={500} /><Button type="submit" aria-label="Cari hubungan hukum" disabled={pending}>{pending ? <span className="law-spinner" /> : <ArrowUpRight />}</Button></div>
        <div className="law-composer__foot"><span>Jawaban simulasi berdasarkan sumber contoh</span>{snapshot && analysisCollapsed && <button type="button" onClick={showAnalysis}><Sparkles />Analisis</button>}<button type="button" onClick={reset}><ArrowDownLeft />Reset peta</button></div>
        <p role="status" className="law-composer__status">{message}</p>
      </form>
    </div>
  </section>
}
