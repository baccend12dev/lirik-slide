import { useEffect, useMemo, useState, type ReactNode } from 'react';
import { arrayMove } from '@dnd-kit/sortable';
import { AudioLines } from 'lucide-react';
import { Button } from '../../components/ui/button';
import { canvasTextMeasure } from '../../core/browser-metrics';
import { compileSetlist } from '../../core/setlist';
import { entryStyle, newProject, removeEntry, removeSong, type LibrarySong, type Project, type StudioAsset } from '../../domain/studio';
import type { ResolvedSlide, Style } from '../../domain/types';
import { createEditor, editorDraft, emptyDraft } from '../../stores/editor';
import { defaultStyle } from '../../templates/presets';
import { loadBackground } from '../quick-create/background';
import { SongWorkspace } from '../quick-create/quick-create';
import { StudioSidebar } from './sidebar';
import { useAssets } from './use-assets';
import { useLibrary } from './use-library';

export function Studio({ navigation, offlineReady }: { navigation: ReactNode; offlineReady: boolean }) {
  const library = useLibrary();
  if (library.data) return <StudioEditor library={library} navigation={navigation} offlineReady={offlineReady} />;
  return <>
    <header className="app-bar">
      <div className="brand"><span className="brand-icon"><AudioLines size={23} /></span>LirikSlide Studio</div>
      {navigation}
    </header>
    <main className="studio-loading">
      {library.status === 'error' ? <>
        <p role="alert">Penyimpanan lokal tidak dapat dibuka.</p>
        <Button onClick={library.retry}>Coba lagi</Button>
      </> : <p role="status">Memuat proyek lokal…</p>}
    </main>
  </>;
}

function StudioEditor({ library, navigation, offlineReady }: {
  library: ReturnType<typeof useLibrary>; navigation: ReactNode; offlineReady: boolean;
}) {
  const { change } = library;
  const data = library.data!;
  const project = data.projects.find(item => item.id === data.activeProjectId);
  const entry = project?.entries.find(item => item.id === project.activeEntryId);
  const song = data.songs.find(item => item.id === entry?.songId);
  const songId = song?.id;
  // Initialize on song changes, not on each autosave snapshot of the same song.
  const editor = useMemo(() => createEditor(song?.draft), [songId]);
  useEffect(() => editor.subscribe((next, previous) => {
    const draft = editorDraft(next);
    const old = editorDraft(previous);
    if (!songId || (Object.keys(draft) as (keyof typeof draft)[]).every(key => draft[key] === old[key])) return;
    change(current => ({
      ...current,
      songs: current.songs.map(item => item.id === songId ? { ...item, draft, updatedAt: Date.now() } : item),
    }));
  }), [change, editor, songId]);

  const images = useAssets(data.assets);
  const measure = useMemo(canvasTextMeasure, []);
  const getSetlistSlides = useMemo(() => {
    let slides: readonly ResolvedSlide[] | undefined;
    return () => slides ??= project ? compileSetlist(project, data.songs, measure) : [];
  }, [data.songs, project, measure]);
  const [styleScope, setStyleScope] = useState<'project' | 'entry'>('project');
  const [uploading, setUploading] = useState(false);
  const [imageError, setImageError] = useState('');
  const overrideStyle = styleScope === 'entry' && Boolean(entry);
  const inheritedStyle = project ? entryStyle(project, entry) : defaultStyle;
  const inspectorStyle = overrideStyle ? inheritedStyle : project?.style ?? defaultStyle;

  function updateProject(update: (project: Project) => Project, saveNow = true) {
    if (!project) return;
    change(current => ({
      ...current, projects: current.projects.map(item => item.id === project.id ? update(item) : item),
    }), saveNow);
  }

  function createProject() {
    const next = newProject(crypto.randomUUID(), `Proyek ${data.projects.length + 1}`);
    change(current => ({ ...current, projects: [next, ...current.projects], activeProjectId: next.id }), true);
    setStyleScope('project');
  }

  function duplicateProject() {
    if (!project) return;
    const entries = project.entries.map(item => ({ ...item, id: crypto.randomUUID() }));
    const activeIndex = project.entries.findIndex(item => item.id === project.activeEntryId);
    const duplicate = {
      ...project, id: crypto.randomUUID(), title: `${project.title.trim() || 'Proyek'} (salinan)`,
      entries, activeEntryId: entries[activeIndex]?.id, updatedAt: Date.now(),
    };
    change(current => ({ ...current, projects: [duplicate, ...current.projects], activeProjectId: duplicate.id }), true);
  }

  function deleteProject() {
    if (!project) return;
    change(current => {
      const projects = current.projects.filter(item => item.id !== project.id);
      return { ...current, projects, activeProjectId: projects[0]?.id };
    }, true);
  }

  function attach(id: string, createdSong?: LibrarySong) {
    if (!project) return;
    const added = { id: crypto.randomUUID(), songId: id };
    change(current => ({
      ...current, songs: createdSong ? [...current.songs, createdSong] : current.songs,
      projects: current.projects.map(item => item.id === project.id ? {
        ...item, entries: [...item.entries, added], activeEntryId: added.id, updatedAt: Date.now(),
      } : item),
    }), true);
  }

  function addSong(original?: LibrarySong) {
    const id = crypto.randomUUID();
    const draft = original ? { ...original.draft, title: `${original.draft.title.trim() || 'Tanpa judul'} (salinan)` } : emptyDraft;
    attach(id, { id, draft, updatedAt: Date.now() });
  }

  function applyStyle(patch: Partial<Style>, asset?: StudioAsset) {
    if (!project) return;
    change(current => ({
      ...current, assets: asset ? [...current.assets, asset] : current.assets,
      projects: current.projects.map(item => {
        if (item.id !== project.id) return item;
        if (!overrideStyle) return { ...item, style: { ...item.style, ...patch }, updatedAt: Date.now() };
        const entries = item.entries.map(candidate => candidate.id === entry?.id
          ? { ...candidate, styleOverride: { ...candidate.styleOverride, ...patch } } : candidate);
        return { ...item, entries, updatedAt: Date.now() };
      }),
    }), Boolean(asset));
  }

  async function upload(file: File) {
    setUploading(true);
    setImageError('');
    try {
      const id = crypto.randomUUID();
      const checked = await loadBackground(file, id);
      URL.revokeObjectURL(checked.url);
      applyStyle({ assetId: id }, { id, blob: file });
    } catch (cause) {
      setImageError(cause instanceof Error ? cause.message : 'Gambar tidak dapat dimuat.');
    } finally {
      setUploading(false);
    }
  }

  const sidebar = <StudioSidebar projects={data.projects} project={project} songs={data.songs}
    onSelectProject={id => { change(current => ({ ...current, activeProjectId: id }), true); setStyleScope('project'); }}
    onCreateProject={createProject} onDuplicateProject={duplicateProject} onDeleteProject={deleteProject}
    onTitle={title => updateProject(item => ({ ...item, title, updatedAt: Date.now() }), false)}
    onAddSong={() => addSong()} onAttach={attach} onDuplicateSong={addSong}
    onDeleteSong={id => change(current => removeSong(current, id), true)}
    onSelectEntry={id => updateProject(item => ({ ...item, activeEntryId: id }))}
    onRemoveEntry={id => updateProject(item => removeEntry(item, id))}
    onMove={(index, direction) => updateProject(item => ({
      ...item, entries: arrayMove(item.entries, index, index + direction), updatedAt: Date.now(),
    }))} />;
  const storageStatus = library.status === 'error'
    ? <span className="warning" role="status">Gagal menyimpan perubahan. <Button size="compact" onClick={library.retry}>Coba lagi</Button></span>
    : <span role="status">{library.status === 'pending' ? 'Menyimpan…' : 'Tersimpan di perangkat ini'}</span>;
  const appearanceSettings = <fieldset className="studio-style-scope">
    <legend>Terapkan tampilan ke</legend>
    <select aria-label="Terapkan tampilan ke" value={overrideStyle ? 'entry' : 'project'}
      onChange={event => setStyleScope(event.target.value === 'entry' ? 'entry' : 'project')}>
      <option value="project">Seluruh proyek</option>
      <option value="entry" disabled={!entry}>Lagu ini di setlist</option>
    </select>
    {entry?.styleOverride && <Button size="compact" onClick={() => updateProject(item => ({
      ...item, entries: item.entries.map(candidate => candidate.id === entry.id ? { ...candidate, styleOverride: undefined } : candidate),
    }))}>Ikuti tampilan proyek</Button>}
  </fieldset>;

  return <SongWorkspace key={project?.id ?? 'no-project'} navigation={navigation} offlineReady={offlineReady}
    useSongEditor={editor} slideStyle={inheritedStyle} assets={images.assets}
    studio={{ sidebar, hasProject: Boolean(project), activeEntryId: song ? entry?.id : undefined,
      projectTitle: project?.title.trim() || 'Setlist', songGap: project?.songGap,
      onSongGap: songGap => updateProject(item => ({ ...item, songGap, updatedAt: Date.now() })),
      getSetlistSlides, storageStatus, appearanceSettings }}
    appearance={{
      style: inspectorStyle,
      asset: inspectorStyle.assetId ? images.assets.get(inspectorStyle.assetId) : undefined,
      hasImage: Boolean(inspectorStyle.assetId),
      busy: images.busy || uploading, error: imageError || images.error, onStyle: applyStyle,
      onPreset: ({ background, color }) => applyStyle({ background, color, assetId: undefined }),
      onImage: file => void upload(file), onRemove: () => applyStyle({ assetId: undefined }),
    }} />;
}
