import { create } from 'zustand';
import type { EditorDraft, ManualDeck, SlideContent, Style } from '../domain/types';
import { normalizeLyrics, parseSong } from '../core/parser';
import { defaultStyle } from '../templates/presets';

type Editor = EditorDraft & {
  style: Style;
  index: number;
  manual: ManualDeck | null;
  history: (ManualDeck | null)[];
  setTitle: (title: string) => void;
  setSource: (source: string) => void;
  setMaxLines: (maxLines: number) => void;
  setStyle: (patch: Partial<Style>) => void;
  select: (index: number) => void;
  regenerate: () => void;
  setArrangement: (arrangement: string[]) => void;
  editDeck: (slides: readonly SlideContent[], index: number) => void;
  undo: () => void;
};

export const emptyDraft: EditorDraft = {
  title: '', source: '', committedSource: '', maxLines: 2, committedMaxLines: 2,
  arrangement: null, manual: null,
};

export function editorDraft({ title, source, committedSource, maxLines, committedMaxLines, arrangement, manual }: Editor): EditorDraft {
  return { title, source, committedSource, maxLines, committedMaxLines, arrangement, manual };
}

export const createEditor = (draft: EditorDraft = emptyDraft) => create<Editor>((set) => ({
  ...draft, style: { ...defaultStyle }, index: draft.manual?.index ?? 0, history: [],
  setTitle: title => set({ title }),
  setSource: source => set(state => {
    if (state.manual || state.arrangement) return { source };
    return { source, committedSource: source, index: 0 };
  }),
  setMaxLines: maxLines => set(state => state.manual ? { maxLines } : { maxLines, committedMaxLines: maxLines, index: 0 }),
  setStyle: patch => set(state => ({ style: { ...state.style, ...patch } })),
  select: index => set({ index }),
  regenerate: () => set(state => {
    let arrangement = state.arrangement;
    if (arrangement && state.source !== state.committedSource) {
      const previous = new Set(parseSong(state.committedSource).arrangement);
      const current = parseSong(state.source).arrangement;
      const available = new Set(current);
      const retained = arrangement.filter(id => available.has(id));
      arrangement = retained.length ? [...retained, ...current.filter(id => !previous.has(id))] : null;
    }
    return { committedSource: state.source, committedMaxLines: state.maxLines, manual: null, history: [], index: 0, arrangement };
  }),
  setArrangement: arrangement => set({ arrangement, manual: null, history: [], index: 0 }),
  editDeck: (slides, index) => set(state => ({
    manual: { slides, index }, index,
    history: [...state.history.slice(-49), state.manual && { ...state.manual, index: state.index }],
  })),
  undo: () => set(state => {
    if (!state.history.length) return state;
    const manual = state.history.at(-1) ?? null;
    return { manual, index: manual?.index ?? state.index, history: state.history.slice(0, -1) };
  }),
}));

export const useEditor = createEditor();

export function manualLines(text: string): string[] {
  const normalized = normalizeLyrics(text);
  return normalized ? normalized.split('\n') : [];
}
