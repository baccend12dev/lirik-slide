import { describe, expect, it } from 'vitest';
import { generateSlides } from '../../src/core/arrangement';
import { pptxFilename } from '../../src/core/filename';
import { resolveSlides, type MeasureText } from '../../src/core/layout';
import { parseSong } from '../../src/core/parser';
import { defaultStyle } from '../../src/templates/presets';
import { originalLyrics } from '../fixtures/lyrics';

const measure: MeasureText = (line, _style, pt) => Array.from(line).length * pt / 2;

describe('song engine', () => {
  it('normalizes BOM and line endings without altering inner whitespace, punctuation, or Unicode', () => {
    const text = '#Bait 2\nPagi,  cerah!\n  月\n[Outro]\nUsai';
    const lf = parseSong(text);
    const crlf = parseSong(`\uFEFF\r\n${text.replaceAll('\n', '\r\n')}\r\n`);
    expect(crlf.sections).toEqual(lf.sections);
    expect(lf.sections[0]).toMatchObject({ label: 'Verse 2', lines: ['Pagi,  cerah!', '  月', '[Outro]', 'Usai'] });
  });

  it('omits empty groups and splits 5 + 1 lines as 2 + 2 + 1 + 1', () => {
    expect(generateSlides(parseSong(' \r\n  '))).toEqual([]);
    const slides = generateSlides(parseSong('#Verse\n[Bridge]\nA\nB\nC\nD\nE\n\nF'));
    expect(slides.map(slide => slide.lines)).toEqual([['A', 'B'], ['C', 'D'], ['E'], ['F']]);
    expect(slides.map(slide => slide.sectionId)).toEqual(Array(4).fill('Bridge:1'));
    expect(() => generateSlides(parseSong('A'), 7)).toThrow();
  });

  it('repeats sections by ID without deduplicating explicit source sections', () => {
    const song = parseSong(`${originalLyrics}\n[Chorus]\nNada baru`);
    const [verse, chorus, bridge, explicitChorus] = song.arrangement;
    expect(chorus).not.toBe(explicitChorus);
    const slides = generateSlides({ ...song, arrangement: [verse, chorus, bridge, chorus, explicitChorus] });
    expect(slides.map(slide => slide.sectionId)).toEqual([verse, chorus, bridge, chorus, explicitChorus]);
    expect(slides[3].lines).toEqual(slides[1].lines);
    expect(slides[3].id).not.toBe(slides[1].id);
    expect(() => generateSlides({ ...song, arrangement: ['missing'] })).toThrow();
  });

  it('preserves all characters through wrapping, then reduces font size or flags overflow', () => {
    const lyric = 'Pulang bersama — 👩🏻‍🎤 '.repeat(12).trim();
    const slides = generateSlides(parseSong(lyric));
    const [resolved] = resolveSlides(slides, { ...defaultStyle, marginIn: 2 }, measure);
    expect(resolved.lines.join('')).toBe(lyric);
    expect(resolved.fontPt).toBeLessThan(defaultStyle.fontPt);
    expect(resolved.overflow).toBe(false);
    expect(Object.isFrozen(resolved.lines)).toBe(true);
    const [overflowing] = resolveSlides(slides, { ...defaultStyle, marginIn: 2, autoFit: false }, measure);
    expect(overflowing.overflow).toBe(true);
  });

  it('sanitizes unsafe filenames while preserving Unicode', () => {
    expect(pptxFilename(' .. ')).toBe('LirikSlide.pptx');
    expect(pptxFilename('CON.txt')).toBe('_CON.txt.pptx');
    expect(pptxFilename('Malam / 月?')).toBe('Malam - 月-.pptx');
  });

  it('reserves space for placed titles, but not empty or hidden titles', () => {
    const contents = generateSlides(parseSong('Angin di jendela'));
    const [baseline] = resolveSlides(contents, defaultStyle, measure, 'Langit pagi');
    const [empty] = resolveSlides(contents, { ...defaultStyle, titlePosition: 'top-left' }, measure, '  ');
    expect(baseline.title).toBeUndefined();
    expect(empty.boxIn).toEqual(baseline.boxIn);
    for (const titlePosition of ['top-left', 'top-right', 'bottom-left', 'bottom-right'] as const) {
      const [slide] = resolveSlides(contents, { ...defaultStyle, titlePosition }, measure, 'Langit pagi');
      const title = slide.title!;
      expect(title.lines).toEqual(['Langit pagi']);
      expect(title.align).toBe(titlePosition.endsWith('left') ? 'left' : 'right');
      if (titlePosition.startsWith('top')) expect(title.boxIn.y + title.boxIn.h).toBeLessThan(slide.boxIn.y);
      else expect(slide.boxIn.y + slide.boxIn.h).toBeLessThan(title.boxIn.y);
    }
    const [tooLong] = resolveSlides(contents, { ...defaultStyle, titlePosition: 'bottom-right' }, measure, 'Cahaya '.repeat(200));
    expect(tooLong.title?.overflow).toBe(true);
    expect(tooLong.overflow).toBe(true);
  });
});
