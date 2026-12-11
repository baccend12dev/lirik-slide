import { useState } from 'react';
import { ArrowDown, ArrowUp, BookOpen, Copy, ListMusic, Plus, Trash2, X } from 'lucide-react';
import { Button } from '../../components/ui/button';
import { Modal } from '../../components/ui/dialog';
import type { LibrarySong, Project } from '../../domain/studio';

const songName = (song?: LibrarySong) => song?.draft.title.trim() || 'Tanpa judul';
const projectName = (project: Project) => project.title.trim() || 'Proyek tanpa nama';

export function StudioSidebar({ projects, project, songs, onSelectProject, onCreateProject, onDuplicateProject,
  onDeleteProject, onTitle, onAddSong, onAttach, onDuplicateSong, onDeleteSong, onSelectEntry, onRemoveEntry, onMove }: {
  projects: Project[]; project?: Project; songs: LibrarySong[];
  onSelectProject: (id: string) => void; onCreateProject: () => void; onDuplicateProject: () => void;
  onDeleteProject: () => void; onTitle: (title: string) => void;
  onAddSong: () => void; onAttach: (id: string) => void; onDuplicateSong: (song: LibrarySong) => void;
  onDeleteSong: (id: string) => void; onSelectEntry: (id: string) => void;
  onRemoveEntry: (id: string) => void; onMove: (index: number, direction: number) => void;
}) {
  const [dialog, setDialog] = useState<'library' | 'project-delete' | null>(null);
  const [deleteSong, setDeleteSong] = useState<LibrarySong>();
  const [search, setSearch] = useState('');
  const [announcement, setAnnouncement] = useState('');
  const songById = new Map(songs.map(song => [song.id, song]));
  const activeIndex = project?.entries.findIndex(entry => entry.id === project.activeEntryId) ?? -1;
  const query = search.trim().toLocaleLowerCase('id');
  const matches = songs.filter(song => songName(song).toLocaleLowerCase('id').includes(query));

  function move(direction: number) {
    if (!project || activeIndex < 0) return;
    const entry = project.entries[activeIndex];
    onMove(activeIndex, direction);
    setAnnouncement(`${songName(songById.get(entry.songId))} pindah ke nomor ${activeIndex + direction + 1}.`);
  }

  return <section className="studio-sidebar" aria-labelledby="studio-heading">
    <div className="panel-heading"><ListMusic size={18} /><h2 id="studio-heading">Setlist</h2></div>
    <label className="field" htmlFor="studio-project">Proyek</label>
    <select id="studio-project" value={project?.id ?? ''} onChange={event => onSelectProject(event.target.value)}>
      {!project && <option value="" disabled>Pilih proyek</option>}
      {projects.map(item => <option key={item.id} value={item.id}>{projectName(item)}</option>)}
    </select>
    <div className="studio-actions">
      <Button size="compact" onClick={onCreateProject}><Plus /> Proyek baru</Button>
      {project && <>
        <Button size="icon" variant="ghost" aria-label="Duplikasi proyek" title="Duplikasi proyek" onClick={onDuplicateProject}><Copy /></Button>
        <Button size="icon" variant="ghost" aria-label="Hapus proyek" title="Hapus proyek" onClick={() => setDialog('project-delete')}><Trash2 /></Button>
      </>}
    </div>
    {project && <>
      <label className="field" htmlFor="project-title">Nama proyek</label>
      <input id="project-title" value={project.title} onChange={event => onTitle(event.target.value)} />
      <ol className="setlist" aria-label="Urutan lagu">
        {project.entries.map((entry, index) => <li key={entry.id}>
          <button className="setlist-song" aria-current={entry.id === project.activeEntryId ? 'true' : undefined}
            onClick={() => onSelectEntry(entry.id)}>
            <span className="setlist-number" aria-hidden="true">{index + 1}</span>
            <span>{songName(songById.get(entry.songId))}</span>
          </button>
        </li>)}
      </ol>
      {activeIndex >= 0 && <div className="studio-actions" aria-label="Atur lagu terpilih">
        <Button size="icon" variant="ghost" aria-label="Geser lagu lebih awal" title="Geser lagu lebih awal"
          aria-disabled={activeIndex === 0} onClick={() => { if (activeIndex > 0) move(-1); }}><ArrowUp /></Button>
        <Button size="icon" variant="ghost" aria-label="Geser lagu lebih akhir" title="Geser lagu lebih akhir"
          aria-disabled={activeIndex === project.entries.length - 1}
          onClick={() => { if (activeIndex < project.entries.length - 1) move(1); }}><ArrowDown /></Button>
        <Button size="icon" variant="ghost" aria-label="Lepas lagu dari setlist" title="Lepas lagu dari setlist"
          onClick={() => onRemoveEntry(project.entries[activeIndex].id)}><X /></Button>
      </div>}
      <div className="studio-actions">
        <Button size="compact" onClick={onAddSong}><Plus /> Lagu baru</Button>
        <Button size="compact" onClick={() => { setSearch(''); setDialog('library'); }}><BookOpen /> Pustaka</Button>
      </div>
    </>}
    <p className="sr-only" role="status">{announcement}</p>
    {dialog === 'project-delete' && project && <Modal title="Hapus proyek?" onClose={() => setDialog(null)}
      description={`Setlist “${projectName(project)}” akan dihapus. Lagu di pustaka tidak dihapus.`}>
      <div className="dialog-actions">
        <Button onClick={() => setDialog(null)}>Batal</Button>
        <Button variant="destructive" onClick={() => { setDialog(null); onDeleteProject(); }}>Hapus proyek</Button>
      </div>
    </Modal>}
    {dialog === 'library' && <Modal title="Pustaka lagu" onClose={() => { setDeleteSong(undefined); setDialog(null); }}
      description="Tambahkan lagu tersimpan ke setlist proyek ini.">
      {deleteSong ? <>
        <p>Hapus permanen “{songName(deleteSong)}” dari pustaka dan semua setlist?</p>
        <div className="dialog-actions">
          <Button onClick={() => setDeleteSong(undefined)}>Batal</Button>
          <Button variant="destructive" onClick={() => { onDeleteSong(deleteSong.id); setDeleteSong(undefined); }}>Hapus lagu</Button>
        </div>
      </> : <>
        <label className="field" htmlFor="library-search">Cari judul lagu</label>
        <input id="library-search" data-autofocus type="search" value={search} onChange={event => setSearch(event.target.value)} />
        {!matches.length && <p>{query ? 'Tidak ada judul yang cocok.' : 'Belum ada lagu tersimpan.'}</p>}
        <ul className="library-list">
          {matches.map(song => <li key={song.id}>
            <span>{songName(song)}</span>
            <Button size="icon" variant="ghost" aria-label={`Tambahkan ${songName(song)} ke setlist`}
              title="Tambahkan ke setlist" onClick={() => { setDialog(null); onAttach(song.id); }}><Plus /></Button>
            <Button size="icon" variant="ghost" aria-label={`Duplikasi ${songName(song)}`}
              title="Duplikasi lagu" onClick={() => { setDialog(null); onDuplicateSong(song); }}><Copy /></Button>
            <Button size="icon" variant="ghost" aria-label={`Hapus ${songName(song)}`} title="Hapus dari pustaka"
              onClick={() => setDeleteSong(song)}><Trash2 /></Button>
          </li>)}
        </ul>
      </>}
    </Modal>}
  </section>;
}
