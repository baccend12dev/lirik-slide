import { useState } from 'react';
import { ArrowDown, ArrowUp, Plus, X } from 'lucide-react';
import { Modal } from '../../components/ui/dialog';
import { Button } from '../../components/ui/button';
import type { Song } from '../../domain/types';

export function ArrangementDialog({ song, manual, onClose, onSave }: {
  song: Song; manual: boolean; onClose: () => void; onSave: (arrangement: string[]) => void;
}) {
  const [draft, setDraft] = useState(song.arrangement);
  const [sectionId, setSectionId] = useState(song.sections[0]?.id ?? '');
  const labels = new Map(song.sections.map(section => [section.id, section.label]));
  const unchanged = draft.length === song.arrangement.length && draft.every((id, index) => id === song.arrangement[index]);
  function move(index: number, delta: number) {
    const next = [...draft];
    [next[index], next[index + delta]] = [next[index + delta], next[index]];
    setDraft(next);
  }

  return <Modal title="Susunan lagu" onClose={onClose}
    description={manual
      ? 'Menerapkan susunan baru akan mengganti perubahan manual pada slide.'
      : 'Atur urutan bagian atau tambahkan bagian yang sama untuk mengulangnya.'}>
    <ol className="arrangement-list">
      {draft.map((id, index) => <li key={`${id}/${index}`}>
        <span>{index + 1}. {labels.get(id)}</span>
        <Button size="icon" variant="ghost" disabled={index === 0} aria-label={`Naikkan bagian ${index + 1}`} onClick={() => move(index, -1)}><ArrowUp /></Button>
        <Button size="icon" variant="ghost" disabled={index === draft.length - 1} aria-label={`Turunkan bagian ${index + 1}`} onClick={() => move(index, 1)}><ArrowDown /></Button>
        <Button size="icon" variant="ghost" aria-label={`Hapus bagian ${index + 1}`} onClick={() => setDraft(draft.filter((_, i) => i !== index))}><X /></Button>
      </li>)}
    </ol>
    <div className="dialog-add">
      <select aria-label="Bagian untuk ditambahkan" value={sectionId} onChange={event => setSectionId(event.target.value)}>
        {song.sections.map(section => <option key={section.id} value={section.id}>
          {section.label} · {section.lines[0]}
        </option>)}
      </select>
      <Button onClick={() => setDraft([...draft, sectionId])}><Plus /> Tambah</Button>
    </div>
    <div className="dialog-actions">
      <Button onClick={onClose}>Batal</Button>
      <Button variant="default" disabled={!draft.length || unchanged} onClick={() => onSave(draft)}>
        {manual ? 'Ganti slide & terapkan' : 'Terapkan susunan'}
      </Button>
    </div>
  </Modal>;
}
