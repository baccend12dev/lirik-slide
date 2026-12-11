import Dexie, { type EntityTable } from 'dexie';
import type { LibrarySong, Project, StudioAsset } from '../domain/studio';

export const backgroundId = 'quick-background';
type BackgroundRecord = { id: string; blob: Blob };

export function createDatabase(name = 'LirikSlideStudio') {
  const db = new Dexie(name) as Dexie & {
    assets: EntityTable<BackgroundRecord, 'id'>;
    songs: EntityTable<LibrarySong, 'id'>;
    projects: EntityTable<Project, 'id'>;
    studioAssets: EntityTable<StudioAsset, 'id'>;
    settings: EntityTable<{ key: string; projectId?: string }, 'key'>;
  };
  db.version(1).stores({ assets: 'id' });
  db.version(2).stores({ songs: 'id, updatedAt', projects: 'id, updatedAt', studioAssets: 'id', settings: 'key' });
  return db;
}

export const db = createDatabase();

export const backgroundRepository = {
  async read() { return (await db.assets.get(backgroundId))?.blob; },
  async save(blob: Blob) { await db.assets.put({ id: backgroundId, blob }); },
  async clear() { await db.assets.delete(backgroundId); },
};
