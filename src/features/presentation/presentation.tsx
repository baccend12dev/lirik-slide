import { useLayoutEffect, useRef, type KeyboardEvent } from 'react';
import type { ResolvedSlide } from '../../domain/types';
import type { PreviewAsset } from '../quick-create/background';
import { SlideView } from '../quick-create/slide-view';

export function Presentation({ slide, asset, blackout, onBlackout, onMove, onClose, onFallback }: {
  slide: ResolvedSlide; asset?: PreviewAsset; blackout: boolean; onBlackout: () => void;
  onMove: (delta: number) => void; onClose: () => void; onFallback: () => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const callbacks = useRef({ onClose, onFallback });
  callbacks.current = { onClose, onFallback };
  const touchStart = useRef({ x: 0, y: 0 });

  useLayoutEffect(() => {
    const element = dialog.current!;
    const origin = document.activeElement;
    let cancelled = false;
    let enteredFullscreen = false;
    element.showModal();
    const handleChange = () => {
      if (document.fullscreenElement === element) enteredFullscreen = true;
      else if (enteredFullscreen) callbacks.current.onClose();
    };
    document.addEventListener('fullscreenchange', handleChange);
    if (element.requestFullscreen) {
      element.requestFullscreen().catch(() => { if (!cancelled) callbacks.current.onFallback(); });
    } else callbacks.current.onFallback();
    return () => {
      cancelled = true;
      document.removeEventListener('fullscreenchange', handleChange);
      if (document.fullscreenElement === element) void document.exitFullscreen().catch(() => {});
      element.close();
      if (origin instanceof HTMLElement) origin.focus();
    };
  }, []);

  function handleKey(event: KeyboardEvent<HTMLDialogElement>) {
    if (event.key === 'Escape') { event.preventDefault(); onClose(); }
    if (['ArrowRight', 'ArrowLeft', ' '].includes(event.key)) {
      event.preventDefault();
      onMove(event.key === 'ArrowLeft' ? -1 : 1);
    }
    if (event.key.toLowerCase() === 'b' && !event.repeat) onBlackout();
  }

  return <dialog className="presentation" ref={dialog} aria-label="Tayangan lirik" onKeyDown={handleKey}
    onCancel={event => { event.preventDefault(); onClose(); }}
    onTouchStart={event => {
      const { clientX, clientY } = event.changedTouches[0];
      touchStart.current = { x: clientX, y: clientY };
    }}
    onTouchEnd={event => {
      const { clientX, clientY } = event.changedTouches[0];
      const dx = clientX - touchStart.current.x;
      const dy = clientY - touchStart.current.y;
      if (Math.abs(dx) > Math.abs(dy) && Math.abs(dx) > 45) onMove(dx < 0 ? 1 : -1);
      else if (dy > 60) onClose();
      else if (dy < -60) onBlackout();
    }}>
    <div className="sr-only presentation-keys">
      <button autoFocus onClick={onClose}>Keluar dari tayangan</button>
      <button onClick={() => onMove(-1)}>Slide sebelumnya</button>
      <button onClick={() => onMove(1)}>Slide berikutnya</button>
      <button onClick={onBlackout}>Alihkan layar hitam</button>
    </div>
    {blackout ? null : <div className="projection"><SlideView slide={slide} asset={asset} /></div>}
  </dialog>;
}
