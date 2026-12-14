import { useMemo, useRef, useState, type ComponentProps, type ReactNode } from 'react';
import {
  AlignLeft, ArrowDown, ArrowLeft, ArrowRight, ArrowUp, AudioLines, ChevronDown,
  Download, FileText, ListOrdered, MonitorPlay, Pencil, Plus, RotateCcw, Trash2, TriangleAlert,
} from 'lucide-react';
import { arrayMove } from '@dnd-kit/sortable';
import { Button } from '../../components/ui/button';
import { Modal } from '../../components/ui/dialog';
import { generateSlides } from '../../core/arrangement';
import { canvasTextMeasure } from '../../core/browser-metrics';
import { pptxFilename } from '../../core/filename';
import { resolveSlides } from '../../core/layout';
import { parseSong } from '../../core/parser';
import { manualLines, useEditor, type createEditor } from '../../stores/editor';
import type { ResolvedSlide, Style } from '../../domain/types';
import type { SongGap } from '../../domain/studio';
import { Presentation } from '../presentation/presentation';
import { Appearance } from './appearance';
import { ArrangementDialog } from './arrangement-dialog';
import { exampleLyrics, exampleTitle } from './example';
import { SlideView } from './slide-view';
import { Thumbnails } from './thumbnails';
import { useBackground } from './use-background';
import type { PreviewAsset } from './background';

type DialogState = 'add' | 'edit' | 'regenerate' | 'arrange' | null;

type WorkspaceProps = { navigation: ReactNode; offlineReady: boolean };
type StudioControls = {
  sidebar: ReactNode;
  hasProject: boolean;
  activeEntryId?: string;
  projectTitle: string;
  songGap?: SongGap;
  onSongGap: (gap: SongGap | undefined) => void;
  getSetlistSlides: () => readonly ResolvedSlide[];
  storageStatus: ReactNode;
  appearanceSettings: ReactNode;
};
const gapOptions = [
  { value: undefined, label: 'Tanpa jeda' },
  { value: 'black', label: 'Hitam' },
  { value: 'white', label: 'Putih' },
] as const;

export function QuickCreate(props: WorkspaceProps) {
  const editor = useEditor();
  const bg = useBackground(editor.setStyle);
  return <SongWorkspace {...props} useSongEditor={useEditor} slideStyle={editor.style}
    assets={bg.asset ? new Map([[bg.asset.id, bg.asset]]) : new Map()}
    appearance={{ style: editor.style, asset: bg.asset, busy: bg.busy, error: bg.error, onStyle: editor.setStyle,
      onPreset: ({ background, color }) => void bg.remove({ background, color }),
      onImage: file => void bg.upload(file), onRemove: () => void bg.remove() }} />;
}

export function SongWorkspace({ useSongEditor, navigation, offlineReady, slideStyle, assets, appearance, studio }: WorkspaceProps & {
  useSongEditor: ReturnType<typeof createEditor>;
  slideStyle: Style;
  assets: ReadonlyMap<string, PreviewAsset>;
  appearance: ComponentProps<typeof Appearance>;
  studio?: StudioControls;
}) {
  const editor = useSongEditor();
  const measure = useMemo(canvasTextMeasure, []);
  const entryId = studio?.activeEntryId;
  const parsed = useMemo(() => parseSong(editor.committedSource, '', entryId), [editor.committedSource, entryId]);
  const song = useMemo(() => ({ ...parsed, arrangement: editor.arrangement ?? parsed.arrangement }),
    [parsed, editor.arrangement]);
  const generated = useMemo(() => generateSlides(song, editor.committedMaxLines), [song, editor.committedMaxLines]);
  const contents = editor.manual?.slides ?? generated;
  const songSlides = useMemo(() => resolveSlides(contents, slideStyle, measure, editor.title),
    [contents, slideStyle, measure, editor.title]);
  const [scope, setScope] = useState<'song' | 'setlist'>('song');
  const [setlistIndex, setSetlistIndex] = useState(0);
  const setlistMode = scope === 'setlist' && Boolean(studio);
  const editable = !studio || Boolean(entryId);
  const slides = setlistMode && studio ? studio.getSetlistSlides() : songSlides;
  const index = Math.min(Math.max(0, setlistMode ? setlistIndex : editor.index), Math.max(0, slides.length - 1));
  const selectSlide = setlistMode ? setSetlistIndex : editor.select;
  const current = slides[index];
  const [dialog, setDialog] = useState<DialogState>(null);
  const [slideDraft, setSlideDraft] = useState('');
  const [presenting, setPresenting] = useState(false);
  const [blackout, setBlackout] = useState(false);
  const [exporting, setExporting] = useState(false);
  const exportLock = useRef(false);
  const [status, setStatus] = useState('');
  const [exportError, setExportError] = useState('');
  const overflowCount = slides.filter(slide => slide.overflow).length;
  const pending = editor.source !== editor.committedSource || editor.maxLines !== editor.committedMaxLines;
  const exportTitle = setlistMode && studio ? studio.projectTitle : editor.title;
  const filename = pptxFilename(exportTitle);
  const missingAsset = slides.some(slide => slide.style.assetId && !assets.has(slide.style.assetId));
  const slideAsset = current?.style.assetId ? assets.get(current.style.assetId) : undefined;

  function move(from: number, to: number) {
    if (from < 0 || to < 0 || from === to || from >= contents.length || to >= contents.length) return;
    const next = arrayMove([...contents], from, to);
    editor.editDeck(next, next.findIndex(slide => slide.id === current?.id));
  }

  function navigate(delta: number) {
    selectSlide(Math.max(0, Math.min(slides.length - 1, index + delta)));
  }

  async function exportSlides() {
    if (!slides.length || overflowCount || missingAsset || exportLock.current) return;
    exportLock.current = true;
    setExportError('');
    setStatus('');
    setExporting(true);
    try {
      const { downloadPptx } = await import('../../core/export-pptx');
      await downloadPptx(exportTitle, slides, assets);
      setStatus(`Unduhan ${filename} dimulai.`);
    } catch (cause) {
      setExportError(cause instanceof Error ? cause.message : 'Ekspor gagal. Coba lagi.');
    } finally {
      setExporting(false);
      exportLock.current = false;
    }
  }

  function openEdit(kind: 'add' | 'edit') {
    setSlideDraft(kind === 'edit' ? contents[index].lines.join('\n') : '');
    setDialog(kind);
  }

  function saveSlide() {
    const lines = manualLines(slideDraft);
    const next = [...contents];
    if (dialog === 'edit') {
      next[index] = { ...next[index], lines };
      editor.editDeck(next, index);
    } else {
      const position = current ? index + 1 : 0;
      next.splice(position, 0, { id: `manual/${crypto.randomUUID()}`, songId: song.id, sectionId: 'manual', occurrence: 1, lines });
      editor.editDeck(next, position);
    }
    setDialog(null);
  }

  return <>
    <header className="app-bar">
      <div className="brand">
        <span className="brand-icon"><AudioLines size={23} strokeWidth={2} /></span>
        <span>LirikSlide <span className="brand-studio">Studio</span></span>
      </div>
      {navigation}
      <div className="top-actions">
        <Button disabled={!current || missingAsset} title="←/→ navigasi · B layar hitam · Esc keluar"
          onClick={() => { setBlackout(false); setPresenting(true); }}><MonitorPlay /> Tayangkan</Button>
        <Button variant="default" disabled={!slides.length || Boolean(overflowCount) || missingAsset || exporting}
          aria-busy={exporting} title={filename} onClick={() => void exportSlides()}>
          <Download /> {exporting ? 'Mengekspor…' : 'Ekspor PPTX'}
        </Button>
      </div>
    </header>
    <main className="workspace">
      <aside className="panel lyric-editor" aria-labelledby={studio ? 'studio-heading' : 'editor-heading'}>
        {studio?.sidebar}
        {editable && <div className={studio ? 'studio-song-editor' : undefined}>
        <div className="panel-heading"><AlignLeft size={18} /><h2 id="editor-heading">Editor lirik</h2></div>
        <label className="field" htmlFor="song-title">Judul lagu <span>Opsional</span></label>
        <input id="song-title" value={editor.title} placeholder="Mis. Langit yang Sama"
          onChange={event => editor.setTitle(event.target.value)} />
        <div className="lyric-label">
          <label htmlFor="song-lyrics">Lirik lagu</label>
          {!editor.source && !editor.manual && <Button variant="ghost" size="compact" onClick={() => {
            if (!editor.title.trim()) editor.setTitle(exampleTitle);
            editor.setSource(exampleLyrics);
          }}>Pakai contoh</Button>}
        </div>
        <textarea id="song-lyrics" value={editor.source} placeholder={'Tempel atau ketik lirik di sini…\n\nPisahkan bait dengan baris kosong.'}
          onChange={event => editor.setSource(event.target.value)} aria-describedby="lyrics-tip" spellCheck={false} />
        <label className="field" htmlFor="line-limit">Baris per slide</label>
        <select id="line-limit" value={editor.maxLines} onChange={event => editor.setMaxLines(Number(event.target.value))}>
          {[2, 3, 4, 5, 6].map(value => <option key={value} value={value}>{value} baris</option>)}
        </select>
        <Button className="arrange-button" disabled={!song.sections.length || pending}
          onClick={() => setDialog('arrange')}><ListOrdered /> Susunan lagu <ChevronDown className="trailing-icon" /></Button>
        {(pending || editor.manual) && <div className="pending">
          {pending && <p role="status">Perubahan lirik atau batas baris belum diterapkan.</p>}
          <Button size="compact"
            onClick={() => editor.manual ? setDialog('regenerate') : editor.regenerate()}><RotateCcw /> Buat ulang slide</Button>
        </div>}
        <p className="editor-tip" id="lyrics-tip"><FileText size={16} /> <span>Gunakan <code>#Verse 1</code>, <code>[Reff]</code>, atau <code>[Bridge]</code> untuk menandai bagian.</span></p>
        </div>}
      </aside>
      <section className="preview" aria-labelledby="preview-heading">
        <div className="preview-heading">
          <div><h1 id="preview-heading">{(setlistMode ? studio?.projectTitle : editor.title)?.trim() || (editable ? 'Tanpa judul' : 'Studio')}</h1>
            <p>Pratinjau slide <span aria-hidden="true">·</span> 16:9</p></div>
          <span className="slide-count">{slides.length} slide</span>
        </div>
        {studio?.hasProject && <div className="setlist-preview-options">
          <label className="preview-scope">Cakupan tayangan dan ekspor
            <select value={scope} onChange={event => {
              setScope(event.target.value === 'setlist' ? 'setlist' : 'song');
              setSetlistIndex(0);
            }}>
              <option value="song">Lagu ini</option><option value="setlist">Seluruh setlist</option>
            </select>
          </label>
          {setlistMode && <fieldset className="song-gap">
            <legend>Jeda antar lagu</legend>
            <div className="song-gap-options">
              {gapOptions.map(({ value, label }) => <label key={label}>
                <input type="radio" name="song-gap" value={value ?? 'none'} checked={studio.songGap === value}
                  onChange={() => studio.onSongGap(value)} />
                <span>{label}</span>
              </label>)}
            </div>
          </fieldset>}
        </div>}
        <div className="preview-mat" role="region" aria-label="Pratinjau slide">
          <SlideView slide={current} asset={slideAsset} emptyHint={editable ? undefined : 'Buat proyek atau tambah lagu untuk memulai.'} />
        </div>
        <div className="preview-navigation">
          <Button size="icon" aria-label="Slide sebelumnya" disabled={index === 0} onClick={() => navigate(-1)}><ArrowLeft /></Button>
          <output aria-live="polite">{slides.length ? index + 1 : 0} / {slides.length}</output>
          <Button size="icon" aria-label="Slide berikutnya" disabled={index >= slides.length - 1} onClick={() => navigate(1)}><ArrowRight /></Button>
        </div>
        {overflowCount > 0 && <p className="overflow-message" role="status"><TriangleAlert size={17} />
          {overflowCount} slide meluap. {current?.title?.overflow
            ? 'Pendekkan atau sembunyikan judul, atau kecilkan margin sebelum ekspor.'
            : 'Kecilkan teks atau margin, aktifkan auto-fit, atau edit slide sebelum ekspor.'}
        </p>}
        {missingAsset && <p className="overflow-message" role="status">Gambar latar belum tersedia. Tunggu hingga selesai dimuat atau hapus latarnya.</p>}
        {editable && !setlistMode && <>
        <div className="slide-tools" aria-label="Edit slide">
          <Button size="compact" onClick={() => openEdit('add')}><Plus /> Tambah slide</Button>
          <Button size="icon" variant="ghost" aria-label="Edit slide ini" disabled={!current}
            onClick={() => openEdit('edit')}><Pencil /></Button>
          <Button size="icon" variant="ghost" aria-label="Hapus slide ini" disabled={!current}
            onClick={() => editor.editDeck(contents.filter((_, i) => i !== index), Math.max(0, Math.min(index, contents.length - 2)))}><Trash2 /></Button>
          <Button size="icon" variant="ghost" aria-label="Geser slide lebih awal" disabled={!current || index === 0}
            onClick={() => move(index, index - 1)}><ArrowUp /></Button>
          <Button size="icon" variant="ghost" aria-label="Geser slide lebih akhir" disabled={index >= slides.length - 1}
            onClick={() => move(index, index + 1)}><ArrowDown /></Button>
          <Button className="undo-button" size="compact" variant="ghost" disabled={!editor.history.length} onClick={editor.undo}><RotateCcw /> Urungkan</Button>
        </div>
        {editor.manual && <p className="muted manual-status">Slide diedit manual.</p>}
        </>}
        {!!slides.length && <Thumbnails slides={slides} index={index} assets={assets} onSelect={selectSlide} onMove={setlistMode ? undefined : move} />}
        {exportError && <div className="overflow-message" role="alert">
          {exportError} <Button size="compact" onClick={() => void exportSlides()}>Coba lagi</Button>
        </div>}
        <p role="status" className={status ? 'export-status' : 'sr-only'}>{status}</p>
      </section>
      {(!studio || studio.hasProject) && <Appearance {...appearance}>{studio?.appearanceSettings}</Appearance>}
    </main>
    <footer className="app-footer">
      <span><i /> Lirik diproses di perangkat ini.</span>
      {studio?.storageStatus}
      {offlineReady && <span>Siap offline</span>}
      <span>Pastikan Anda memiliki izin untuk menayangkan atau membagikan lirik.</span>
      <span className="filename" title={filename}>{filename}</span>
    </footer>
    {dialog === 'arrange' && <ArrangementDialog song={song} manual={Boolean(editor.manual)}
      onClose={() => setDialog(null)} onSave={arrangement => { editor.setArrangement(arrangement); setDialog(null); }} />}
    {dialog === 'regenerate' && <Modal title="Buat ulang slide?" onClose={() => setDialog(null)}
      description="Perubahan manual akan diganti dengan slide dari lirik dan batas baris terbaru.">
      <div className="dialog-actions">
        <Button onClick={() => setDialog(null)}>Batal</Button>
        <Button variant="destructive" onClick={() => { editor.regenerate(); setDialog(null); }}>Ganti slide</Button>
      </div>
    </Modal>}
    {(dialog === 'edit' || dialog === 'add') && <Modal title={dialog === 'edit' ? 'Edit slide' : 'Tambah slide'}
      description="Perubahan tidak mengubah lirik sumber. Kosongkan teks untuk membuat slide tanpa lirik atau judul."
      onClose={() => setDialog(null)}>
      <form onSubmit={event => { event.preventDefault(); saveSlide(); }}>
        <label className="field" htmlFor="slide-lyrics">Teks slide</label>
        <textarea id="slide-lyrics" data-autofocus rows={5} value={slideDraft} onChange={event => setSlideDraft(event.target.value)} />
        <div className="dialog-actions">
          <Button onClick={() => setDialog(null)}>Batal</Button>
          <Button variant="default" type="submit">{slideDraft.trim() ? 'Simpan slide' : 'Simpan slide kosong'}</Button>
        </div>
      </form>
    </Modal>}
    {presenting && current && <Presentation slide={current} asset={slideAsset} blackout={blackout}
      onMove={navigate} onBlackout={() => setBlackout(value => !value)} onClose={() => setPresenting(false)}
      onFallback={() => setStatus('Layar penuh tidak tersedia; tayangan dibuka di dalam browser.')} />}
  </>;
}
