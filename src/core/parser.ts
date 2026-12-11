import type { Section, Song } from '../domain/types';

const sectionName = /^(verse|chorus|bridge|bait|reff)(?:[ \t]+(\d+))?$/i;
const labels: Record<string, string> = {
  verse: 'Verse', bait: 'Verse', chorus: 'Chorus', reff: 'Chorus', bridge: 'Bridge',
};

export function normalizeLyrics(source: string): string {
  return source.replace(/^\uFEFF/, '').replace(/\r\n?/g, '\n').trim();
}

export function parseSong(source: string, title = '', id = 'quick', updatedAt = Date.now()): Song {
  const sections: Section[] = [];
  const counts = new Map<string, number>();
  let label = '';
  let section: Section | undefined;
  let stanzaBreak = false;

  for (const line of normalizeLyrics(source).split('\n')) {
    const marker = /^(?:#\s*(.+)|\[(.+)\])$/.exec(line.trim());
    const name = marker && sectionName.exec(marker[1] ?? marker[2]);
    if (name) {
      label = [labels[name[1].toLowerCase()], name[2]].filter(Boolean).join(' ');
      section = undefined;
      stanzaBreak = false;
    } else if (!line.trim()) {
      stanzaBreak = true;
    } else {
      if (!section) {
        const occurrence = (counts.get(label) ?? 0) + 1;
        counts.set(label, occurrence);
        section = { id: `${label || 'lyrics'}:${occurrence}`, label: label || 'Lirik', lines: [], stanzaStarts: [] };
        sections.push(section);
        stanzaBreak = true;
      }
      if (stanzaBreak) section.stanzaStarts.push(section.lines.length);
      section.lines.push(line);
      stanzaBreak = false;
    }
  }

  return { id, title, source, sections, arrangement: sections.map(({ id }) => id), updatedAt };
}
