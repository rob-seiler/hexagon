import { useState, useRef } from 'react';
import { useHexGrid } from '../hooks/useHexGrid';
import { useTranslation } from '../i18n/useTranslation';
import { HEX_SIZE } from '../utils/hexMath';

// Median-cut color quantization
function quantizeColors(pixels: Uint8ClampedArray, numColors: number): string[] {
  // Collect all colors
  const colors: [number, number, number][] = [];
  for (let i = 0; i < pixels.length; i += 4) {
    if (pixels[i + 3] > 128) { // Only non-transparent pixels
      colors.push([pixels[i], pixels[i + 1], pixels[i + 2]]);
    }
  }

  if (colors.length === 0) return ['#808080'];

  // Median-cut algorithm
  function medianCut(colors: [number, number, number][], depth: number): [number, number, number][][] {
    if (depth === 0 || colors.length === 0) {
      return [colors];
    }

    // Find the channel with the largest range
    let maxRange = 0;
    let maxChannel = 0;
    for (let c = 0; c < 3; c++) {
      const values = colors.map(col => col[c]);
      const range = Math.max(...values) - Math.min(...values);
      if (range > maxRange) {
        maxRange = range;
        maxChannel = c;
      }
    }

    // Sort by this channel and split
    colors.sort((a, b) => a[maxChannel] - b[maxChannel]);
    const mid = Math.floor(colors.length / 2);
    const left = colors.slice(0, mid);
    const right = colors.slice(mid);

    return [...medianCut(left, depth - 1), ...medianCut(right, depth - 1)];
  }

  const depth = Math.ceil(Math.log2(numColors));
  const buckets = medianCut(colors, depth).slice(0, numColors);

  // Calculate average color for each bucket
  return buckets.map(bucket => {
    if (bucket.length === 0) return '#808080';
    const avg = bucket.reduce(
      (acc, col) => [acc[0] + col[0], acc[1] + col[1], acc[2] + col[2]],
      [0, 0, 0]
    );
    const r = Math.round(avg[0] / bucket.length);
    const g = Math.round(avg[1] / bucket.length);
    const b = Math.round(avg[2] / bucket.length);
    return `#${r.toString(16).padStart(2, '0')}${g.toString(16).padStart(2, '0')}${b.toString(16).padStart(2, '0')}`;
  });
}

// Find closest color in palette
function findClosestColor(r: number, g: number, b: number, palette: string[]): string {
  let minDist = Infinity;
  let closest = palette[0];

  for (const color of palette) {
    const pr = parseInt(color.slice(1, 3), 16);
    const pg = parseInt(color.slice(3, 5), 16);
    const pb = parseInt(color.slice(5, 7), 16);
    const dist = (r - pr) ** 2 + (g - pg) ** 2 + (b - pb) ** 2;
    if (dist < minDist) {
      minDist = dist;
      closest = color;
    }
  }

  return closest;
}

export function ImageImport() {
  const { generateFromImage } = useHexGrid();
  const { t } = useTranslation();
  const [resolution, setResolution] = useState(15);
  const [numColors, setNumColors] = useState(8);
  const [preview, setPreview] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      setPreview(event.target?.result as string);
    };
    reader.readAsDataURL(file);
  };

  const handleImport = () => {
    if (!preview) return;

    const img = new Image();
    img.onload = () => {
      // Create canvas for image processing
      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d')!;

      // Calculate hexagon grid size
      const hexWidth = HEX_SIZE * 2;
      const hexHeight = Math.sqrt(3) * HEX_SIZE;
      const gridWidth = resolution;
      const gridHeight = Math.round(resolution * (img.height / img.width) * (hexWidth / hexHeight));

      // Scale image to grid size
      canvas.width = gridWidth;
      canvas.height = gridHeight;
      ctx.drawImage(img, 0, 0, gridWidth, gridHeight);

      const imageData = ctx.getImageData(0, 0, gridWidth, gridHeight);
      const pixels = imageData.data;

      // Quantize colors
      const palette = quantizeColors(pixels, numColors);

      // Create hexagons
      const hexagons: Array<{ q: number; r: number; color: string }> = [];

      for (let row = 0; row < gridHeight; row++) {
        for (let col = 0; col < gridWidth; col++) {
          const i = (row * gridWidth + col) * 4;
          const r = pixels[i];
          const g = pixels[i + 1];
          const b = pixels[i + 2];
          const a = pixels[i + 3];

          if (a > 128) {
            const color = findClosestColor(r, g, b, palette);
            const q = col;
            const hexR = row - Math.floor(col / 2);
            hexagons.push({ q, r: hexR, color });
          }
        }
      }

      generateFromImage(hexagons);
    };
    img.src = preview;
  };

  const handleClear = () => {
    setPreview(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  return (
    <div className="image-import">
      <h3>{t('importImage')}</h3>
      <div className="import-controls">
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          onChange={handleFileSelect}
          style={{ display: 'none' }}
        />
        <button
          className="upload-btn"
          onClick={() => fileInputRef.current?.click()}
        >
          {t('chooseImage')}
        </button>

        {preview && (
          <>
            <div className="preview-container">
              <img src={preview} alt={t('preview')} className="preview-image" />
            </div>

            <label>
              {t('resolution')}
              <input
                type="number"
                min={5}
                max={50}
                value={resolution}
                onChange={(e) => setResolution(Math.max(5, Math.min(50, parseInt(e.target.value) || 15)))}
              />
            </label>

            <label>
              {t('numColors')}
              <input
                type="number"
                min={2}
                max={32}
                value={numColors}
                onChange={(e) => setNumColors(Math.max(2, Math.min(32, parseInt(e.target.value) || 8)))}
              />
            </label>

            <button className="generate-btn" onClick={handleImport}>
              {t('import')}
            </button>
            <button className="clear-btn" onClick={handleClear}>
              {t('cancel')}
            </button>
          </>
        )}
      </div>
    </div>
  );
}
