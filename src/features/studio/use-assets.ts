import { useEffect, useState } from 'react';
import type { StudioAsset } from '../../domain/studio';
import { loadBackground, type PreviewAsset } from '../quick-create/background';

export function useAssets(records: readonly StudioAsset[]) {
  const [loaded, setLoaded] = useState<{
    source?: readonly StudioAsset[]; assets: ReadonlyMap<string, PreviewAsset>; error: string;
  }>({ assets: new Map(), error: '' });

  useEffect(() => {
    let obsolete = false;
    const images = new Map<string, PreviewAsset>();
    void Promise.allSettled(records.map(async record => {
      const asset = await loadBackground(record.blob, record.id);
      if (obsolete) URL.revokeObjectURL(asset.url);
      else images.set(asset.id, asset);
    })).then(results => {
      if (!obsolete) setLoaded({
        source: records, assets: images,
        error: results.some(result => result.status === 'rejected') ? 'Sebagian gambar lokal tidak dapat dibuka.' : '',
      });
    });
    return () => {
      obsolete = true;
      for (const asset of images.values()) URL.revokeObjectURL(asset.url);
    };
  }, [records]);

  return { ...loaded, busy: loaded.source !== records };
}
