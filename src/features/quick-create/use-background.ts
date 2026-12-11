import { useEffect, useState } from 'react';
import type { Style } from '../../domain/types';
import { backgroundRepository } from '../../storage/db';
import { loadBackground, type PreviewAsset } from './background';

export function useBackground(setStyle: (patch: Partial<Style>) => void) {
  const [asset, setAsset] = useState<PreviewAsset>();
  const [busy, setBusy] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let current = true;
    async function restore() {
      try {
        const blob = await backgroundRepository.read();
        if (!blob || !current) return;
        const image = await loadBackground(blob);
        if (current) {
          setAsset(image);
          setStyle({ assetId: image.id });
        } else URL.revokeObjectURL(image.url);
      } catch {
        if (current) setError('Gambar lokal tidak dapat dipulihkan. Anda masih dapat mengunggah gambar.');
      } finally {
        if (current) setBusy(false);
      }
    }
    void restore();
    return () => { current = false; };
  }, [setStyle]);

  useEffect(() => () => { if (asset) URL.revokeObjectURL(asset.url); }, [asset]);

  async function upload(blob: Blob) {
    setBusy(true);
    setError('');
    try {
      const image = await loadBackground(blob);
      setAsset(image);
      setStyle({ assetId: image.id });
      try {
        await backgroundRepository.save(blob);
      } catch {
        setError('Gambar dipakai untuk sesi ini, tetapi tidak dapat disimpan di perangkat.');
      }
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Gagal memuat gambar.');
    } finally {
      setBusy(false);
    }
  }

  async function remove(patch: Partial<Style> = {}) {
    setStyle({ ...patch, assetId: undefined });
    if (!asset) return;
    setAsset(undefined);
    setBusy(true);
    setError('');
    try {
      await backgroundRepository.clear();
    } catch {
      setError('Gambar dihapus dari sesi ini, tetapi salinan lokal tidak dapat dihapus.');
    } finally {
      setBusy(false);
    }
  }
  return { asset, busy, error, upload, remove };
}
