import type { ResolvedSlide, ResolvedText, SlideContent, Style } from '../domain/types';

export const slideWidth = 40 / 3;
export const slideHeight = 7.5;
const pointsPerInch = 72;
const lineHeight = 1.2;
const graphemes = new Intl.Segmenter(undefined, { granularity: 'grapheme' });

export type MeasureText = (line: string, style: Readonly<Style>, fontPt: number) => number;

function wrapLine(line: string, width: number, measure: (line: string) => number): string[] {
  if (measure(line) <= width) return [line];
  const rows: string[] = [];
  let row = '';
  for (const token of line.match(/\s+|\S+/gu) ?? []) {
    if (measure(row + token) <= width) {
      row += token;
      continue;
    }
    if (row) rows.push(row);
    row = '';
    if (measure(token) <= width) {
      row = token;
      continue;
    }
    for (const { segment } of graphemes.segment(token)) {
      if (row && measure(row + segment) > width) {
        rows.push(row);
        row = '';
      }
      row += segment;
    }
  }
  if (row) rows.push(row);
  return rows;
}

function fitText(source: readonly string[], boxIn: ResolvedText['boxIn'], style: Readonly<Style>, measure: MeasureText): ResolvedText {
  const width = boxIn.w * pointsPerInch * 0.98;
  const height = boxIn.h * pointsPerInch;
  let fontPt = style.fontPt;

  function layoutAtSize() {
    const measureLine = (line: string) => measure(line, style, fontPt);
    const lines = source.flatMap(line => wrapLine(line, width, measureLine));
    const linePt = Math.round(fontPt * lineHeight * 100) / 100;
    const overflow = lines.length * linePt > height || lines.some(line => measureLine(line) > width);
    return { lines, linePt, overflow };
  }
  let layout = layoutAtSize();
  const minimum = Math.min(fontPt, style.minFontPt);
  while (layout.overflow && style.autoFit && fontPt > minimum) {
    fontPt = Math.max(minimum, fontPt - 1);
    layout = layoutAtSize();
  }
  return { ...layout, lines: Object.freeze(layout.lines), boxIn, fontPt };
}

export function resolveSlides(contents: readonly SlideContent[], style: Style, measure: MeasureText, songTitle = ''): ResolvedSlide[] {
  const { marginIn, titlePosition = 'hidden' } = style;
  const bounds = Object.freeze({ x: marginIn, y: marginIn, w: slideWidth - 2 * marginIn, h: slideHeight - 2 * marginIn });
  const showTitle = titlePosition !== 'hidden' && Boolean(songTitle.trim());
  const top = titlePosition.startsWith('top');
  const titleHeight = 0.65;
  const reservedHeight = titleHeight + 0.16;
  const boxIn = Object.freeze({
    ...bounds,
    y: bounds.y + (showTitle && top ? reservedHeight : 0),
    h: bounds.h - (showTitle ? reservedHeight : 0),
  });
  const title: ResolvedSlide['title'] = showTitle ? Object.freeze({
    ...fitText(songTitle.trim().split(/\r\n?|\n/), Object.freeze({
      ...bounds, y: top ? bounds.y : bounds.y + bounds.h - titleHeight, h: titleHeight,
    }), { ...style, fontPt: 20, minFontPt: 12, autoFit: true }, measure),
    align: titlePosition.endsWith('left') ? 'left' : 'right',
  }) : undefined;
  const resolvedStyle = Object.freeze({ ...style });
  return contents.map(content => {
    const slideTitle = content.lines.length ? title : undefined;
    const lyrics = fitText(content.lines, slideTitle ? boxIn : bounds, resolvedStyle, measure);
    return Object.freeze({ ...content, ...lyrics, style: resolvedStyle, title: slideTitle, overflow: lyrics.overflow || Boolean(slideTitle?.overflow) });
  });
}

