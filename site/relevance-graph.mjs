let d3Load;

function loadD3() {
  if (globalThis.d3) return Promise.resolve(globalThis.d3);
  if (d3Load) return d3Load;
  d3Load = new Promise((resolve, reject) => {
    const script = document.createElement('script');
    script.src = new URL('./d3.min.js', import.meta.url).href;
    script.async = true;
    script.onload = () => globalThis.d3 ? resolve(globalThis.d3) : reject(new Error('D3 loaded without its API'));
    script.onerror = () => {
      script.remove();
      d3Load = null;
      reject(new Error('Unable to load the graph renderer'));
    };
    document.head.append(script);
  });
  return d3Load;
}

const clamp = (value, min, max) => Math.max(min, Math.min(max, value));
const finite = value => Number.isFinite(value) ? value : 0;
const edgeKey = edge => edge.directed || edge.sourceId < edge.targetId
  ? `${edge.sourceId}\u0000${edge.targetId}`
  : `${edge.targetId}\u0000${edge.sourceId}`;

const nodeRadius = node => 9 + 7 * clamp(finite(node.relevance), 0, 1);

export function createGraph(host, { select, hover, clearHover, clearSelection }) {
  let d3, svg, layer, edgeLayer, nodeLayer, simulation, zoomBehavior;
  let nodes = [], edges = [], transform, resizeObserver, renderGeneration = 0;
  let activeSelection = null, touchHold = null, touchDragCleanup = null;
  const reducedMotion = matchMedia?.('(prefers-reduced-motion: reduce)')?.matches ?? false;

  function availableCanvas() {
    const workspace = host.closest('.kg-workspace');
    const drawer = workspace?.querySelector('.kg-drawer');
    const composer = workspace?.querySelector('.kg-composer');
    let width = Math.max(1, host.clientWidth);
    let height = Math.max(1, host.clientHeight);
    if (drawer && !drawer.hidden) {
      if (innerWidth > 650) width -= drawer.getBoundingClientRect().width;
      else height -= drawer.getBoundingClientRect().height;
    }
    height -= (composer?.getBoundingClientRect().height || 0) + 20;
    return { width: Math.max(1, width), height: Math.max(1, height) };
  }

  function fitGraph(animate = false) {
    if (!svg || !nodes.length) return;
    const bounds = layer.node().getBBox();
    if (!bounds.width && !bounds.height) return;
    const { width, height } = availableCanvas();
    const scale = clamp(Math.min(width / (bounds.width + 100), height / (bounds.height + 100)), .25, 1.5);
    const view = d3.zoomIdentity.translate(width / 2, height / 2).scale(scale)
      .translate(-(bounds.x + bounds.width / 2), -(bounds.y + bounds.height / 2));
    svg.interrupt();
    const camera = animate && !reducedMotion ? svg.transition().duration(220) : svg;
    camera.call(zoomBehavior.transform, view);
  }

  const showSelection = (kind, id) => {
    activeSelection = { kind, id };
    const node = nodes.find(item => item.id === id);
    const endpointIds = kind === 'node'
      ? new Set([id, ...edges.filter(edge => edge.sourceId === id || edge.targetId === id).flatMap(edge => [edge.sourceId, edge.targetId])])
      : new Set(edges.find(item => item.id === id)
        ? [edges.find(item => item.id === id).sourceId, edges.find(item => item.id === id).targetId] : []);
    layer.selectAll('.node').classed('selected', item => kind === 'node' && item.id === id)
      .classed('dim', item => !endpointIds.has(item.id));
    layer.selectAll('.edge').classed('selected', item => kind === 'edge' && item.id === id)
      .classed('dim', item => kind === 'edge' ? item.id !== id : item.sourceId !== id && item.targetId !== id);
    if (node) reveal(node);
  };

  function reveal(node) {
    if (!svg || !transform) return;
    const width = host.clientWidth, height = host.clientHeight, scale = transform.k;
    const px = transform.applyX(node.x), py = transform.applyY(node.y);
    const available = availableCanvas();
    const safeRight = Math.min(width - 24, available.width - 20);
    const safeBottom = Math.min(height - 24, available.height - 12);
    const dx = px < 60 ? 60 - px : px > safeRight ? safeRight - px : 0;
    const dy = py < 60 ? 60 - py : py > safeBottom ? safeBottom - py : 0;
    if (dx || dy) svg.call(zoomBehavior.transform, transform.translate(dx / scale, dy / scale));
  }

  function applySelection(kind, datum) {
    showSelection(kind, datum.id);
    clearHover?.();
    select?.(kind, datum.id);
  }

  function linePath(edge) {
    const sx = finite(edge.source.x), sy = finite(edge.source.y);
    const tx = finite(edge.target.x), ty = finite(edge.target.y);
    const group = edge.parallel || { index: 0, count: 1 };
    const dx = tx - sx, dy = ty - sy, length = Math.hypot(dx, dy) || 1;
    const offset = (group.index - (group.count - 1) / 2) * 20;
    const mx = (sx + tx) / 2 - dy / length * offset;
    const my = (sy + ty) / 2 + dx / length * offset;
    const startLength = Math.hypot(mx - sx, my - sy) || 1;
    const endLength = Math.hypot(mx - tx, my - ty) || 1;
    const start = nodeRadius(edge.source) + 1;
    const end = nodeRadius(edge.target) + 2;
    return `M${sx + (mx - sx) * start / startLength},${sy + (my - sy) * start / startLength} Q${mx},${my} ${tx + (mx - tx) * end / endLength},${ty + (my - ty) * end / endLength}`;
  }

  function installSvg() {
    svg = d3.select(host).append('svg')
      .attr('role', 'group')
      .attr('aria-label', 'Graf ketentuan hukum. Gunakan Tab untuk memilih ketentuan atau hubungan.')
      .attr('focusable', 'false')
      .attr('viewBox', `0 0 ${Math.max(1, host.clientWidth)} ${Math.max(1, host.clientHeight)}`);
    const defs = svg.append('defs');
    defs.append('marker').attr('id', `kg-arrow-${Math.random().toString(36).slice(2)}`)
      .attr('class', 'kg-arrow-marker').attr('viewBox', '0 -5 10 10').attr('refX', 9)
      .attr('refY', 0).attr('markerWidth', 6).attr('markerHeight', 6).attr('orient', 'auto')
      .append('path').attr('d', 'M0,-5L10,0L0,5Z').attr('fill', 'context-stroke');
    const markerId = defs.select('marker').attr('id');
    edgeLayer = svg.append('g').attr('class', 'kg-edges');
    nodeLayer = svg.append('g').attr('class', 'kg-nodes');
    layer = svg.append('g').attr('class', 'kg-camera').lower();
    edgeLayer.lower();
    nodeLayer.raise();
    zoomBehavior = d3.zoom().scaleExtent([.25, 3]).filter(event => {
      if (event.type === 'wheel') return true;
      if (event.type === 'touchstart') return true;
      if (event.type === 'mousedown' && event.button !== 0) return false;
      return !event.target.closest?.('.node, .edge .hit');
    }).on('zoom', event => {
      transform = event.transform;
      layer.attr('transform', transform);
      svg.classed('kg-labels-compact', transform.k < .65);
    });
    svg.call(zoomBehavior).on('dblclick.zoom', null);
    svg.on('touchstart.cancel-hold', event => {
      if (event.touches.length > 1) {
        clearTimeout(touchHold); touchHold = null;
        touchDragCleanup?.(); touchDragCleanup = null;
      }
    });
    // Keep edge and node layers in the transformed camera group.
    layer.node().append(edgeLayer.node());
    layer.node().append(nodeLayer.node());
    svg.on('click', event => {
      if (event.target === svg.node()) {
        const hadSelection = Boolean(activeSelection);
        activeSelection = null;
        layer.selectAll('.selected,.dim').classed('selected', false).classed('dim', false);
        clearHover?.();
        if (hadSelection) clearSelection?.();
      }
    });
    resizeObserver = new ResizeObserver(() => {
      const width = Math.max(1, host.clientWidth), height = Math.max(1, host.clientHeight);
      svg.attr('viewBox', `0 0 ${width} ${height}`);
    });
    resizeObserver.observe(host);
    return markerId;
  }

  const render = async (snapshot, fit = false, reorganize = false) => {
    const generation = ++renderGeneration;
    d3 = await loadD3();
    if (generation !== renderGeneration) return;
    const markerId = svg ? svg.select('marker').attr('id') : installSvg();
    const old = new Map(reorganize ? [] : nodes.map(node => [node.id, node]));
    const adjacency = new Map((snapshot.nodes || []).map(node => [node.id, []]));
    (snapshot.edges || []).forEach(edge => {
      if (adjacency.has(edge.sourceId) && adjacency.has(edge.targetId)) {
        adjacency.get(edge.sourceId).push(edge.targetId);
        adjacency.get(edge.targetId).push(edge.sourceId);
      }
    });
    const componentById = new Map();
    const components = [];
    for (const node of snapshot.nodes || []) {
      if (componentById.has(node.id)) continue;
      const members = [], queue = [node.id];
      while (queue.length) {
        const id = queue.shift();
        if (componentById.has(id)) continue;
        componentById.set(id, components.length);
        members.push(id);
        adjacency.get(id)?.forEach(neighbor => { if (!componentById.has(neighbor)) queue.push(neighbor); });
      }
      components.push(members);
    }
    components.sort((a, b) => b.length - a.length);
    const { width, height } = availableCanvas();
    const columns = Math.min(components.length, Math.max(1, Math.ceil(Math.sqrt(components.length * Math.min(2, width / height)))));
    const spacing = 140 + 42 * Math.sqrt(components[0]?.length || 1);
    const placement = new Map();
    components.forEach((members, index) => {
      const row = Math.floor(index / columns);
      const rowSize = Math.min(columns, components.length - row * columns);
      const retained = members.map(id => old.get(id)).filter(Boolean);
      const x = d3.mean(retained, node => node.x) ?? width / 2 + (index % columns - (rowSize - 1) / 2) * spacing;
      const y = d3.mean(retained, node => node.y) ?? height / 2 + (row - (Math.ceil(components.length / columns) - 1) / 2) * spacing;
      members.sort((a, b) => adjacency.get(b).length - adjacency.get(a).length);
      members.forEach((id, offset) => placement.set(id, { x, y, offset }));
    });
    const freshNodes = (snapshot.nodes || []).slice(0, 24).map(source => {
      const previous = old.get(source.id);
      const component = placement.get(source.id);
      const retained = { ...previous, ...source, clusterX: component.x, clusterY: component.y };
      if (previous) {
        retained.x = previous.x; retained.y = previous.y;
        retained.vx = previous.vx; retained.vy = previous.vy;
        retained.fx = previous.fx; retained.fy = previous.fy;
      } else {
        const neighbor = adjacency.get(source.id).map(id => old.get(id)).find(Boolean);
        const angle = component.offset * 2.399963229728653;
        const radius = neighbor ? 72 : 35 * Math.sqrt(component.offset);
        retained.x = (neighbor?.x ?? component.x) + Math.cos(angle) * radius;
        retained.y = (neighbor?.y ?? component.y) + Math.sin(angle) * radius;
      }
      return retained;
    });
    const nodeIds = new Set(freshNodes.map(node => node.id));
    const oldEdges = new Map(edges.map(edge => [edge.id, edge]));
    const freshEdges = (snapshot.edges || []).slice(0, 40)
      .filter(edge => nodeIds.has(edge.sourceId) && nodeIds.has(edge.targetId))
      .map(edge => ({ ...oldEdges.get(edge.id), ...edge, source: edge.sourceId, target: edge.targetId }));
    const parallelGroups = new Map();
    freshEdges.forEach(edge => {
      const key = edgeKey(edge);
      if (!parallelGroups.has(key)) parallelGroups.set(key, []);
      parallelGroups.get(key).push(edge);
    });
    parallelGroups.forEach(group => group.forEach((edge, index) => { edge.parallel = { index, count: group.length }; }));
    nodes = freshNodes;
    edges = freshEdges;
    const preserveSelection = activeSelection && (activeSelection.kind === 'node'
      ? nodeIds.has(activeSelection.id) : edges.some(edge => edge.id === activeSelection.id));
    if (!preserveSelection) activeSelection = null;

    const edgeSelection = edgeLayer.selectAll('g.edge').data(edges, edge => edge.id).join(
      enter => {
        const group = enter.append('g').attr('class', 'edge').attr('tabindex', 0).attr('role', 'button');
        group.append('path').attr('class', 'hit').attr('fill', 'none').attr('vector-effect', 'non-scaling-stroke');
        group.append('path').attr('class', 'line').attr('fill', 'none').attr('vector-effect', 'non-scaling-stroke');
        group.on('click', (event, edge) => { event.stopPropagation(); applySelection('edge', edge); })
          .on('keydown', (event, edge) => {
            if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); applySelection('edge', edge); }
          }).on('pointerenter', (event, edge) => {
            if (event.pointerType !== 'touch') {
              edgeLayer.selectAll('.edge').classed('hover-neighbor', item => item.sourceId === edge.sourceId || item.targetId === edge.sourceId || item.sourceId === edge.targetId || item.targetId === edge.targetId);
              nodeLayer.selectAll('.node').classed('hover-neighbor', item => item.id === edge.sourceId || item.id === edge.targetId);
              hover?.('edge', edge.id, event);
            }
          }).on('pointerleave', () => { edgeLayer.selectAll('.hover-neighbor').classed('hover-neighbor', false); nodeLayer.selectAll('.hover-neighbor').classed('hover-neighbor', false); clearHover?.(); })
          .on('focus', (event, edge) => hover?.('edge', edge.id, event))
          .on('blur', clearHover);
        return group;
      }, update => update, exit => exit.remove());
    edgeSelection.attr('data-evidence', edge => edge.evidenceKind)
      .attr('aria-label', edge => `${edge.type}: ${nodes.find(node => node.id === edge.sourceId)?.identifier || ''} — ${nodes.find(node => node.id === edge.targetId)?.identifier || ''}`)
      .attr('aria-pressed', edge => String(activeSelection?.kind === 'edge' && activeSelection.id === edge.id));
    edgeSelection.select('.line').attr('marker-end', edge => edge.directed ? `url(#${markerId})` : null);

    const nodeSelection = nodeLayer.selectAll('g.node').data(nodes, node => node.id).join(
      enter => {
        const group = enter.append('g').attr('class', 'node').attr('tabindex', 0).attr('role', 'button');
        group.append('circle').attr('class', 'node-hit').attr('r', 22);
        group.append('circle').attr('class', 'node-disc');
        group.append('text').attr('class', 'label').attr('dy', '.35em');
        group.on('click', (event, node) => { event.stopPropagation(); applySelection('node', node); })
          .on('keydown', (event, node) => {
            if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); applySelection('node', node); }
          }).on('pointerenter', (event, node) => {
            if (event.pointerType !== 'touch') {
              nodeLayer.selectAll('.node').classed('hover-neighbor', item => item.id === node.id || edges.some(edge => (edge.sourceId === node.id && edge.targetId === item.id) || (edge.targetId === node.id && edge.sourceId === item.id)));
              edgeLayer.selectAll('.edge').classed('hover-neighbor', edge => edge.sourceId === node.id || edge.targetId === node.id);
              hover?.('node', node.id, event);
            }
          }).on('pointerleave', () => { nodeLayer.selectAll('.hover-neighbor').classed('hover-neighbor', false); edgeLayer.selectAll('.hover-neighbor').classed('hover-neighbor', false); clearHover?.(); })
          .on('focus', (event, node) => hover?.('node', node.id, event))
          .on('blur', clearHover)
          .on('touchstart', (event, node) => {
            if (event.touches.length !== 1) {
              clearTimeout(touchHold); touchHold = null;
              touchDragCleanup?.(); touchDragCleanup = null;
              return;
            }
            touchHold = setTimeout(() => {
              touchHold = null;
              node.fx = node.x; node.fy = node.y;
              const move = moveEvent => {
                if (!moveEvent.touches.length) return;
                const point = d3.pointer(moveEvent.touches[0], layer.node());
                node.fx = point[0]; node.fy = point[1];
                simulation?.alpha(.15).restart();
                moveEvent.preventDefault();
              };
              const end = () => {
                window.removeEventListener('touchmove', move);
                window.removeEventListener('touchend', end);
                window.removeEventListener('touchcancel', end);
                node.fx = null; node.fy = null;
                touchDragCleanup = null;
              };
              touchDragCleanup = end;
              window.addEventListener('touchmove', move, { passive: false });
              window.addEventListener('touchend', end, { once: true });
              window.addEventListener('touchcancel', end, { once: true });
            }, 450);
            const cancel = () => { clearTimeout(touchHold); touchHold = null; };
            window.addEventListener('touchmove', cancel, { once: true, passive: true });
            window.addEventListener('touchend', cancel, { once: true });
            window.addEventListener('touchcancel', cancel, { once: true });
          }).on('touchend touchcancel', () => { clearTimeout(touchHold); touchHold = null; });
        return group;
      }, update => update, exit => exit.remove());
    nodeSelection.attr('aria-label', node => `${node.identifier}${node.regulationName ? `, ${node.regulationName}` : ''}${node.topic ? `, ${node.topic}` : ''}`)
      .attr('aria-pressed', node => String(activeSelection?.kind === 'node' && activeSelection.id === node.id));
    const styles = getComputedStyle(host);
    const accent = styles.getPropertyValue('--accent').trim();
    const tint = d3.interpolateRgb(styles.getPropertyValue('--surface').trim(), accent)(.2);
    const relevanceFill = d3.interpolateRgb(tint, accent);
    nodeSelection.select('.node-disc').attr('r', nodeRadius)
      .attr('fill', node => relevanceFill(clamp(finite(node.relevance), 0, 1)));
    nodeSelection.select('text').text(node => node.shortLabel || node.identifier)
      .attr('y', node => nodeRadius(node) + 13);

    const dragBehavior = d3.drag().filter(event => !event.button && event.type === 'mousedown')
      .on('start', (event, node) => { if (!event.active) simulation.alphaTarget(.18).restart(); node.fx = node.x; node.fy = node.y; clearHover?.(); })
      .on('drag', (event, node) => { node.fx = event.x; node.fy = event.y; })
      .on('end', (event, node) => { if (!event.active) simulation.alphaTarget(0); node.fx = null; node.fy = null; });
    nodeSelection.call(dragBehavior);

    simulation?.stop();
    const linkForce = d3.forceLink(edges).id(node => node.id).distance(92).strength(.55);
    simulation = d3.forceSimulation(nodes).randomSource(d3.randomLcg(0.38))
      .force('link', linkForce)
      .force('charge', d3.forceManyBody().strength(-270))
      .force('cluster-x', d3.forceX(node => node.clusterX).strength(.12))
      .force('cluster-y', d3.forceY(node => node.clusterY).strength(.12))
      .force('collide', d3.forceCollide(node => Math.max(nodeRadius(node) + 17, (node.shortLabel || node.identifier).length * 3.6)).iterations(2))
      .stop();
    const paint = () => {
      edgeSelection.select('.line').attr('d', linePath);
      edgeSelection.select('.hit').attr('d', linePath);
      nodeSelection.attr('transform', node => `translate(${finite(node.x)},${finite(node.y)})`);
    };
    simulation.on('tick', paint);
    if (fit || reducedMotion) simulation.tick(160);
    else simulation.alpha(1).restart();
    paint();
    edgeSelection.classed('selected', edge => activeSelection?.kind === 'edge' && activeSelection.id === edge.id);
    nodeSelection.classed('selected', node => activeSelection?.kind === 'node' && activeSelection.id === node.id);
    if (activeSelection) showSelection(activeSelection.kind, activeSelection.id);

    if (!transform) transform = d3.zoomIdentity;
    if (fit) fitGraph();
  };

  return {
    render,
    zoom(factor) {
      if (!svg || !zoomBehavior) return;
      const step = factor > 1 ? 1.25 : .8;
      svg.transition().duration(reducedMotion ? 0 : 180).call(zoomBehavior.scaleBy, step);
    },
    fit() { fitGraph(true); },
    reorganize() {
      if (!nodes.length) return;
      render({ nodes: nodes.map(({ x, y, vx, vy, fx, fy, index, ...node }) => node), edges: edges.map(edge => ({ ...edge, sourceId: edge.sourceId, targetId: edge.targetId })) }, true, true);
    },
    setSelection(selection) {
      if (!selection) { this.clearSelection(); return; }
      if (nodes.some(node => node.id === selection.id) || edges.some(edge => edge.id === selection.id)) showSelection(selection.kind, selection.id);
    },
    reset() {
      renderGeneration++;
      clearTimeout(touchHold);
      touchDragCleanup?.();
      simulation?.stop(); simulation = null;
      nodes = []; edges = []; transform = null; activeSelection = null;
      edgeLayer?.selectAll('*').remove();
      nodeLayer?.selectAll('*').remove();
      if (svg) svg.interrupt().call(zoomBehavior.transform, d3.zoomIdentity);
    },
    clearSelection() {
      activeSelection = null;
      layer?.selectAll('.selected,.dim').classed('selected', false).classed('dim', false);
    },
    dispose() {
      renderGeneration++;
      clearTimeout(touchHold);
      touchDragCleanup?.();
      simulation?.stop();
      resizeObserver?.disconnect();
      svg?.on('.zoom', null).remove();
      svg = layer = edgeLayer = nodeLayer = null;
    }
  };
}
