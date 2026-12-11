import { useCallback, useEffect, useRef, useState } from 'react';
import { referencedAssets, type StudioData } from '../../domain/studio';
import { openStudio } from '../../storage/studio-repository';

type SaveState = 'loading' | 'pending' | 'saved' | 'error';

export function useLibrary() {
  const [data, setData] = useState<StudioData>();
  const [status, setStatus] = useState<SaveState>('loading');
  const [attempt, setAttempt] = useState(0);
  const latest = useRef<StudioData>(undefined);
  const queued = useRef<StudioData>(undefined);
  const repository = useRef<Awaited<ReturnType<typeof openStudio>>>(undefined);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const mounted = useRef(false);

  const flush = useCallback(() => {
    clearTimeout(timer.current);
    const snapshot = latest.current;
    if (!snapshot || !repository.current || queued.current === snapshot) return;
    queued.current = snapshot;
    void repository.current.save(snapshot).then(
      () => { if (mounted.current && snapshot === latest.current) setStatus('saved'); },
      () => {
        if (queued.current === snapshot) queued.current = undefined;
        if (mounted.current && snapshot === latest.current) setStatus('error');
      },
    );
  }, []);

  useEffect(() => {
    mounted.current = true;
    let obsolete = false;
    void openStudio().then(session => {
      if (obsolete) return;
      repository.current = session;
      latest.current = queued.current = session.data;
      setData(session.data);
      setStatus('saved');
    }, () => { if (!obsolete) setStatus('error'); });
    const onVisibility = () => { if (document.visibilityState === 'hidden') flush(); };
    document.addEventListener('visibilitychange', onVisibility);
    window.addEventListener('pagehide', flush);
    return () => {
      obsolete = true;
      mounted.current = false;
      document.removeEventListener('visibilitychange', onVisibility);
      window.removeEventListener('pagehide', flush);
      flush();
    };
  }, [attempt, flush]);

  const change = useCallback((update: (current: StudioData) => StudioData, saveNow = false) => {
    if (!latest.current) return;
    const before = latest.current;
    let next = update(before);
    if (next === before) return;
    if (next.projects !== before.projects || next.assets !== before.assets) {
      const ids = referencedAssets(next.projects);
      const kept = next.assets.filter(asset => ids.has(asset.id));
      if (kept.length !== next.assets.length) next = { ...next, assets: kept };
    }
    latest.current = next;
    setData(next);
    setStatus('pending');
    clearTimeout(timer.current);
    if (saveNow) flush();
    else timer.current = setTimeout(flush, 400);
  }, [flush]);

  const retry = () => {
    setStatus(data ? 'pending' : 'loading');
    if (data) flush();
    else setAttempt(value => value + 1);
  };
  return { data, status, change, retry, flush };
}
