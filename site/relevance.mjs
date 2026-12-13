import { analyze } from './relevance-analysis.mjs';
import { createGraph } from './relevance-graph.mjs';

const examples = [
  ['Ekspresi & pers', 'Apa yang perlu saya baca tentang pers dan kebebasan berekspresi?'],
  ['Isu lingkungan', 'Peraturan terkait limbah dan lingkungan hidup'],
  ['UU Pers', 'UU 40 1999 pers']
];
const esc = value => String(value ?? '').replace(/[&<>"']/g, char => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
}[char]));
const edgeTypeLabel = type => ({
  'Direct legal reference': 'Rujukan hukum langsung',
  'Related elements': 'Unsur terkait',
  'Supporting provision': 'Ketentuan pendukung',
  'Alternative basis': 'Dasar alternatif',
  Exception: 'Pengecualian',
  Procedure: 'Prosedur',
  Interpretation: 'Penafsiran',
  'Amendment or replacement': 'Perubahan atau penggantian',
  'Conditional context': 'Konteks bersyarat'
}[type] || type);
const entityTypeLabel = type => ({
  provision: 'Pasal atau ketentuan', instrument: 'Peraturan', decision: 'Putusan', jurisprudence: 'Yurisprudensi'
}[type] || 'Ketentuan hukum');

export function renderRelevance() {
  return {
    title: 'Peta Relevansi',
    html: `<section class="kg-workspace" aria-label="Peta relevansi hukum">
      <div class="kg-toolbar" aria-label="Kontrol peta">
        <button type="button" data-zoom="in" aria-label="Perbesar peta" disabled>＋</button>
        <button type="button" data-zoom="out" aria-label="Perkecil peta" disabled>−</button>
        <button type="button" data-fit disabled>Tampilkan semua</button>
        <button type="button" data-reorganize disabled>Susun ulang</button>
        <button type="button" data-explore disabled aria-expanded="false">Jelajahi graf</button>
        <button type="button" data-reset>Analisis baru</button>
        <span class="kg-demo">Simulasi lokal · tanpa model AI</span>
        <div class="kg-legend" aria-label="Skala relevansi" hidden>
          <span>Relevansi rendah</span><i aria-hidden="true"></i><span>Relevansi tinggi</span>
        </div>
      </div>
      <div class="kg-canvas" role="region" aria-label="Kanvas graf">
        <div class="kg-empty">
          <h1>Temukan keterkaitan hukum</h1>
          <p>Jelaskan kasus atau pertanyaan hukum untuk menemukan pasal dan peraturan yang saling berkaitan.</p>
          <div class="kg-examples" aria-label="Contoh pertanyaan">${examples.map(([label]) => `<button type="button" data-example="${esc(label)}">${esc(label)}</button>`).join('')}</div>
        </div>
        <div class="kg-graph" aria-live="off"></div>
        <div class="kg-graph-error" role="status" hidden><span>Graf belum dapat ditampilkan.</span><button type="button" data-graph-retry>Coba muat graf lagi</button></div>
        <div class="kg-tooltip" role="status" hidden></div>
      </div>
      <form class="kg-composer">
        <label class="sr-only" for="kg-prompt">Pertanyaan hukum</label>
        <textarea id="kg-prompt" rows="1" placeholder="Jelaskan kasus atau tanyakan keterkaitan hukum..."></textarea>
        <button class="btn primary" type="submit">Kirim</button>
        <button type="button" data-cancel hidden>Batalkan</button>
        <button type="button" data-retry hidden>Coba lagi</button>
        <span class="kg-status" role="status" aria-live="polite"></span>
      </form>
      <aside class="kg-drawer" hidden aria-label="Detail graf" aria-live="polite">
        <header><h2 data-drawer-title></h2><button type="button" data-close aria-label="Tutup detail">×</button></header>
        <div data-drawer-body></div>
      </aside>
    </section>`
  };
}

export function bindRelevance(root, route, { announce } = {}) {
  const ws = root.querySelector('.kg-workspace');
  const canvas = ws.querySelector('.kg-canvas');
  const empty = ws.querySelector('.kg-empty');
  const form = ws.querySelector('.kg-composer');
  const input = form.querySelector('textarea');
  const status = form.querySelector('.kg-status');
  const drawer = ws.querySelector('.kg-drawer');
  const drawerTitle = ws.querySelector('[data-drawer-title]');
  const drawerBody = ws.querySelector('[data-drawer-body]');
  const tip = ws.querySelector('.kg-tooltip');
  const graphError = ws.querySelector('.kg-graph-error');
  const legend = ws.querySelector('.kg-legend');
  const events = new AbortController();
  let snapshot = null;
  let controller = null;
  let requestId = 0;
  let failedRequest = null;
  let selection = null;
  let hoverTimer = 0;
  let returnFocus = null;
  const graphButtons = [...ws.querySelectorAll('[data-zoom], [data-fit], [data-reorganize]')];
  const presetButtons = [...ws.querySelectorAll('[data-example]')];
  const exploreButton = ws.querySelector('[data-explore]');
  function setGraphControls({ graphReady = false, dataReady = false } = {}) {
    graphButtons.forEach(button => { button.disabled = !graphReady; });
    exploreButton.disabled = !dataReady;
  }
  const preferenceObserver = new MutationObserver(() => {
    if (snapshot) graph.render(snapshot, false).catch(() => { graphError.hidden = false; });
  });
  preferenceObserver.observe(document.body, { attributes: true, attributeFilter: ['class'] });

  const graph = createGraph(ws.querySelector('.kg-graph'), {
    select: (kind, id) => select(kind, id),
    hover: showHover,
    clearHover: hideHover,
    clearSelection: () => setDrawer(false, { restoreFocus: false })
  });

  function find(kind, id, source = snapshot) {
    return kind === 'node' ? source?.nodes.find(item => item.id === id) : source?.edges.find(item => item.id === id);
  }

  function sourceLink(source) {
    if (!source || !/^https:\/\/(?:www\.)?peraturan\.go\.id\//i.test(source.url)) return '';
    return `<a href="${esc(source.url)}" target="_blank" rel="noopener">${esc(source.title || source.url)} ↗</a>`;
  }

  function renderSources(ids = []) {
    const sources = (ids || []).map(id => snapshot?.sources.find(source => source.id === id)).filter(Boolean);
    return sources.length ? `<h3>Sumber</h3><ul>${sources.map(source => `<li>${sourceLink(source)}${source.locator ? ` <span>${esc(source.locator)}</span>` : ''}</li>`).join('')}</ul>` : '<p>Sumber resmi belum tercatat untuk bagian ini.</p>';
  }

  function setDrawer(open, { focus = false, trigger = document.activeElement, restoreFocus = true } = {}) {
    if (open) hideHover();
    if (open && drawer.hidden) returnFocus = trigger;
    drawer.hidden = !open;
    ws.classList.toggle('has-drawer', open);
    ws.querySelector('[data-explore]').setAttribute('aria-expanded', String(open && drawer.dataset.mode === 'explore'));
    if (open && focus) drawer.querySelector('[data-close]').focus();
    if (!open) {
      drawer.dataset.mode = '';
      selection = null;
      graph.setSelection?.(null);
      if (restoreFocus && returnFocus?.isConnected) returnFocus.focus();
      returnFocus = null;
    }
  }

  function relatedButtons(kind, item) {
    const ids = kind === 'edge'
      ? [item.sourceId, item.targetId].map(id => ({ kind: 'node', id }))
      : snapshot.edges.filter(edge => edge.sourceId === item.id || edge.targetId === item.id).map(edge => ({ kind: 'edge', id: edge.id }));
    if (!ids.length) return '<p>Tidak ada hubungan lain dalam graf ini.</p>';
    return `<h3>${kind === 'edge' ? 'Ketentuan terkait' : 'Hubungan terkait'}</h3><ul class="kg-related">${ids.map(ref => {
      const related = find(ref.kind, ref.id);
      const label = ref.kind === 'node' ? related?.identifier : `${edgeTypeLabel(related?.type || 'Hubungan')} · ${find('node', related?.sourceId)?.identifier || ''}`;
      return related ? `<li><button type="button" data-related="${ref.kind}" data-id="${esc(ref.id)}">${esc(label)}</button></li>` : '';
    }).join('')}</ul>`;
  }

  function showDetail(kind, id, { focus = false, trigger } = {}) {
    const item = find(kind, id);
    if (!item) return;
    selection = { kind, id };
    drawer.dataset.mode = 'detail';
      drawerTitle.textContent = kind === 'node' ? item.identifier : edgeTypeLabel(item.type);
    if (kind === 'node') {
      const official = item.officialText;
      drawerBody.innerHTML = `<p class="kg-kicker">${esc(entityTypeLabel(item.entityType))}${item.topic ? ` · ${esc(item.topic)}` : ''}</p>
        <h3>${esc(item.regulationName || item.regulationId || '')}</h3>
        <p>${esc(item.explanation)}</p>
        ${official?.text ? `<blockquote>${esc(official.text)}</blockquote>` : '<p class="kg-limitation">Teks resmi belum tersedia pada demo. Buka sumber resmi untuk memeriksa naskah dan lokator ketentuan.</p>'}
        ${item.conditions ? `<h3>Kondisi</h3><p>${esc(item.conditions)}</p>` : ''}
        ${item.factsToVerify ? `<h3>Fakta yang perlu diperiksa</h3><p>${esc(item.factsToVerify)}</p>` : ''}
        ${item.validity ? `<p><strong>Status:</strong> ${esc(item.validity.status || 'Belum diketahui')} ${esc(item.validity.version || '')}</p>` : '<p><strong>Status dan versi:</strong> belum diketahui.</p>'}
        ${renderSources([official?.sourceId, ...(item.sourceIds || [])].filter(Boolean))}
        ${relatedButtons(kind, item)}`;
    } else {
      const endpoint = id => find('node', id);
      drawerBody.innerHTML = `<p class="kg-kicker">${esc(item.evidenceKind || 'Hubungan')} · ${item.directed ? 'berarah' : 'tidak berarah'}</p>
        <h3>${esc(endpoint(item.sourceId)?.identifier || 'Ketentuan')} ${item.directed ? '→' : '↔'} ${esc(endpoint(item.targetId)?.identifier || 'Ketentuan')}</h3>
        <p>${esc(item.tooltip || '')}</p><p>${esc(item.explanation || '')}</p>
        ${item.implications ? `<h3>Implikasi kontekstual</h3><p>${esc(item.implications)}</p>` : ''}
        ${item.limitations ? `<h3>Batasan</h3><p>${esc(item.limitations)}</p>` : ''}
        ${renderSources(item.supportingSourceIds)}${relatedButtons(kind, item)}`;
    }
    setDrawer(true, { focus, trigger });
    graph.setSelection?.(selection);
  }

  function select(kind, id) { showDetail(kind, id, { focus: true, trigger: document.activeElement }); }

  function showExplorer({ focus = true, trigger = document.activeElement } = {}) {
    if (!snapshot) {
      status.textContent = 'Kirim pertanyaan untuk membuat graf yang dapat dijelajahi.';
      input.focus();
      return;
    }
    selection = null;
    drawer.dataset.mode = 'explore';
      drawerTitle.textContent = 'Jelajahi graf';
    drawerBody.innerHTML = `<p class="kg-kicker">Daftar tanpa peringkat. Pilih ketentuan atau hubungan untuk melihat detail.</p>
      <h3>Ketentuan</h3><ul class="kg-explorer">${snapshot.nodes.map(node => `<li><button type="button" data-related="node" data-id="${esc(node.id)}">${esc(node.identifier)} · ${esc(node.regulationName || '')}</button></li>`).join('')}</ul>
      <h3>Hubungan</h3><ul class="kg-explorer">${snapshot.edges.map(edge => `<li><button type="button" data-related="edge" data-id="${esc(edge.id)}">${esc(edgeTypeLabel(edge.type))} · ${esc(find('node', edge.sourceId)?.identifier || '')} → ${esc(find('node', edge.targetId)?.identifier || '')}</button></li>`).join('') || '<li>Tidak ada hubungan yang didukung.</li>'}</ul>`;
    setDrawer(true, { focus, trigger });
  }

  function showHover(kind, id, event) {
    if (selection || !drawer.hidden) return;
    clearTimeout(hoverTimer);
    const rect = canvas.getBoundingClientRect();
    const targetRect = event?.type === 'focus' ? event.currentTarget?.getBoundingClientRect?.() : null;
    const pointerX = targetRect ? targetRect.left + targetRect.width / 2 : (Number(event?.clientX) || rect.left + 20);
    const pointerY = targetRect ? targetRect.top + targetRect.height / 2 : (Number(event?.clientY) || rect.top + 20);
    const reveal = () => {
      if (selection || !drawer.hidden) return;
      const item = find(kind, id);
      if (!item) return;
      const label = kind === 'node' ? `${item.identifier} · ${item.topic || ''} · ${item.explanation}` : `${item.type} · ${item.tooltip}`;
      tip.textContent = label;
      tip.hidden = false;
      tip.style.left = `${Math.max(8, Math.min(pointerX - rect.left, rect.width - Math.min(280, rect.width - 16)))}px`;
      tip.style.top = `${Math.max(8, Math.min(pointerY - rect.top, rect.height - 110))}px`;
    };
    hoverTimer = window.setTimeout(reveal, kind === 'edge' ? 250 : 0);
  }

  function hideHover() { clearTimeout(hoverTimer); tip.hidden = true; }

  function requestRender(next, initial) {
    return graph.render(next, initial);
  }

  async function runAnalysis(text, { retry = false, previousContext: retryContext } = {}) {
    const prompt = String(text || '').trim();
    if (!prompt || controller) return;
    const ownId = ++requestId;
    const priorDraft = input.value;
    const previousContext = retry ? retryContext : (snapshot?.context ?? null);
    const activeController = new AbortController();
    controller = activeController;
    presetButtons.forEach(button => { button.disabled = true; });
    failedRequest = null;
    ws.querySelector('[data-retry]').hidden = true;
    ws.querySelector('[data-cancel]').hidden = false;
    status.textContent = snapshot ? 'Memperbarui…' : 'Menganalisis…';
    ws.setAttribute('aria-busy', 'true');
    try {
      const next = await analyze({ prompt, previousContext, signal: activeController.signal });
      if (ownId !== requestId || activeController.signal.aborted) return;
      if (!next || !['complete', 'partial', 'empty'].includes(next.status)) throw new Error('Respons analisis tidak valid');
      if (next.status === 'empty') {
        status.textContent = snapshot ? (next.message || 'Tidak ditemukan rujukan tambahan; graf sebelumnya tetap tersedia.') : (next.message || 'Belum ada rujukan dalam koleksi demo.');
        return;
      }
      // Commit only after analysis and validation finish. A failed renderer leaves this snapshot available in the explorer.
      snapshot = next;
      legend.hidden = false;
      setGraphControls({ dataReady: true });
      empty.hidden = true;
      ws.classList.add('has-graph');
      input.placeholder = 'Perluas analisis atau tanyakan keterkaitan hukum lainnya...';
      const wasExploring = !drawer.hidden && drawer.dataset.mode === 'explore';
      if (selection && !find(selection.kind, selection.id, next)) {
        selection = null;
        setDrawer(false);
      } else if (selection) showDetail(selection.kind, selection.id);
      else if (wasExploring) showExplorer({ focus: false });
      graphError.hidden = true;
      let renderFailed = false;
      try {
        await requestRender(snapshot, !ws.dataset.hasRendered);
        ws.dataset.hasRendered = 'true';
        setGraphControls({ graphReady: true, dataReady: true });
      } catch {
        renderFailed = true;
        graphError.hidden = false;
      }
      status.textContent = renderFailed
        ? 'Analisis selesai, tetapi graf belum dapat ditampilkan. Coba muat ulang atau buka Jelajahi graf.'
        : (next.status === 'partial' ? (next.message || 'Graf berisi data yang lolos pemeriksaan dan catatan keterbatasan.') : (next.message || 'Graf diperbarui.'));
      announce?.(renderFailed ? 'Analisis selesai. Graf belum dapat ditampilkan; gunakan Jelajahi graf.' : 'Graf hukum diperbarui.');
    } catch (error) {
      if (ownId === requestId && error?.name !== 'AbortError') {
        failedRequest = { prompt, previousContext };
        status.textContent = 'Analisis gagal. Anda dapat mencoba kembali.';
        ws.querySelector('[data-retry]').hidden = false;
      }
    } finally {
      if (ownId === requestId) {
        controller = null;
        ws.querySelector('[data-cancel]').hidden = true;
        ws.removeAttribute('aria-busy');
        presetButtons.forEach(button => { button.disabled = false; });
        if (activeController.signal.aborted && input.value === prompt) input.value = priorDraft;
      }
    }
  }

  form.addEventListener('submit', event => { event.preventDefault(); runAnalysis(input.value); }, { signal: events.signal });
  input.addEventListener('input', () => {
    input.style.height = 'auto';
    const lineHeight = Number.parseFloat(getComputedStyle(input).lineHeight) || 24;
    input.style.height = `${Math.min(input.scrollHeight, lineHeight * 4 + 16)}px`;
  }, { signal: events.signal });
  input.addEventListener('keydown', event => {
    if (event.key === 'Enter' && !event.shiftKey && !event.isComposing) {
      event.preventDefault(); form.requestSubmit();
    }
  }, { signal: events.signal });
  input.addEventListener('focus', () => {
    if (matchMedia('(max-width: 650px)').matches && !drawer.hidden) setDrawer(false, { restoreFocus: false });
  }, { signal: events.signal });
  presetButtons.forEach(button => button.addEventListener('click', () => {
    const example = examples.find(([label]) => label === button.dataset.example);
    if (!example) return;
    input.value = example[1];
    input.dispatchEvent(new Event('input', { bubbles: true }));
    input.focus();
    input.setSelectionRange(input.value.length, input.value.length);
  }, { signal: events.signal }));
  ws.querySelector('[data-cancel]').addEventListener('click', () => { if (controller) { requestId++; controller.abort(); controller = null; presetButtons.forEach(button => { button.disabled = false; }); status.textContent = 'Analisis dibatalkan.'; ws.querySelector('[data-cancel]').hidden = true; ws.removeAttribute('aria-busy'); } }, { signal: events.signal });
  ws.querySelector('[data-retry]').addEventListener('click', () => { if (failedRequest) runAnalysis(failedRequest.prompt, { retry: true, previousContext: failedRequest.previousContext }); }, { signal: events.signal });
  ws.querySelector('[data-graph-retry]').addEventListener('click', async () => {
    if (!snapshot) return;
    graphError.hidden = true;
    try { await requestRender(snapshot, !ws.dataset.hasRendered); ws.dataset.hasRendered = 'true'; setGraphControls({ graphReady: true, dataReady: true }); status.textContent = 'Graf berhasil dimuat.'; }
    catch { graphError.hidden = false; status.textContent = 'Graf belum dapat ditampilkan. Daftar Jelajahi graf tetap tersedia.'; }
  }, { signal: events.signal });
  ws.querySelector('[data-close]').addEventListener('click', () => setDrawer(false), { signal: events.signal });
  ws.querySelector('[data-explore]').addEventListener('click', event => showExplorer({ trigger: event.currentTarget }), { signal: events.signal });
  drawerBody.addEventListener('click', event => {
    const button = event.target.closest('[data-related]');
    if (button) showDetail(button.dataset.related, button.dataset.id, { trigger: button, focus: true });
  }, { signal: events.signal });
  ws.querySelector('[data-fit]').addEventListener('click', () => snapshot && graph.fit?.(), { signal: events.signal });
  ws.querySelector('[data-reorganize]').addEventListener('click', () => snapshot && graph.reorganize?.(), { signal: events.signal });
  ws.querySelector('[data-zoom="in"]').addEventListener('click', () => graph.zoom(1.25), { signal: events.signal });
  ws.querySelector('[data-zoom="out"]').addEventListener('click', () => graph.zoom(.8), { signal: events.signal });
  ws.querySelector('[data-reset]').addEventListener('click', () => {
    requestId++; controller?.abort(); controller = null; failedRequest = null; snapshot = null; selection = null;
    presetButtons.forEach(button => { button.disabled = false; });
    graph.reset?.(); ws.dataset.hasRendered = ''; graphError.hidden = true; empty.hidden = false;
    legend.hidden = true;
    setGraphControls();
    ws.classList.remove('has-graph'); setDrawer(false); input.value = '';
    input.placeholder = 'Jelaskan kasus atau tanyakan keterkaitan hukum...'; status.textContent = '';
    ws.querySelector('[data-retry]').hidden = true; input.focus();
  }, { signal: events.signal });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && !drawer.hidden) { setDrawer(false); }
  }, { signal: events.signal });

  const updateViewport = () => {
    const height = window.visualViewport?.height || window.innerHeight;
    ws.style.setProperty('--kg-viewport-height', `${height}px`);
    document.documentElement.style.setProperty('--kg-viewport-height', `${height}px`);
  };
  updateViewport();
  window.addEventListener('resize', updateViewport, { signal: events.signal });
  window.visualViewport?.addEventListener('resize', updateViewport, { signal: events.signal });

  // Legacy example links only populate the editor; submission remains explicit.
  const legacy = new URLSearchParams(location.hash.split('?')[1] || '').get('contoh');
  if (legacy) {
    const match = examples.find(([label]) => label.toLowerCase() === legacy.toLowerCase()) || examples.find(([, prompt]) => prompt.toLowerCase().includes(legacy.toLowerCase()));
    if (match) input.value = match[1];
  }

  return () => {
    requestId++; controller?.abort(); controller = null; clearTimeout(hoverTimer);
    document.documentElement.style.removeProperty('--kg-viewport-height');
    preferenceObserver.disconnect();
    events.abort(); graph.dispose();
  };
}
