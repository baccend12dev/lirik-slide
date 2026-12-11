import type { StudioData } from '../domain/studio';
import { db } from './db';

let pending: Promise<unknown> = Promise.resolve();

async function updateTable<T extends { id: string }>(
  table: { bulkDelete(ids: string[]): PromiseLike<void>; bulkPut(items: NoInfer<T>[]): PromiseLike<unknown> },
  before: readonly T[],
  after: readonly T[],
) {
  const prior = new Map(before.map(item => [item.id, item]));
  const changed = after.filter(item => prior.get(item.id) !== item);
  const remaining = new Set(after.map(item => item.id));
  const deleted = before.filter(item => !remaining.has(item.id)).map(item => item.id);
  if (deleted.length) await table.bulkDelete(deleted);
  if (changed.length) await table.bulkPut(changed);
}

export async function openStudio(database = db) {
  await pending.catch(() => undefined);
  const tables = [database.songs, database.projects, database.studioAssets, database.settings];
  let baseline = await database.transaction('r', tables, async (): Promise<StudioData> => {
    const [songs, projects, assets, active] = await Promise.all([
      database.songs.toArray(), database.projects.toArray(), database.studioAssets.toArray(), database.settings.get('studio'),
    ]);
    projects.sort((left, right) => right.updatedAt - left.updatedAt);
    return { songs, projects, assets, activeProjectId: active?.projectId };
  });
  return {
    data: baseline,
    save(next: StudioData) {
      const write = pending.catch(() => undefined).then(() => database.transaction('rw', tables, async () => {
        await updateTable(database.songs, baseline.songs, next.songs);
        await updateTable(database.projects, baseline.projects, next.projects);
        await updateTable(database.studioAssets, baseline.assets, next.assets);
        if (next.activeProjectId !== baseline.activeProjectId) {
          await database.settings.put({ key: 'studio', projectId: next.activeProjectId });
        }
      })).then(() => { baseline = next; });
      pending = write;
      return write;
    },
  };
}
