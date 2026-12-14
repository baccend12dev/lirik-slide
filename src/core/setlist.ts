import type { LibrarySong, Project } from '../domain/studio';
import type { EditorDraft, ResolvedSlide } from '../domain/types';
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
  const result: ResolvedSlide[] = [];
  const gapStyle = project.songGap && {
    ...project.style, background: project.songGap === 'black' ? '#000000' : '#FFFFFF', assetId: undefined,
  };
  for (const entry of project.entries) {
    const song = songById.get(entry.songId);
    if (!song) continue;
    const draft = song.draft;
    const slides = draft.manual?.slides ?? generateSlides(parseDraft(draft, entry.id), draft.committedMaxLines);
    if (!slides.length) continue;
    if (gapStyle && result.length) {
      const [gap] = resolveSlides([{
        id: `song-gap/${entry.id}`, songId: entry.id, sectionId: 'song-gap', occurrence: 1, lines: [],
      }], gapStyle, measure);
      result.push(gap);
    }
    const contents = slides.map(slide => ({ ...slide, id: `${entry.id}/${slide.id}`, songId: entry.id }));
    for (const slide of resolveSlides(contents, entryStyle(project, entry), measure, draft.title)) result.push(slide);
  }
  return result;
}
