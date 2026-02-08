import { useRef, useMemo, useState } from 'react';
import { useHexGrid } from '../hooks/useHexGrid';
import { useTranslation } from '../i18n/useTranslation';
import type { ProjectData } from '../types';

function formatWeight(grams: number): string {
  if (grams >= 1000) {
    return `${(grams / 1000).toFixed(2)} kg`;
  }
  return `${grams} g`;
}

export function Toolbar() {
  const { hexagons, backgroundColor, exportProject, importProject } = useHexGrid();
  const { t, locale, setLocale } = useTranslation();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [hexWeight, setHexWeight] = useState(0);

  // Calculate color statistics
  const colorStats = useMemo(() => {
    const stats = new Map<string, number>();
    for (const hex of hexagons.values()) {
      stats.set(hex.color, (stats.get(hex.color) || 0) + 1);
    }
    // Sort by frequency (descending)
    return Array.from(stats.entries())
      .sort((a, b) => b[1] - a[1]);
  }, [hexagons]);

  // Count wall mounts
  const wallMountCount = useMemo(() => {
    let count = 0;
    for (const hex of hexagons.values()) {
      if (hex.hasWallMount) count++;
    }
    return count;
  }, [hexagons]);

  // Count completed hexagons
  const doneCount = useMemo(() => {
    let count = 0;
    for (const hex of hexagons.values()) {
      if (hex.isDone) count++;
    }
    return count;
  }, [hexagons]);

  const handleSave = () => {
    const data = exportProject();
    const json = JSON.stringify(data, null, 2);
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);

    const a = document.createElement('a');
    a.href = url;
    a.download = 'hexagon-shelf.json';
    a.click();

    URL.revokeObjectURL(url);
  };

  const handleLoad = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const data = JSON.parse(event.target?.result as string) as ProjectData;
        importProject(data);
      } catch {
        alert(t('loadError'));
      }
    };
    reader.readAsText(file);

    // Reset input
    e.target.value = '';
  };

  const handleExportSVG = () => {
    const svgElement = document.querySelector('.hex-grid');
    if (!svgElement) return;

    // Clone the SVG
    const clone = svgElement.cloneNode(true) as SVGSVGElement;

    // Calculate bounds based on hexagons
    const hexArray = Array.from(hexagons.values());
    if (hexArray.length === 0) return;

    let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
    const HEX_SIZE = 40;

    const PADDING = 15; // More padding for better visibility
    for (const hex of hexArray) {
      const x = HEX_SIZE * (3 / 2) * hex.q;
      const y = HEX_SIZE * (Math.sqrt(3) / 2 * hex.q + Math.sqrt(3) * hex.r);
      minX = Math.min(minX, x - HEX_SIZE - PADDING);
      maxX = Math.max(maxX, x + HEX_SIZE + PADDING);
      minY = Math.min(minY, y - HEX_SIZE - PADDING);
      maxY = Math.max(maxY, y + HEX_SIZE + PADDING);
    }

    const width = maxX - minX;
    const height = maxY - minY;

    clone.setAttribute('viewBox', `${minX} ${minY} ${width} ${height}`);
    clone.setAttribute('width', String(width));
    clone.setAttribute('height', String(height));

    // Remove background and grid pattern
    const rects = clone.querySelectorAll('rect');
    rects.forEach(rect => rect.remove());

    // Add user's background color
    const bg = document.createElementNS('http://www.w3.org/2000/svg', 'rect');
    bg.setAttribute('x', String(minX));
    bg.setAttribute('y', String(minY));
    bg.setAttribute('width', String(width));
    bg.setAttribute('height', String(height));
    bg.setAttribute('fill', backgroundColor);
    clone.insertBefore(bg, clone.firstChild);

    // Remove add-buttons (circles with +) and selection highlights
    clone.querySelectorAll('circle').forEach(c => c.parentElement?.remove());
    clone.querySelectorAll('.selection-highlight').forEach(el => el.remove());

    // Add thin outline to all hexagon paths for better visibility
    clone.querySelectorAll('path').forEach(path => {
      const currentStroke = path.getAttribute('stroke');
      // Only process hexagon outlines (already have a stroke color)
      if (currentStroke && currentStroke !== 'none') {
        // Add an additional thin gray border
        path.setAttribute('stroke', currentStroke);
        path.setAttribute('stroke-width', '3');
        // Create a shadow/outline effect
        const outline = path.cloneNode(true) as SVGPathElement;
        outline.setAttribute('stroke', '#888888');
        outline.setAttribute('stroke-width', '4.5');
        outline.setAttribute('fill', 'none');
        path.parentElement?.insertBefore(outline, path);
      }
    });

    const svgData = new XMLSerializer().serializeToString(clone);
    const blob = new Blob([svgData], { type: 'image/svg+xml' });
    const url = URL.createObjectURL(blob);

    const a = document.createElement('a');
    a.href = url;
    a.download = 'hexagon-shelf.svg';
    a.click();

    URL.revokeObjectURL(url);
  };

  const toggleLocale = () => {
    setLocale(locale === 'de' ? 'en' : 'de');
  };

  return (
    <div className="toolbar">
      <h1>{t('appTitle')}</h1>
      <div className="toolbar-buttons">
        <button onClick={handleSave} title={t('saveProject')}>
          {t('save')}
        </button>
        <button onClick={handleLoad} title={t('loadProject')}>
          {t('load')}
        </button>
        <button onClick={handleExportSVG} title={t('exportAsSvg')}>
          {t('svgExport')}
        </button>
        <button onClick={toggleLocale} className="locale-toggle" title="DE/EN">
          {locale.toUpperCase()}
        </button>
        <input
          ref={fileInputRef}
          type="file"
          accept=".json"
          onChange={handleFileChange}
          style={{ display: 'none' }}
        />
      </div>
      <div className="toolbar-stats">
        <span className="total-count">
          {hexagons.size} {hexagons.size !== 1 ? t('hexagons') : t('hexagon')}
        </span>
        {wallMountCount > 0 && (
          <span className="wallmount-count" title={t('wallMounts')}>
            📌 {wallMountCount}
          </span>
        )}
        <span className="done-count" title={`${doneCount} ${t('doneOf')} ${hexagons.size} ${t('done')}`}>
          ✓ {doneCount}/{hexagons.size}
        </span>
        <label className="weight-input" title={t('weightPerHex')}>
          <input
            type="number"
            min={0}
            value={hexWeight || ''}
            onChange={(e) => setHexWeight(Math.max(0, parseInt(e.target.value) || 0))}
            placeholder="g"
          />
          g/Hex
        </label>
        <div className="color-stats">
          {colorStats.map(([color, count]) => (
            <div key={color} className="color-stat" title={`${count}× ${color}${hexWeight > 0 ? ` = ${formatWeight(count * hexWeight)}` : ''}`}>
              <span className="color-dot" style={{ backgroundColor: color }} />
              <span className="color-count">
                {count}
                {hexWeight > 0 && <span className="color-weight"> ({formatWeight(count * hexWeight)})</span>}
              </span>
            </div>
          ))}
        </div>
        {hexWeight > 0 && (
          <span className="total-weight" title={t('totalWeight')}>
            Σ {formatWeight(hexagons.size * hexWeight)}
          </span>
        )}
      </div>
    </div>
  );
}
