import { useState } from 'react';
import { ArrowRight, Check, FileText, Plus, RotateCcw, Save, ShieldAlert } from 'lucide-react';
import Button from '../../components/Button.jsx';
import Input from '../../components/Input.jsx';
import { loadPublicationState, savePublicationState } from '../../domain/publication-store.js';
import { DATA_ENTRIES_STORAGE_KEY, readDataEntries, saveDataEntry } from '../../domain/data-store.js';
import { routeHref } from '../../routes.js';

const panel = 'rounded-panel border border-border bg-surface';
const navItems = [['', 'Ringkasan'], ['konversi', 'Konversi'], ['data', 'Data Pidana'], ['konten', 'Konten']];
const editorRoles = ['Super Admin', 'Admin'];
const kinds = ['UU', 'PP', 'Peraturan teknis'];
const categories = ['Harta benda', 'Orang', 'Ketertiban umum', 'Lingkungan hidup', 'Ekspresi'];
const intakeSample = `CONTOH FIKSI — BUKAN NASKAH RESMI\nBUKU KESATU\nPENGELOLAAN ARSIP (CONTOH)\n\nBAB I\nKETENTUAN SIMULASI\n\nBagian Kesatu\nContoh Struktur\n\nParagraf 1\nTeks Placeholder\n\nPasal 1\n[PLACEHOLDER FIKSI] Setiap ketentuan dalam naskah contoh ini hanya digunakan untuk mendemonstrasikan struktur editor dan bukan merupakan norma hukum.\n\nPasal 2\n[PLACEHOLDER FIKSI] Isi ini tidak menggambarkan peraturan perundang-undangan yang berlaku.`;

function clone(value) { return JSON.parse(JSON.stringify(value)); }
function slug(value) { return String(value || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''); }
function parseText(text) {
  const marker = /^(BUKU\b.*|BAB\b.*|BAGIAN\b.*|PARAGRAF\b.*|Pasal\s+\d+[A-Za-z]?(?:\s*\[[^\]]+\])?)[ \t]*$/gim;
  const hits = [...String(text || '').matchAll(marker)];
  return hits.map((hit, index) => {
    const start = hit.index;
    const end = hits[index + 1]?.index ?? text.length;
    const chunk = text.slice(start, end).trim();
    const newline = chunk.indexOf('\n');
    const label = chunk.slice(0, newline < 0 ? undefined : newline).trim();
    return {
      id: `${slug(label) || `bagian-${index + 1}`}-${index + 1}`,
      label,
      text: newline < 0 ? '' : chunk.slice(newline + 1).trim(),
      explanation: '', legal: '', history: '', annotation: '',
    };
  });
}
function freshId(prefix) { return `${prefix}-${globalThis.crypto?.randomUUID?.() || Date.now().toString(36)}`; }
function formatDate(value) {
  try { return new Intl.DateTimeFormat('id-ID', { dateStyle: 'medium', timeStyle: 'short' }).format(new Date(value)); }
  catch { return '—'; }
}
function basePath(sub = '') { return routeHref(['cms', ...(sub ? sub.split('/') : [])]); }

function Field({ id, label, children, hint, className = '' }) {
  return <div className={`space-y-2 ${className}`}>
    <label htmlFor={id} className="block text-sm font-medium">{label}</label>
    {children}
    {hint && <p className="text-xs leading-5 text-muted">{hint}</p>}
  </div>;
}
function TextInput({ id, name, label, defaultValue, value, onChange, required, maxLength, type = 'text', min, max, hint, className }) {
  return <Field id={id} label={label} hint={hint} className={className}>
    <Input id={id} name={name} {...(value === undefined ? { defaultValue } : { value })} onChange={onChange} required={required} maxLength={maxLength} type={type} min={min} max={max} className="text-base sm:text-sm" />
  </Field>;
}
function TextAreaField({ id, name, label, defaultValue, value, onChange, required, maxLength = 100000, rows = 5, hint }) {
  return <Field id={id} label={label} hint={hint}>
    <textarea id={id} name={name} {...(value === undefined ? { defaultValue } : { value })} onChange={onChange} required={required} maxLength={maxLength} rows={rows} className="w-full rounded-control border border-control-border bg-surface px-3 py-2 text-base leading-6 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus sm:text-sm" />
  </Field>;
}
function SelectField({ id, name, label, defaultValue, options, empty, required, onChange, value }) {
  return <Field id={id} label={label}>
    <select id={id} name={name} required={required} {...(value === undefined ? { defaultValue } : { value })} onChange={onChange} className="min-h-11 w-full rounded-control border border-control-border bg-surface px-3 py-2 text-base focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus sm:text-sm">
      {empty && <option value="">{empty}</option>}{options.map((option) => <option key={option} value={option}>{option}</option>)}
    </select>
  </Field>;
}
function PageTitle({ title, children }) {
  return <header className="mb-8 max-w-3xl space-y-3"><h2 className="text-2xl tracking-tight sm:text-3xl">{title}</h2>{children && <p className="leading-7 text-muted">{children}</p>}</header>;
}
function statusLabel(status) { return status === 'published' ? 'Terbit' : 'Draft'; }
function logActivity(state, text) {
  state.activity.unshift({ text, role: state.role || 'Admin', when: new Date().toISOString() });
  state.activity = state.activity.slice(0, 60);
}

export function StudioPage({ route }) {
  const [storedState, setStoredState] = useState(() => clone(loadPublicationState()));
  const [notice, setNotice] = useState('');
  const [contentFormOpen, setContentFormOpen] = useState(false);
  const state = storedState;
  const path = route?.path || [];
  const page = path[1] || '';
  const docId = page === 'edit' ? path[2] : '';
  const isAdmin = state.role === 'Admin';

  function persist(next) {
    try {
      savePublicationState(next);
      setStoredState(next);
      setNotice('Perubahan tersimpan hanya di browser ini.');
      return true;
    } catch (error) {
      setNotice(error?.message || 'Perubahan tidak dapat disimpan.');
      return false;
    }
  }
  function update(change) {
    const next = clone(state);
    change(next);
    persist(next);
  }
  function addLog(next, message) { logActivity(next, message); }
  function switchRole(role) {
    update((next) => { next.role = role; addLog(next, 'Mengubah peran simulasi'); });
  }
  function requireSuperAdmin(action) {
    if (state.role === 'Super Admin') return true;
    setNotice(`Aksi “${action}” memerlukan peran simulasi Super Admin.`);
    return false;
  }

  const currentPath = page === 'edit' ? 'konversi' : page;
  const publishedDatasetCount = readDataEntries().length;
  const docs = Array.isArray(state.docs) ? state.docs : [];
  const content = Array.isArray(state.content) ? state.content : [];
  const crimes = Array.isArray(state.crimes) ? state.crimes : [];

  return <div className="mx-auto w-full max-w-6xl px-5 py-8 sm:px-8 sm:py-12">
    <div className="mb-8 flex flex-wrap items-start justify-between gap-5">
      <div className="max-w-2xl"><h1 className="text-3xl tracking-tight sm:text-4xl">Studio editorial</h1><p className="mt-3 leading-7 text-muted">Ruang kerja simulasi untuk menyusun, meninjau, dan menerbitkan materi contoh di browser ini.</p></div>
      <Field id="studio-role" label="Peran simulasi" className="w-full max-w-xs sm:w-auto">
        <select id="studio-role" value={state.role || 'Super Admin'} onChange={(event) => switchRole(event.target.value)} className="min-h-11 w-full rounded-control border border-control-border bg-surface px-3 py-2 text-base focus-visible:outline-2 focus-visible:outline-focus sm:w-auto sm:text-sm">
          {editorRoles.map((role) => <option key={role}>{role}</option>)}
        </select>
      </Field>
    </div>
    <nav aria-label="Navigasi Studio Editorial" className="mb-8 flex flex-wrap gap-1 border-b border-border">
      {navItems.map(([pathPart, label]) => <a key={pathPart} href={basePath(pathPart)} aria-current={currentPath === pathPart ? 'page' : undefined} className={`inline-flex min-h-11 items-center border-b-2 border-transparent px-3 text-sm underline decoration-transparent underline-offset-4 transition-colors hover:decoration-current aria-[current=page]:font-medium aria-[current=page]:text-highlight-ink aria-[current=page]:underline aria-[current=page]:decoration-current ${pathPart === 'akun' && isAdmin ? 'hidden' : ''}`}>{label}</a>)}
      {!isAdmin && <a href={basePath('akun')} aria-current={currentPath === 'akun' ? 'page' : undefined} className="inline-flex min-h-11 items-center border-b-2 border-transparent px-3 text-sm underline decoration-transparent underline-offset-4 transition-colors hover:decoration-current aria-[current=page]:font-medium aria-[current=page]:text-highlight-ink aria-[current=page]:underline aria-[current=page]:decoration-current">Akun & aktivitas</a>}
    </nav>
    {notice && <p role="status" aria-live="polite" className="mb-5 rounded-control border border-border bg-subtle px-4 py-3 text-sm leading-6">{notice}</p>}
    <p className="mb-8 rounded-panel border border-border bg-subtle p-4 text-sm leading-6"><strong>Lingkup demo:</strong> perubahan disimpan di browser ini saja. Gunakan naskah, data, dan identitas fiktif; jangan masukkan data perkara nyata atau informasi pribadi.</p>

    {page === 'konversi' ? <IntakePage state={state} persist={persist} navigate={(id) => { window.location.hash = basePath(`edit/${encodeURIComponent(id)}`); }} setNotice={setNotice} />
      : page === 'edit' ? <EditorPage key={docId} docId={docId} route={route} state={state} update={update} requireSuperAdmin={requireSuperAdmin} setNotice={setNotice} />
      : page === 'data' ? <DataPage state={state} update={update} requireSuperAdmin={requireSuperAdmin} publishedDatasetCount={publishedDatasetCount} />
      : page === 'akun' ? <AccountsPage state={state} requireSuperAdmin={requireSuperAdmin} />
      : page === 'konten' ? <ContentPage state={state} update={update} requireSuperAdmin={requireSuperAdmin} openForm={contentFormOpen} setOpenForm={setContentFormOpen} />
      : <DashboardPage state={state} docs={docs} content={content} crimes={crimes} />}
    <footer className="mt-10 border-t border-border pt-5 text-sm leading-6 text-muted">Demo statis · perubahan hanya tersimpan di browser ini. Bukan sistem resmi dan bukan nasihat hukum.</footer>
  </div>;
}

function DashboardPage({ state, docs }) {
  const drafts = docs.filter((doc) => doc.status === 'draft').length;
  const published = docs.filter((doc) => doc.status === 'published').length;
  return <>
    <PageTitle title="Meja editorial">Alur contoh untuk menerima naskah fiktif, meninjau struktur, menambahkan catatan, lalu menerbitkan secara eksplisit.</PageTitle>
    <div className="mb-8 grid gap-3 sm:grid-cols-3">
      {[['Naskah lokal', docs.length], ['Draft', drafts], ['Terbit', published]].map(([label, count]) => <div key={label} className={`${panel} p-4`}><p className="text-sm text-muted">{label}</p><p className="mt-2 text-2xl tabular-nums">{count}</p></div>)}
    </div>
    <div className="mb-8 flex flex-wrap gap-3"><a href={basePath('konversi')} className="inline-flex min-h-11 items-center gap-2 rounded-control bg-primary px-4 py-2 text-sm text-on-primary hover:bg-primary-hover"><Plus aria-hidden="true" className="size-4" />Mulai konversi</a><a href={basePath('konten')} className="inline-flex min-h-11 items-center rounded-control border border-control-border bg-surface px-4 py-2 text-sm hover:bg-subtle">Kelola konten pendukung</a></div>
    <section aria-labelledby="work-title"><div className="mb-4 flex items-end justify-between gap-3"><h3 id="work-title" className="text-xl">Naskah di browser ini</h3><a href={basePath('konversi')} className="text-sm text-primary underline underline-offset-4">Tambah naskah</a></div>
      <div className="divide-y divide-border border-y border-border">{docs.length ? docs.map((doc) => <article key={doc.id} className="flex flex-wrap items-center justify-between gap-4 py-5"><div className="min-w-0"><p className="text-xs text-muted">{doc.kind || 'Peraturan'} {doc.number || '—'} / {doc.year || '—'} · {statusLabel(doc.status)}</p><h4 className="mt-1 text-lg">{doc.title}</h4><p className="mt-1 max-w-2xl text-sm leading-6 text-muted">{doc.summary || 'Ringkasan belum diisi.'}</p></div><a href={basePath(`edit/${encodeURIComponent(doc.id)}`)} className="inline-flex min-h-11 shrink-0 items-center gap-2 rounded-control border border-control-border px-4 py-2 text-sm hover:bg-subtle">Buka naskah <ArrowRight aria-hidden="true" className="size-4" /></a></article>) : <p className="py-5 text-sm text-muted">Belum ada naskah di browser ini.</p>}</div>
    </section>
    <section aria-labelledby="activity-title" className="mt-10"><h3 id="activity-title" className="mb-4 text-xl">Aktivitas terbaru</h3><ActivityList items={state.activity.slice(0, 6)} /></section>
  </>;
}

function IntakePage({ state, persist, navigate }) {
  const initial = { title: 'Peraturan Contoh Pengelolaan Arsip', kind: 'UU', number: 'CONTOH', year: '2026', topic: 'Contoh fiktif', source: 'Naskah fiktif buatan demo — bukan naskah resmi; tidak ada tautan sumber.', text: intakeSample };
  const [form, setForm] = useState(initial);
  const [parsed, setParsed] = useState(null);
  const [fileStatus, setFileStatus] = useState('File diproses hanya di browser; pilih .txt hingga 100 KB.');
  const [error, setError] = useState('');
  const change = (key, value) => setForm((current) => ({ ...current, [key]: value }));

  function preview(event) {
    event.preventDefault();
    setError('');
    const title = form.title.normalize('NFC').trim();
    const text = form.text.replace(/\r\n?/g, '\n').trim();
    if (title.length < 3 || title.length > 160 || !text || text.length > 100000) {
      setError('Judul harus berisi 3–160 karakter dan teks 1–100.000 karakter. Periksa isian lalu coba lagi.');
      return;
    }
    const units = parseText(text);
    if (!units.length) {
      setError('Belum ada penanda struktur yang dikenali. Tambahkan Buku, Bab, Bagian, Paragraf, atau Pasal pada awal baris.');
      setParsed(null);
      return;
    }
    setParsed({ ...form, title, text, year: Number(form.year), units });
  }

  function saveDraft() {
    if (!parsed) return;
    const next = clone(state);
    const doc = { ...parsed, id: freshId('doc'), status: 'draft', updated: new Date().toISOString(), publishedAt: null };
    next.docs.unshift(doc);
    logActivity(next, `Menyimpan draft: ${doc.title}`);
    if (persist(next)) navigate(doc.id);
  }

  async function loadFile(event) {
    const file = event.target.files?.[0];
    if (!file) return;
    if (!file.name.toLowerCase().endsWith('.txt') || file.size > 100000) {
      event.target.value = '';
      setFileStatus('File ditolak. Pilih berkas .txt berukuran maksimum 100 KB.');
      return;
    }
    try {
      const text = await file.text();
      change('text', text);
      setParsed(null);
      setFileStatus(`Teks dimuat lokal (${file.size.toLocaleString('id-ID')} byte). Nama file tidak disimpan.`);
    } catch {
      setFileStatus('File tidak dapat dibaca. Salin teks fiktif ke kolom teks untuk melanjutkan.');
    }
  }

  return <>
    <PageTitle title="Siapkan naskah untuk ditinjau">Parser sederhana mengenali penanda Buku, Bab, Bagian, Paragraf, dan Pasal. Semua hasil perlu diperiksa manusia.</PageTitle>
    <div className={`${panel} mb-6 p-5 sm:p-6`}><p className="font-medium">Batasan intake</p><p className="mt-2 text-sm leading-6 text-muted">Hanya teks terstruktur yang ditempel atau dibaca dari berkas .txt lokal. Demo tidak mengunggah berkas ke jaringan, tidak mengolah PDF/DOCX, dan tidak menjalankan OCR. Gunakan materi fiktif.</p></div>
    <form onSubmit={preview} className="space-y-5">
      <TextInput id="intake-title" label="Judul naskah" value={form.title} onChange={(event) => change('title', event.target.value)} required maxLength={160} />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <SelectField id="intake-kind" label="Jenis" value={form.kind} onChange={(event) => change('kind', event.target.value)} options={kinds} />
        <TextInput id="intake-number" label="Nomor" value={form.number} onChange={(event) => change('number', event.target.value)} maxLength={20} />
        <TextInput id="intake-year" label="Tahun" type="number" min={1900} max={2100} value={form.year} onChange={(event) => change('year', event.target.value)} required />
        <TextInput id="intake-topic" label="Topik" value={form.topic} onChange={(event) => change('topic', event.target.value)} maxLength={100} />
      </div>
      <TextInput id="intake-source" label="Sumber / keterangan" value={form.source} onChange={(event) => change('source', event.target.value)} maxLength={180} />
      <TextAreaField id="intake-text" label="Teks terstruktur" value={form.text} onChange={(event) => { change('text', event.target.value); setParsed(null); }} required rows={13} hint="Gunakan teks contoh fiktif atau isi sintetis; jangan tempel dokumen perkara atau informasi pribadi." />
      <div className="flex flex-wrap items-center gap-3">
        <Button variant="secondary" onClick={() => { setForm({ ...initial }); setParsed(null); setError(''); setFileStatus('Contoh fiktif dimuat.'); }}>Muat contoh fiktif</Button>
        <label htmlFor="intake-file" className="inline-flex min-h-11 cursor-pointer items-center rounded-control border border-control-border bg-surface px-4 py-2 text-sm hover:bg-subtle focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-focus">Pilih berkas .txt lokal</label>
        <input id="intake-file" type="file" accept=".txt,text/plain" onChange={loadFile} className="sr-only" />
        <Button type="submit"><FileText aria-hidden="true" className="mr-2 size-4" />Buat pratinjau</Button>
      </div>
      <p className="text-sm text-muted" aria-live="polite">{fileStatus}</p>
      {error && <p role="alert" className="rounded-control border border-border bg-subtle p-3 text-sm leading-6">{error}</p>}
    </form>
    {parsed && <section aria-labelledby="preview-title" className={`${panel} mt-8 p-5 sm:p-7`}>
      <div className="flex flex-wrap items-start justify-between gap-4"><div><h3 id="preview-title" className="text-xl">Pratinjau struktur</h3><p className="mt-2 text-sm leading-6 text-muted">{parsed.units.length} simpul dikenali. Parser ini hanya membantu demonstrasi struktur dan tidak memverifikasi naskah.</p></div><span className="rounded-full border border-border px-3 py-1 text-xs text-muted">Perlu verifikasi</span></div>
      <ol className="mt-5 divide-y divide-border border-y border-border">{parsed.units.map((unit) => <li key={unit.id} className="py-3"><h4 className="font-medium">{unit.label}</h4><p className="mt-1 whitespace-pre-wrap text-sm leading-6 text-muted">{unit.text.slice(0, 260)}{unit.text.length > 260 ? '…' : ''}</p></li>)}</ol>
      <Button className="mt-5" onClick={saveDraft}><Save aria-hidden="true" className="mr-2 size-4" />Simpan sebagai draft</Button>
    </section>}
  </>;
}

function EditorPage({ docId, route, state, update, requireSuperAdmin, setNotice }) {
  const doc = state.docs.find((item) => item.id === docId);
  if (!doc) return <><PageTitle title="Naskah tidak ditemukan">Tautan ini tidak cocok dengan naskah lokal yang tersedia.</PageTitle><a className="text-primary underline underline-offset-4" href={basePath('')}>Kembali ke studio</a></>;
  const preview = route?.query?.get('preview') === '1';

  function saveMetadata(event) {
    event.preventDefault();
    const data = Object.fromEntries(new FormData(event.currentTarget));
    update((next) => {
      const current = next.docs.find((item) => item.id === docId);
      if (!current) return;
      Object.assign(current, data, { title: String(data.title || '').normalize('NFC').trim(), year: Number(data.year), updated: new Date().toISOString() });
      if (current.status === 'published') { current.status = 'draft'; current.publishedAt = null; }
      logActivity(next, `Memperbarui metadata naskah: ${current.title}`);
    });
  }
  function togglePublish() {
    const isPublishing = doc.status !== 'published';
    if (!requireSuperAdmin(isPublishing ? 'menerbitkan naskah' : 'menarik naskah')) return;
    if (isPublishing && (!String(doc.title || '').trim() || !String(doc.text || '').trim() || !Array.isArray(doc.units) || !doc.units.length)) {
      setNotice('Naskah belum dapat diterbitkan: lengkapi judul, teks, dan struktur terlebih dahulu.');
      return;
    }
    update((next) => {
      const current = next.docs.find((item) => item.id === docId);
      current.status = isPublishing ? 'published' : 'draft';
      current.publishedAt = isPublishing ? new Date().toISOString() : null;
      current.updated = new Date().toISOString();
      logActivity(next, `${isPublishing ? 'Menerbitkan' : 'Menarik'}: ${current.title}`);
    });
  }
  function saveUnit(event, unitId) {
    event.preventDefault();
    const data = Object.fromEntries(new FormData(event.currentTarget));
    update((next) => {
      const current = next.docs.find((item) => item.id === docId);
      const unit = current?.units?.find((item) => item.id === unitId);
      if (!unit) return;
      Object.assign(unit, data);
      if (current.status === 'published') { current.status = 'draft'; current.publishedAt = null; }
      current.updated = new Date().toISOString();
      logActivity(next, `Memperbarui catatan ${unit.label}`);
    });
  }
  function addUnit() {
    update((next) => {
      const current = next.docs.find((item) => item.id === docId);
      current.units ||= [];
      const unit = { id: freshId('simpul'), label: 'Pasal baru', text: '', explanation: '', legal: '', history: '', annotation: '' };
      current.units.push(unit);
      if (current.status === 'published') { current.status = 'draft'; current.publishedAt = null; }
      logActivity(next, `Menambahkan simpul: ${unit.label}`);
    });
  }

  return <>
    <a href={basePath('')} className="text-sm text-primary underline underline-offset-4">← Kembali ke studio</a>
    <div className="mb-7 mt-5 flex flex-wrap items-start justify-between gap-4"><PageTitle title={doc.title}>{doc.kind} {doc.number}/{doc.year} · {statusLabel(doc.status)}</PageTitle><Button variant={doc.status === 'published' ? 'secondary' : 'primary'} onClick={togglePublish}>{doc.status === 'published' ? 'Tarik dari publik' : 'Terbitkan ke publik'}</Button></div>
    {doc.status === 'published' && <p className="mb-5 rounded-control border border-border bg-subtle p-4 text-sm leading-6">Simpan revisi sebagai draft akan menarik rekaman dari portal. Versi publik lama tidak diarsipkan dalam demo.</p>}
    <form onSubmit={saveMetadata} className="space-y-5 border-b border-border pb-8">
      <div className="grid gap-4 sm:grid-cols-2"><TextInput id="edit-title" name="title" label="Judul" defaultValue={doc.title} required maxLength={160} /><TextInput id="edit-topic" name="topic" label="Topik" defaultValue={doc.topic} maxLength={100} /><TextInput id="edit-number" name="number" label="Nomor" defaultValue={doc.number} maxLength={20} /><TextInput id="edit-year" name="year" label="Tahun" type="number" min={1900} max={2100} defaultValue={doc.year} /></div>
      <TextInput id="edit-summary" name="summary" label="Ringkasan" defaultValue={doc.summary} maxLength={600} />
      <TextInput id="edit-source" name="source" label="Sumber / keterangan" defaultValue={doc.source} maxLength={240} />
      <TextAreaField id="edit-text" name="text" label="Isi terstruktur" defaultValue={doc.text} rows={8} />
      <div className="flex flex-wrap gap-3"><Button type="submit"><Save aria-hidden="true" className="mr-2 size-4" />Simpan perubahan</Button><a href={routeHref(['cms', 'edit', docId], { preview: '1' })} className="inline-flex min-h-11 items-center rounded-control border border-control-border px-4 py-2 text-sm hover:bg-subtle">Pratinjau naskah</a></div>
    </form>
    {preview && <div className={`${panel} my-7 p-5 sm:p-7`}><h3 id="studio-preview-title" className="text-xl">Pratinjau naskah</h3><p className="mt-2 text-sm leading-6 text-muted">Tampilan lokal dari data yang tersimpan; status hukum perlu diperiksa pada sumber resmi.</p><div role="region" aria-labelledby="studio-preview-title" tabIndex={0} className="mt-4 max-h-96 overflow-auto rounded-control border border-border bg-subtle p-4"><pre className="whitespace-pre-wrap text-sm leading-6">{doc.text || 'Belum ada teks pada naskah ini.'}</pre></div></div>}
    <section className="mt-8" aria-labelledby="units-title"><div className="mb-5 flex flex-wrap items-end justify-between gap-3"><div><h3 id="units-title" className="text-xl">Struktur dan anotasi</h3><p className="mt-1 text-sm text-muted">Simpan setiap simpul secara terpisah. Perubahan pada naskah terbit mengubah statusnya menjadi draft.</p></div><Button variant="secondary" onClick={addUnit}><Plus aria-hidden="true" className="mr-2 size-4" />Tambah simpul</Button></div>
      <div className="space-y-5">{(doc.units || []).map((unit) => <UnitEditor key={unit.id} unit={unit} onSave={(event) => saveUnit(event, unit.id)} />)}</div>
      {!doc.units?.length && <p className={`${panel} p-5 text-sm text-muted`}>Belum ada unit struktur. Tambah simpul atau kembali ke konversi teks.</p>}
    </section>
  </>;
}
function UnitEditor({ unit, onSave }) {
  return <article className={`${panel} p-5 sm:p-6`}>
    <h4 className="text-balance text-lg">{unit.label}</h4>
    <form onSubmit={onSave} className="mt-4 space-y-4">
      <TextAreaField id={`${unit.id}-text`} name="text" label="Teks / koreksi" defaultValue={unit.text} rows={3} />
      <div className="grid gap-4 sm:grid-cols-2">{[['explanation', 'Penjelasan'], ['legal', 'Informasi hukum'], ['history', 'Riwayat'], ['annotation', 'Anotasi']].map(([key, label]) => <TextAreaField key={key} id={`${unit.id}-${key}`} name={key} label={label} defaultValue={unit[key]} rows={3} />)}</div>
      <Button type="submit" variant="secondary">Simpan catatan simpul</Button>
    </form>
  </article>;
}

function DataPage({ state, update, requireSuperAdmin, publishedDatasetCount }) {
  const [savedMessage, setSavedMessage] = useState('');
  const crimes = Array.isArray(state.crimes) ? state.crimes : [];
  function createCrime(event) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = Object.fromEntries(new FormData(form));
    const entry = { ...data, id: freshId('crime'), year: Number(data.year), published: new FormData(form).has('published') && state.role === 'Super Admin' };
    try {
      saveDataEntry(entry);
      update((next) => { next.crimes ||= []; next.crimes.unshift(entry); logActivity(next, `Menyimpan entri data pidana: ${entry.title}`); });
      form.reset();
      setSavedMessage('Entri sintetis tersimpan. Jika dipilih, rilis sudah tersedia pada dataset browser.');
    } catch (error) { setSavedMessage(error?.message || 'Entri tidak dapat disimpan. Periksa kolom wajib.'); }
  }
  function toggleRelease(entry) {
    if (!requireSuperAdmin('merilis dataset')) return;
    const nextEntry = { ...entry, published: !entry.published };
    try {
      saveDataEntry(nextEntry);
      update((next) => {
        const index = next.crimes?.findIndex((item) => item.id === entry.id) ?? -1;
        if (index >= 0) next.crimes[index] = nextEntry;
        logActivity(next, `${nextEntry.published ? 'Merilis' : 'Menarik rilis'} dataset: ${entry.title}`);
      });
      setSavedMessage(nextEntry.published ? 'Entri diterbitkan ke dataset sintetis browser.' : 'Rilis lokal ditarik dari dataset publik.');
    } catch (error) { setSavedMessage(error?.message || 'Perubahan rilis tidak dapat disimpan.'); }
  }
  return <>
    <PageTitle title="Data Pidana: entri dan rilis">Buat contoh klasifikasi sintetis dan pilih secara eksplisit apakah entri ikut dalam dataset publik browser.</PageTitle>
    <div className={`${panel} mb-6 p-5 sm:p-6`}><p className="font-medium">Dataset contoh di browser ini</p><p className="mt-2 text-sm leading-6 text-muted">{publishedDatasetCount} rekaman publik tersedia. Jangan masukkan data perkara, nama orang, atau informasi nyata. Taksonomi ini demonstrasi, bukan skema produksi.</p><a href={routeHref(['data', 'dataset'])} className="mt-3 inline-flex min-h-10 items-center gap-2 text-sm text-primary underline underline-offset-4">Buka halaman Dataset <ArrowRight aria-hidden="true" className="size-4" /></a></div>
    <form onSubmit={createCrime} className="space-y-5 border-b border-border pb-8">
      <h3 className="text-xl">Entri sintetis baru</h3>
      <div className="grid gap-4 sm:grid-cols-2"><TextInput id="crime-title" name="title" label="Nama contoh perbuatan" defaultValue="Penguasaan barang contoh tanpa hak" required maxLength={180} /><TextInput id="crime-year" name="year" label="Tahun" type="number" defaultValue="2025" min={1945} max={2100} required /><SelectField id="crime-kind" name="kind" label="Jenis PUU" defaultValue="UU" options={kinds} /><SelectField id="crime-category" name="category" label="Kategori taksonomi" empty="Pilih kategori" options={categories} required /><SelectField id="crime-status" name="status" label="Status simulasi" defaultValue="Berlaku" options={['Berlaku', 'Tidak berlaku']} /><TextInput id="crime-sanction" name="sanction" label="Ancaman simulasi" defaultValue="Pidana simulasi: denda" required maxLength={180} /></div>
      <label className="flex min-h-11 items-center gap-3 text-sm"><input type="checkbox" name="published" disabled={state.role !== 'Super Admin'} className="size-4 accent-primary" />Lepaskan langsung ke dataset publik sintetis {state.role !== 'Super Admin' && '(memerlukan Super Admin)'}</label>
      <Button type="submit"><Save aria-hidden="true" className="mr-2 size-4" />Simpan entri</Button>
      {savedMessage && <p role="status" className="text-sm leading-6 text-muted">{savedMessage}</p>}
    </form>
    <section className="mt-8" aria-labelledby="dataset-entries-title"><h3 id="dataset-entries-title" className="mb-4 text-xl">Rilis lokal</h3>
      <div className="divide-y divide-border border-y border-border">{crimes.length ? crimes.map((entry) => <article key={entry.id} className="flex flex-wrap items-center justify-between gap-4 py-5"><div><p className="text-xs text-muted">{entry.kind} · {entry.year} · {entry.status}</p><h4 className="mt-1 text-lg">{entry.title}</h4><p className="mt-1 text-sm text-muted">{entry.category} · {entry.sanction} · {entry.published ? 'Terbit di dataset' : 'Draft lokal'}</p></div><Button variant="secondary" onClick={() => toggleRelease(entry)} disabled={state.role !== 'Super Admin'}>{entry.published ? 'Tarik rilis' : 'Rilis dataset'}</Button></article>) : <p className="py-5 text-sm text-muted">Belum ada entri lokal. Baris sintetis bawaan tersedia sebagai contoh dataset.</p>}</div>
    </section>
  </>;
}

function AccountsPage({ state, requireSuperAdmin }) {
  if (state.role !== 'Super Admin') return <div role="alert" className={`${panel} p-5`}><h2 className="text-xl">Menu akun tidak tersedia</h2><p className="mt-2 text-sm leading-6 text-muted">Ubah peran simulasi ke Super Admin untuk melihat halaman ini.</p></div>;
  return <>
    <PageTitle title="Peran dan aktivitas">Selector peran hanya menunjukkan alur demo. Ini bukan autentikasi, pembatasan akses, atau verifikasi identitas.</PageTitle>
    <div className="mb-8 space-y-4 border-y border-border py-5">{[['Super Admin', 'Pengelola demo', 'Simulasi kendali seluruh menu editorial. Tidak ada kredensial akun.'], ['Admin', 'Editor demo', 'Simulasi pengelolaan naskah dan konten. Pembatasan akses produksi tidak diterapkan.']].map(([role, title, description]) => <article key={role} className="flex flex-wrap items-start justify-between gap-4"><div><h3 className="font-medium">{role} · {title}</h3><p className="mt-1 max-w-2xl text-sm leading-6 text-muted">{description}</p></div>{state.role === role && <span className="inline-flex items-center gap-1 rounded-full border border-border px-3 py-1 text-xs"><Check aria-hidden="true" className="size-3.5" />Aktif</span>}</article>)}</div>
    <section aria-labelledby="activity-title"><h3 id="activity-title" className="mb-4 text-xl">Log aktivitas lokal</h3><ActivityList items={state.activity} /></section>
    <div className="mt-8"><Button variant="secondary" onClick={() => { if (!requireSuperAdmin('memulihkan data')) return; if (!window.confirm('Pulihkan data studio contoh? Perubahan lokal di browser ini akan hilang.')) return; window.localStorage?.removeItem('pip.cms.v1'); window.localStorage?.removeItem(DATA_ENTRIES_STORAGE_KEY); window.location.reload(); }}><RotateCcw aria-hidden="true" className="mr-2 size-4" />Pulihkan data contoh</Button><p className="mt-2 text-xs leading-5 text-muted">Ini menghapus perubahan demo di kedua penyimpanan lokal browser.</p></div>
  </>;
}

function ContentPage({ state, update, requireSuperAdmin, openForm, setOpenForm }) {
  const content = Array.isArray(state.content) ? state.content : [];
  const [message, setMessage] = useState('');
  function toggle(index) {
    if (!requireSuperAdmin('mengubah status konten')) return;
    update((next) => {
      const item = next.content[index];
      if (!item) return;
      item.status = item.status === 'published' ? 'draft' : 'published';
      logActivity(next, `${item.status === 'published' ? 'Menerbitkan' : 'Mengubah ke draft'}: ${item.title}`);
    });
  }
  function create(event) {
    event.preventDefault();
    const data = Object.fromEntries(new FormData(event.currentTarget));
    update((next) => {
      next.content ||= [];
      next.content.unshift({ title: String(data.title || '').trim(), kind: data.kind, status: 'draft' });
      logActivity(next, `Membuat konten: ${data.title}`);
    });
    event.currentTarget.reset();
    setOpenForm(false);
    setMessage('Konten baru disimpan sebagai draft lokal.');
  }
  return <>
    <div className="mb-6 flex flex-wrap items-end justify-between gap-4"><PageTitle title="Konten pendukung">Kelola status editorial contoh untuk artikel, laporan, metode, dataset, dan halaman informasi. Halaman publik tetap menggunakan konten fixture terkurasi pada demo ini.</PageTitle><Button disabled={state.role !== 'Super Admin'} onClick={() => { if (!requireSuperAdmin('menambah konten')) return; setMessage(''); setOpenForm(!openForm); }}><Plus aria-hidden="true" className="mr-2 size-4" />Tambah konten</Button></div>
    {openForm && <form onSubmit={create} className={`${panel} mb-7 space-y-4 p-5`}><h3 className="text-lg">Konten baru · draft</h3><div className="grid gap-4 sm:grid-cols-2"><TextInput id="content-title" name="title" label="Judul" required maxLength={180} /><SelectField id="content-kind" name="kind" label="Jenis" defaultValue="Artikel" options={['Artikel', 'Laporan', 'Metode', 'Dataset', 'Halaman']} /></div><div className="flex gap-3"><Button type="submit">Simpan draft</Button><Button variant="secondary" onClick={() => setOpenForm(false)}>Batal</Button></div></form>}
    {message && <p role="status" className="mb-4 text-sm text-muted">{message}</p>}
    <div className="divide-y divide-border border-y border-border">{content.map((item, index) => <article key={`${item.title}-${index}`} className="flex flex-wrap items-center justify-between gap-4 py-5"><div><p className="text-xs text-muted">{item.kind} · {statusLabel(item.status)}</p><h3 className="mt-1 text-lg">{item.title}</h3></div><Button variant="secondary" disabled={state.role !== 'Super Admin'} onClick={() => toggle(index)}>{item.status === 'published' ? 'Jadikan draft' : 'Terbitkan'}</Button></article>)}</div>
    {state.role === 'Admin' && <p className="mt-4 flex items-start gap-2 text-sm leading-6 text-muted"><ShieldAlert aria-hidden="true" className="mt-0.5 size-4 shrink-0" />Perubahan status konten hanya tersedia pada peran Super Admin demo.</p>}
  </>;
}

function ActivityList({ items }) {
  return <ol className="divide-y divide-border border-y border-border">{items.length ? items.map((item, index) => <li key={`${item.when}-${index}`} className="py-3"><p className="text-sm font-medium">{item.text}</p><p className="mt-1 text-xs text-muted">{item.role} · {formatDate(item.when)}</p></li>) : <li className="py-4 text-sm text-muted">Belum ada aktivitas lokal.</li>}</ol>;
}
