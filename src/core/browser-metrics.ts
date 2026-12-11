import type { MeasureText } from './layout';

export function canvasTextMeasure(): MeasureText {
  const context = document.createElement('canvas').getContext('2d');
  if (!context) throw new Error('Pengukuran teks tidak tersedia di browser ini.');
  return (line, style, fontPt) => {
    const font = `${style.bold ? 'bold' : 'normal'} ${fontPt * 4 / 3}px "${style.fontFamily}"`;
    if (context.font !== font) context.font = font;
    return context.measureText(line).width * 3 / 4;
  };
}
