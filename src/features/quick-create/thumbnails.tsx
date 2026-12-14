import { DndContext, KeyboardSensor, PointerSensor, closestCenter, useSensor, useSensors } from '@dnd-kit/core';
import { SortableContext, horizontalListSortingStrategy, sortableKeyboardCoordinates, useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { GripHorizontal, TriangleAlert } from 'lucide-react';
import type { ResolvedSlide } from '../../domain/types';
import type { PreviewAsset } from './background';
import { SlideView } from './slide-view';

function Thumbnail({ slide, asset, selected, index, onSelect, reorder }: {
  slide: ResolvedSlide; asset?: PreviewAsset; selected: boolean; index: number; onSelect: () => void; reorder: boolean;
}) {
  const { setNodeRef, setActivatorNodeRef, attributes, listeners, transform, transition, isDragging } = useSortable({ id: slide.id, disabled: !reorder });
  const label = slide.sectionId === 'song-gap' ? 'Jeda lagu' : !slide.lines.length ? 'Kosong' : '';
  return <li className="thumbnail" ref={setNodeRef}
    style={{ transform: CSS.Translate.toString(transform), transition, zIndex: isDragging ? 2 : undefined }}>
    <button className="thumbnail-slide" aria-current={selected ? 'true' : undefined}
      aria-label={`Slide ${index + 1}${label ? `, ${label.toLowerCase()}` : ''}${slide.overflow ? ', teks meluap' : ''}`} onClick={onSelect}>
      <SlideView slide={slide} asset={asset} thumbnail />
    </button>
    <div className="thumbnail-meta">
      <span>{String(index + 1).padStart(2, '0')}</span>
      {label && <span>{label}</span>}
      {slide.overflow && <TriangleAlert size={13} className="warning" aria-hidden />}
      {reorder && <button className="grip" ref={setActivatorNodeRef} {...attributes} {...listeners}
        aria-label={`Urutkan slide ${index + 1}`}><GripHorizontal size={16} /></button>}
    </div>
  </li>;
}

export function Thumbnails({ slides, index, assets, onSelect, onMove }: {
  slides: readonly ResolvedSlide[]; index: number; assets: ReadonlyMap<string, PreviewAsset>; onSelect: (index: number) => void;
  onMove?: (from: number, to: number) => void;
}) {
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  );
  return <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={({ active, over }) => {
    if (over && active.id !== over.id) onMove?.(slides.findIndex(slide => slide.id === active.id), slides.findIndex(slide => slide.id === over.id));
  }} accessibility={{ screenReaderInstructions: {
    draggable: 'Tekan spasi untuk mengangkat slide, panah untuk memindahkan, spasi untuk meletakkan, atau Escape untuk membatalkan.',
  } }}>
    <SortableContext items={slides.map(slide => slide.id)} strategy={horizontalListSortingStrategy}>
      <ol className="thumbnail-strip" aria-label="Daftar slide">
        {slides.map((slide, i) => <Thumbnail key={slide.id} slide={slide} asset={assets.get(slide.style.assetId ?? '')} reorder={Boolean(onMove)}
          selected={i === index} index={i} onSelect={() => onSelect(i)} />)}
      </ol>
    </SortableContext>
  </DndContext>;
}
