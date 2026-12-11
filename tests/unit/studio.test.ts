import { expect, it } from 'vitest';
import { compileSetlist } from '../../src/core/setlist';
import { newProject, removeEntry, removeSong, type LibrarySong } from '../../src/domain/studio';
import { emptyDraft } from '../../src/stores/editor';

const lyrics = 'Sinar malam di beranda';
const librarySong: LibrarySong = {
  id: 'song', updatedAt: 1, draft: { ...emptyDraft, title: 'Sinar malam', source: lyrics, committedSource: lyrics },
};

it('resolves repeat occurrences in setlist order with distinct IDs and inherited styles', () => {
  const project = {
    ...newProject('project', 'Malam'),
    entries: [
      { id: 'first', songId: 'song' },
      { id: 'second', songId: 'song', styleOverride: { background: '#142D55', titlePosition: 'top-left' as const } },
    ],
  };
  const slides = compileSetlist(project, [librarySong], (line, _, pt) => line.length * pt / 2);
  expect(slides.map(slide => slide.songId)).toEqual(['first', 'second']);
  expect(new Set(slides.map(slide => slide.id)).size).toBe(2);
  expect(slides.map(slide => slide.lines)).toEqual([[lyrics], [lyrics]]);
  expect(slides[0].title).toBeUndefined();
  expect(slides[1].title?.lines).toEqual(['Sinar malam']);
  expect(slides[1].style.background).toBe('#142D55');
});

it('chooses a neighboring occurrence when removed and deletes all references to a deleted library song', () => {
  const project = {
    ...newProject('project', 'Malam'), activeEntryId: 'first',
    entries: [{ id: 'first', songId: 'song' }, { id: 'second', songId: 'another' }, { id: 'repeat', songId: 'song' }],
  };
  expect(removeEntry(project, 'first').activeEntryId).toBe('second');
  const data = removeSong({ songs: [librarySong], projects: [project], assets: [] }, 'song');
  expect(data.songs).toEqual([]);
  expect(data.projects[0]).toMatchObject({ entries: [{ id: 'second', songId: 'another' }], activeEntryId: 'second' });
});
