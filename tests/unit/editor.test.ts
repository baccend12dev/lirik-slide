import { expect, it } from 'vitest';
import { createEditor } from '../../src/stores/editor';
import { parseSong } from '../../src/core/parser';
import { generateSlides } from '../../src/core/arrangement';
import { maxImageBytes, validateImageBlob } from '../../src/domain/validation';

it('retains manual slide edits while source changes are staged, and undoes edits', () => {
  const store = createEditor();
  const editor = store.getState();
  editor.setSource('Lentera pagi\nLangit membiru');
  const slides = generateSlides(parseSong(store.getState().committedSource));
  const firstEdit = [{ ...slides[0], lines: ['Lentera di pagi hari'] }];
  editor.editDeck(firstEdit, 0);
  editor.editDeck([], 0);
  editor.setSource('Barisan awan');
  editor.setMaxLines(4);
  expect(store.getState().committedSource).toBe('Lentera pagi\nLangit membiru');
  expect(store.getState().committedMaxLines).toBe(2);
  editor.undo();
  expect(store.getState().manual?.slides).toEqual(firstEdit);
  editor.regenerate();
  expect(store.getState()).toMatchObject({ committedSource: 'Barisan awan', committedMaxLines: 4, manual: null, history: [] });
});

it('rejects spoofed raster uploads, unsupported types, and oversized images', async () => {
  const pngHeader = new Uint8Array([137, 80, 78, 71, 13, 10, 26, 10, 0, 0, 0, 13, 73, 72, 68, 82, 0, 0, 0, 1, 0, 0, 0, 1]);
  await expect(validateImageBlob(new Blob([pngHeader], { type: 'image/png' }))).resolves.toBeUndefined();
  await expect(validateImageBlob(new Blob(['<svg/>'], { type: 'image/png' }))).rejects.toThrow('PNG atau JPEG');
  await expect(validateImageBlob(new Blob([pngHeader], { type: 'image/svg+xml' }))).rejects.toThrow('PNG atau JPEG');
  await expect(validateImageBlob(new Blob([new Uint8Array(maxImageBytes + 1)], { type: 'image/png' }))).rejects.toThrow('10 MB');
  new DataView(pngHeader.buffer).setUint32(16, 20_000_001);
  await expect(validateImageBlob(new Blob([pngHeader], { type: 'image/png' }))).rejects.toThrow('20 megapiksel');
});

it('keeps repeated arrangement references after editing existing sections', () => {
  const store = createEditor();
  const editor = store.getState();
  editor.setSource('#Verse 1\nSinar pagi\n[Chorus]\nAngin laut');
  editor.setArrangement(['Chorus:1', 'Verse 1:1', 'Chorus:1']);
  editor.setSource('#Verse 1\nSinar embun\n[Chorus]\nAngin laut\n[Bridge]\nHarapan');
  expect(store.getState().committedSource).toContain('Sinar pagi');
  editor.regenerate();
  expect(store.getState().arrangement).toEqual(['Chorus:1', 'Verse 1:1', 'Chorus:1', 'Bridge:1']);
});
