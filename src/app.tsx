import { lazy, Suspense, useEffect, useState } from 'react';
import { registerSW } from 'virtual:pwa-register';
import { Button } from './components/ui/button';
import { QuickCreate } from './features/quick-create/quick-create';
const Studio = lazy(() => import('./features/studio/studio').then(module => ({ default: module.Studio })));

export function App() {
  const [studio, setStudio] = useState(() => location.hash === '#studio');
  const [offlineReady, setOfflineReady] = useState(false);

  useEffect(() => {
    const updateMode = () => setStudio(location.hash === '#studio');
    window.addEventListener('hashchange', updateMode);
    return () => window.removeEventListener('hashchange', updateMode);
  }, []);

  useEffect(() => {
    if (!import.meta.env.PROD || !('serviceWorker' in navigator)) return;
    const markReady = () => { if (navigator.serviceWorker.controller) setOfflineReady(true); };
    markReady();
    navigator.serviceWorker.addEventListener('controllerchange', markReady);
    registerSW({ immediate: true, onOfflineReady: () => setOfflineReady(true) });
    return () => navigator.serviceWorker.removeEventListener('controllerchange', markReady);
  }, []);

  const navigation = <nav className="workspace-switch" aria-label="Mode aplikasi">
    <Button asChild size="compact" variant={studio ? 'ghost' : 'outline'}>
      <a href="#quick" aria-current={studio ? undefined : 'page'}>Quick Create</a>
    </Button>
    <Button asChild size="compact" variant={studio ? 'outline' : 'ghost'}>
      <a href="#studio" aria-current={studio ? 'page' : undefined}>Studio</a>
    </Button>
  </nav>;

  return studio ? <Suspense fallback={<main className="studio-loading" role="status">Memuat Studio…</main>}>
    <Studio navigation={navigation} offlineReady={offlineReady} />
  </Suspense>
    : <QuickCreate navigation={navigation} offlineReady={offlineReady} />;
}
