import type { LibrarySong, Project } from '../domain/studio';
import type { EditorDraft } from '../domain/types';
import { entryStyle } from '../domain/studio';
import { generateSlides } from './arrangement';
import { resolveSlides, type MeasureText } from './layout';
import { parseSong } from './parser';

export function parseDraft(draft: EditorDraft, id?: string) {
  const song = parseSong(draft.committedSource, draft.title, id);
  return draft.arrangement ? { ...song, arrangement: draft.arrangement } : song;
}

export function compileSetlist(project: Project, songs: readonly LibrarySong[], measure: MeasureText) {
  const songById = new Map(songs.map(song => [song.id, song]));
  return project.entries.flatMap(entry => {
    const song = songById.get(entry.songId);
    if (!song) return [];
    const draft = song.draft;
    const slides = draft.manual?.slides ?? generateSlides(parseDraft(draft, entry.id), draft.committedMaxLines);
    const contents = slides.map(slide => ({ ...slide, id: `${entry.id}/${slide.id}`, songId: entry.id }));
    return resolveSlides(contents, entryStyle(project, entry), measure, draft.title);
  });
}
