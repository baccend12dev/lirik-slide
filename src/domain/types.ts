export type Section = { id: string; label: string; lines: string[]; stanzaStarts: number[] };
export type TitlePosition = 'hidden' | 'top-left' | 'top-right' | 'bottom-left' | 'bottom-right';
export type Style = {
  fontFamily: string;
  fontPt: number;
  minFontPt: number;
  color: string;
  background: string;
  assetId?: string;
  align: 'left' | 'center' | 'right';
  marginIn: number;
  bold: boolean;
  autoFit: boolean;
  titlePosition?: TitlePosition;
};
export type Song = {
  id: string;
  title: string;
  source: string;
  sections: Section[];
  arrangement: string[];
  styleOverride?: Partial<Style>;
  updatedAt: number;
};
export type ResolvedText = Readonly<{
  lines: readonly string[];
  boxIn: Readonly<{ x: number; y: number; w: number; h: number }>;
  fontPt: number;
  linePt: number;
  overflow: boolean;
}>;
export type ResolvedSlide = ResolvedText & Readonly<{
  id: string;
  songId: string;
  sectionId: string;
  occurrence: number;
  style: Readonly<Style>;
  title?: ResolvedText & Readonly<{ align: 'left' | 'right' }>;
}>;
export type SlideContent = Omit<ResolvedSlide, keyof ResolvedText | 'style' | 'title'> & Pick<ResolvedText, 'lines'>;
export type ImageAsset = Readonly<{ id: string; data: string; width: number; height: number }>;
export type ManualDeck = { slides: readonly SlideContent[]; index: number };
export type EditorDraft = {
  title: string;
  source: string;
  committedSource: string;
  maxLines: number;
  committedMaxLines: number;
  arrangement: string[] | null;
  manual: ManualDeck | null;
};
