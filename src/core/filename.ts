export function pptxFilename(title: string): string {
  const stem = Array.from(title.replace(/[<>:"/\\|?*\p{Cc}]/gu, '-').trim()).slice(0, 100)
    .join('').replace(/^[. ]+|[. ]+$/g, '');
  const reserved = /^(?:CON|PRN|AUX|NUL|COM[1-9¹²³]|LPT[1-9¹²³])(?:\.|$)/i;
  return `${reserved.test(stem) ? `_${stem}` : stem || 'LirikSlide'}.pptx`;
}
