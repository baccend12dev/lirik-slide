import { useState, type ReactNode } from 'react';
import { EyeOff, ImageUp, SlidersHorizontal, X } from 'lucide-react';
import type { ImageAsset, Style, TitlePosition } from '../../domain/types';
import { presets } from '../../templates/presets';
import { Button } from '../../components/ui/button';

const titlePositions: ReadonlyArray<{ value: TitlePosition; label: string }> = [
  { value: 'hidden', label: 'Sembunyikan judul' },
  { value: 'top-left', label: 'Judul di kiri atas' },
  { value: 'top-right', label: 'Judul di kanan atas' },
  { value: 'bottom-left', label: 'Judul di kiri bawah' },
  { value: 'bottom-right', label: 'Judul di kanan bawah' },
];

export function Appearance({ style, asset, hasImage = Boolean(asset), busy, error, onStyle, onPreset, onImage, onRemove, children }: {
  style: Style; asset?: ImageAsset; busy: boolean; error: string;
  hasImage?: boolean;
  onStyle: (patch: Partial<Style>) => void; onPreset: (preset: typeof presets[number]) => void;
  onImage: (file: File) => void; onRemove: () => void;
  children?: ReactNode;
}) {
  const [expanded, setExpanded] = useState(() => !matchMedia('(min-width: 768px) and (max-width: 1199px)').matches);
  return <aside className="appearance panel" aria-labelledby="appearance-heading">
    <details open={expanded} onToggle={event => setExpanded(event.currentTarget.open)}>
      <summary><SlidersHorizontal size={17} /><h2 id="appearance-heading">Tampilan</h2></summary>
      <div className="appearance-content">
        {children}
        <fieldset className="title-position">
          <legend>Posisi judul di slide</legend>
          <div className="title-options">
            {titlePositions.map(({ value, label }) => <label key={value} title={label}>
              <input className="sr-only" type="radio" name="title-position" value={value}
                checked={(style.titlePosition ?? 'hidden') === value}
                onChange={() => onStyle({ titlePosition: value })} />
              {value === 'hidden' ? <EyeOff size={18} aria-hidden="true" /> :
                <svg viewBox="0 0 20 20" width="18" height="18" aria-hidden="true">
                  <rect x="2" y="4" width="16" height="12" rx="2" fill="none" stroke="currentColor" strokeWidth="1.5" />
                  <rect x={value.endsWith('left') ? 5 : 10} y={value.startsWith('top') ? 7 : 11}
                    width="5" height="2" rx="1" fill="currentColor" />
                </svg>}
              <span className="sr-only">{label}</span>
            </label>)}
          </div>
        </fieldset>
        <fieldset>
          <legend>Preset slide</legend>
          <div className="preset-grid">
            {presets.map(preset => <button key={preset.name} className="preset"
              aria-pressed={!style.assetId && preset.background === style.background && preset.color === style.color}
              disabled={busy} onClick={() => onPreset(preset)}>
              <span className="swatch" style={{ backgroundColor: preset.background, color: preset.color }}>Aa</span>
              <span>{preset.name}</span>
            </button>)}
          </div>
        </fieldset>
        <fieldset className="typography">
          <legend>Tipografi</legend>
          <label htmlFor="font-family">Jenis huruf</label>
          <select id="font-family" value={style.fontFamily} onChange={event => onStyle({ fontFamily: event.target.value })}>
            {['Arial', 'Georgia', 'Verdana', 'Tahoma', 'Trebuchet MS', 'Times New Roman'].map(font => <option key={font}>{font}</option>)}
          </select>
          <label className="field-range" htmlFor="font-size">Ukuran teks <output>{style.fontPt} pt</output></label>
          <input id="font-size" type="range" min={24} max={64} value={style.fontPt}
            onChange={event => onStyle({ fontPt: Number(event.target.value) })} />
          <label htmlFor="alignment">Perataan</label>
          <select id="alignment" value={style.align} onChange={event => onStyle({ align: event.target.value as Style['align'] })}>
            <option value="left">Kiri</option><option value="center">Tengah</option><option value="right">Kanan</option>
          </select>
          <label className="field-range" htmlFor="margin">Margin <output>{style.marginIn.toFixed(2)} in</output></label>
          <input id="margin" type="range" min={0.25} max={2} step={0.05} value={style.marginIn}
            onChange={event => onStyle({ marginIn: Number(event.target.value) })} />
          <div className="checks">
            <label><input type="checkbox" checked={style.bold} onChange={event => onStyle({ bold: event.target.checked })} />Tebal</label>
            <label><input type="checkbox" checked={style.autoFit} onChange={event => onStyle({ autoFit: event.target.checked })} />Auto-fit</label>
          </div>
        </fieldset>
        <fieldset>
          <legend>Warna &amp; latar</legend>
          <div className="color-grid">
            <label>Warna teks<input type="color" value={style.color} onChange={event => onStyle({ color: event.target.value.toUpperCase() })} /></label>
            <label>Warna latar<input type="color" value={style.background} onChange={event => onStyle({ background: event.target.value.toUpperCase() })} /></label>
          </div>
          <label className="image-upload">
            <ImageUp size={16} /> {busy ? 'Memuat gambar…' : hasImage ? 'Ganti gambar' : 'Unggah gambar'}
            <input type="file" accept="image/png,image/jpeg" disabled={busy} onChange={event => {
              const file = event.target.files?.[0];
              if (file) onImage(file);
              event.target.value = '';
            }} />
          </label>
          {hasImage && <Button variant="ghost" size="compact" disabled={busy} onClick={onRemove}><X /> Hapus gambar</Button>}
          {error && <p className="warning" role="status">{error}</p>}
        </fieldset>
      </div>
    </details>
  </aside>;
}
