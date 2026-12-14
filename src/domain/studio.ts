import type { EditorDraft, Style } from './types';
import { defaultStyle } from '../templates/presets';

export type LibrarySong = { id: string; draft: EditorDraft; updatedAt: number };
export type SetlistEntry = { id: string; songId: string; styleOverride?: Partial<Style> };
export type SongGap = 'black' | 'white';
export type Project = {
  id: string; title: string; entries: SetlistEntry[]; activeEntryId?: string; style: Style; updatedAt: number;
  songGap?: SongGap;
};
export type StudioAsset = { id: string; blob: Blob };
export type StudioData = { songs: LibrarySong[]; projects: Project[]; activeProjectId?: string; assets: StudioAsset[] };

export function newProject(id: string, title: string): Project {
  return { id, title, entries: [], style: { ...defaultStyle }, updatedAt: Date.now() };
}

export function removeEntry(project: Project, entryId: string): Project {
  const index = project.entries.findIndex(entry => entry.id === entryId);
  if (index < 0) return project;
  const entries = project.entries.filter(entry => entry.id !== entryId);
  const activeEntryId = project.activeEntryId === entryId
    ? entries[Math.min(index, entries.length - 1)]?.id : project.activeEntryId;
  return { ...project, entries, activeEntryId, updatedAt: Date.now() };
}

export function removeSong(data: StudioData, songId: string): StudioData {
  return {
    ...data, songs: data.songs.filter(song => song.id !== songId),
    projects: data.projects.map(project => project.entries
      .filter(entry => entry.songId === songId)
      .reduce((result, entry) => removeEntry(result, entry.id), project)),
  };
}

export function entryStyle(project: Project, entry?: SetlistEntry): Style {
  return { ...project.style, ...entry?.styleOverride };
}

export function referencedAssets(projects: readonly Project[]): Set<string> {
  const ids = new Set<string>();
  for (const project of projects) {
    if (project.style.assetId) ids.add(project.style.assetId);
    for (const entry of project.entries) {
      if (entry.styleOverride?.assetId) ids.add(entry.styleOverride.assetId);
    }
  }
  return ids;
}
