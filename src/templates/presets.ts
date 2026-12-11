import type { Style } from '../domain/types';

export const presets = [
  { name: 'Classic Black', background: '#101010', color: '#FFFFFF' },
  { name: 'Ivory', background: '#F2E7D5', color: '#49392C' },
  { name: 'Midnight Blue', background: '#142D55', color: '#FFFFFF' },
  { name: 'Forest', background: '#20483D', color: '#F1F5E8' },
  { name: 'Plum', background: '#38234F', color: '#FFFFFF' },
  { name: 'Paper', background: '#FFFFFF', color: '#202020' },
] as const;

export const defaultStyle: Style = {
  fontFamily: 'Arial', fontPt: 44, minFontPt: 24, color: presets[0].color,
  background: presets[0].background, align: 'center', marginIn: 0.85, bold: true, autoFit: true,
};
