import type { ResolvedSlide, ResolvedText, Style } from '../../domain/types';
import type { PreviewAsset } from './background';
import { slideHeight, slideWidth } from '../../core/layout';
import { PanelsTopLeft } from 'lucide-react';

function SlideText({ text, align, kind }: { text: ResolvedText; align: Style['align']; kind: 'lyrics' | 'title' }) {
  const { boxIn, fontPt, linePt } = text;
  const slidePoints = slideWidth * 72;
  return <div className={`slide-text slide-${kind}`} style={{
    left: `${boxIn.x / slideWidth * 100}%`, top: `${boxIn.y / slideHeight * 100}%`,
    width: `${boxIn.w / slideWidth * 100}%`, height: `${boxIn.h / slideHeight * 100}%`,
    fontSize: `${fontPt / slidePoints * 100}cqw`, lineHeight: `${linePt / slidePoints * 100}cqw`, textAlign: align,
  }}>{text.lines.join('\n')}</div>;
}

export function SlideView({ slide, asset, thumbnail = false, emptyHint = 'Tempel lirik untuk melihat pratinjau.' }: {
  slide?: ResolvedSlide; asset?: PreviewAsset; thumbnail?: boolean; emptyHint?: string;
}) {
  if (!slide) return <div className="slide-surface slide-empty">
    <div className="empty-icon"><PanelsTopLeft size={26} strokeWidth={1.45} /></div>
    <strong>Belum ada slide</strong>
    <span>{emptyHint}</span>
  </div>;

  const { style, title } = slide;
  return <div className="slide-surface" aria-hidden={thumbnail || undefined} style={{
    backgroundColor: style.background, color: style.color,
    fontFamily: style.fontFamily, fontWeight: style.bold ? 700 : 400,
    backgroundImage: asset && asset.id === style.assetId ? `url("${asset.url}")` : undefined,
  }}>
    {title && <SlideText text={title} align={title.align} kind="title" />}
    {!!slide.lines.length && <SlideText text={slide} align={style.align} kind="lyrics" />}
  </div>;
}
