import pptxgen from 'pptxgenjs';
import type { ImageAsset, ResolvedSlide } from '../domain/types';
import { pptxFilename } from './filename';
import { slideHeight, slideWidth } from './layout';

export function createDeck(title: string, slides: readonly ResolvedSlide[], assets: ReadonlyMap<string, ImageAsset> = new Map()) {
  if (!slides.length) throw new Error('Tidak ada slide untuk diekspor.');
  if (slides.some(slide => slide.overflow)) throw new Error('Perbaiki teks yang meluap sebelum mengekspor.');
  const invalidXml = /[^\u0009\u000A\u000D\u0020-\uD7FF\uE000-\uFFFD\u{10000}-\u{10FFFF}]/u;
  if (invalidXml.test(title) || slides.some(slide =>
    slide.lines.some(line => invalidXml.test(line)) || slide.title?.lines.some(line => invalidXml.test(line)))) {
    throw new Error('Judul atau lirik berisi karakter kontrol yang tidak didukung PowerPoint.');
  }
  const pptx = new pptxgen();
  pptx.defineLayout({ name: 'WIDESCREEN', width: slideWidth, height: slideHeight });
  pptx.layout = 'WIDESCREEN';
  pptx.title = title || 'LirikSlide';
  pptx.author = 'LirikSlide Studio';
  const masters = new Map<string, string>();

  for (const item of slides) {
    const { style, boxIn, fontPt, linePt, lines } = item;
    let masterName: string | undefined;
    if (style.assetId) {
      const asset = assets.get(style.assetId);
      if (!asset) throw new Error('Gambar latar tidak ditemukan.');
      masterName = masters.get(asset.id);
      if (!masterName) {
        masterName = `Background ${masters.size + 1}`;
        pptx.defineSlideMaster({
          title: masterName,
          objects: [{ image: {
            data: asset.data,
            x: 0, y: 0, w: slideHeight * asset.width / asset.height, h: slideHeight,
            sizing: { type: 'cover', w: slideWidth, h: slideHeight },
            altText: 'Gambar latar slide',
          } }],
        });
        masters.set(asset.id, masterName);
      }
    }
    const slide = pptx.addSlide({ masterName });
    slide.background = { color: style.background.slice(1) };
    const textOptions = {
      margin: 0,
      wrap: false,
      align: style.align,
      valign: 'middle',
      fontFace: style.fontFamily,
      bold: style.bold,
      color: style.color.slice(1),
      paraSpaceAfter: 0,
      paraSpaceBefore: 0,
    } as const;
    if (lines.length) {
      slide.addText(lines.join('\n'), {
        ...textOptions, ...boxIn, fontSize: fontPt, lineSpacing: linePt, objectName: 'Lirik',
      });
    }
    if (item.title) {
      const heading = item.title;
      slide.addText(heading.lines.join('\n'), {
        ...textOptions, ...heading.boxIn, align: heading.align,
        fontSize: heading.fontPt, lineSpacing: heading.linePt, objectName: 'Judul lagu',
      });
    }
  }
  return pptx;
}

export async function downloadPptx(title: string, slides: readonly ResolvedSlide[], assets?: ReadonlyMap<string, ImageAsset>) {
  await createDeck(title, slides, assets).writeFile({ fileName: pptxFilename(title), compression: true });
}
