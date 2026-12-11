import JSZip from 'jszip';
import { expect, it } from 'vitest';
import { parseSong } from '../../src/core/parser';
import { generateSlides } from '../../src/core/arrangement';
import { resolveSlides } from '../../src/core/layout';
import { createDeck } from '../../src/core/export-pptx';
import { defaultStyle } from '../../src/templates/presets';
import { originalLyrics } from '../fixtures/lyrics';

it('writes a widescreen PPTX with ordered native text, style, and explicit spacing', async () => {
  const song = parseSong(originalLyrics, 'Angin Desa');
  song.arrangement.push(song.arrangement[1]);
  const slides = resolveSlides(generateSlides(song), { ...defaultStyle, background: '#142D55' }, line => line.length * 20);
  const bytes = await createDeck(song.title, slides).write({ outputType: 'arraybuffer' });
  const zip = await JSZip.loadAsync(bytes as ArrayBuffer);
  expect(await zip.file('ppt/presentation.xml')!.async('string')).toContain('cx="12192000" cy="6858000"');
  expect(zip.file(/^ppt\/slides\/slide\d+\.xml$/)).toHaveLength(4);
  for (const [index, slide] of slides.entries()) {
    const xml = await zip.file(`ppt/slides/slide${index + 1}.xml`)!.async('string');
    expect(xml).toContain('<p:txBody>');
    expect(xml).toContain('val="142D55"');
    expect(xml).toContain('<a:spcPts val="5280"');
    expect([...xml.matchAll(/<a:t>(.*?)<\/a:t>/g)].map(match => match[1])).toEqual(slide.lines);
    expect(xml).not.toContain('<p:pic>');
  }
  expect(() => createDeck('', [])).toThrow();
  expect(() => createDeck('', [{ ...slides[0], overflow: true }])).toThrow();
  expect(() => createDeck('', [{ ...slides[0], lines: ['Teks\u0000'] }])).toThrow('karakter kontrol');
});
