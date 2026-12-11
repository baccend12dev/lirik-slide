import type { SlideContent, Song } from '../domain/types';

export function generateSlides(song: Song, maxLines = 2): SlideContent[] {
  if (!Number.isInteger(maxLines) || maxLines < 2 || maxLines > 6) {
    throw new RangeError('Batas baris per slide harus 2–6.');
  }
  const sections = new Map(song.sections.map(section => [section.id, section]));
  const occurrences = new Map<string, number>();
  return song.arrangement.flatMap(sectionId => {
    const section = sections.get(sectionId);
    if (!section) throw new Error(`Bagian tidak ditemukan: ${sectionId}`);
    const occurrence = (occurrences.get(sectionId) ?? 0) + 1;
    occurrences.set(sectionId, occurrence);
    return section.stanzaStarts.flatMap((start, stanza) => {
      const end = section.stanzaStarts[stanza + 1] ?? section.lines.length;
      const slides: SlideContent[] = [];
      for (let offset = start; offset < end; offset += maxLines) {
        slides.push({
          id: `${song.id}/${sectionId}/${occurrence}/${stanza}/${offset - start}`,
          songId: song.id, sectionId, occurrence,
          lines: section.lines.slice(offset, Math.min(end, offset + maxLines)),
        });
      }
      return slides;
    });
  });
}
