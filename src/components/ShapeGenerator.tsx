import { useState } from 'react';
import { useHexGrid } from '../hooks/useHexGrid';
import { useTranslation } from '../i18n/useTranslation';
import type { TranslationKey } from '../i18n/translations';
import {
  generateCircle,
  generateRing,
  generateTriangle,
  generateDiamond,
  generateHeart,
  generateStar,
  generateHexagon,
  generateArc,
  generateRocket,
  generateCloud,
  generateLShape,
  generateTShape,
  generateStairs,
} from '../utils/hexMath';

type ShapeType = 'rectangle' | 'circle' | 'ring' | 'triangle' | 'diamond' | 'heart' | 'star' | 'hexagon' | 'arc' | 'rocket' | 'cloud' | 'lshape' | 'tshape' | 'stairs';

const SHAPES: { id: ShapeType; labelKey: TranslationKey; icon: string }[] = [
  { id: 'rectangle', labelKey: 'shapeRectangle', icon: '▬' },
  { id: 'circle', labelKey: 'shapeCircle', icon: '●' },
  { id: 'ring', labelKey: 'shapeRing', icon: '○' },
  { id: 'hexagon', labelKey: 'shapeHexagon', icon: '⬡' },
  { id: 'triangle', labelKey: 'shapeTriangle', icon: '▲' },
  { id: 'diamond', labelKey: 'shapeDiamond', icon: '◆' },
  { id: 'heart', labelKey: 'shapeHeart', icon: '♥' },
  { id: 'star', labelKey: 'shapeStar', icon: '★' },
  { id: 'arc', labelKey: 'shapeArc', icon: '◠' },
  { id: 'rocket', labelKey: 'shapeRocket', icon: '🚀' },
  { id: 'cloud', labelKey: 'shapeCloud', icon: '☁' },
  { id: 'lshape', labelKey: 'shapeLShape', icon: '⌐' },
  { id: 'tshape', labelKey: 'shapeTShape', icon: '⊤' },
  { id: 'stairs', labelKey: 'shapeStairs', icon: '⌓' },
];

export function ShapeGenerator() {
  const { currentColor, generateRectangle, generateShape, clearAll, rotateAll } = useHexGrid();
  const { t } = useTranslation();
  const [shape, setShape] = useState<ShapeType>('rectangle');
  const [size, setSize] = useState(5);
  const [width, setWidth] = useState(5);
  const [height, setHeight] = useState(5);

  // Shape-specific options
  const [arcDegrees, setArcDegrees] = useState(180);
  const [rocketFire, setRocketFire] = useState(false);
  const [cloudBubbles, setCloudBubbles] = useState(3);

  const handleGenerate = () => {
    switch (shape) {
      case 'rectangle':
        generateRectangle(width, height, currentColor);
        break;
      case 'circle':
        generateShape(generateCircle(size), currentColor);
        break;
      case 'ring':
        generateShape(generateRing(size), currentColor);
        break;
      case 'triangle':
        generateShape(generateTriangle(size), currentColor);
        break;
      case 'diamond':
        generateShape(generateDiamond(size), currentColor);
        break;
      case 'heart':
        generateShape(generateHeart(size), currentColor);
        break;
      case 'star':
        generateShape(generateStar(size), currentColor);
        break;
      case 'hexagon':
        generateShape(generateHexagon(size), currentColor);
        break;
      case 'arc':
        generateShape(generateArc(size, arcDegrees), currentColor);
        break;
      case 'rocket':
        generateShape(generateRocket(size, rocketFire), currentColor);
        break;
      case 'cloud':
        generateShape(generateCloud(size, cloudBubbles), currentColor);
        break;
      case 'lshape':
        generateShape(generateLShape(size), currentColor);
        break;
      case 'tshape':
        generateShape(generateTShape(size), currentColor);
        break;
      case 'stairs':
        generateShape(generateStairs(size), currentColor);
        break;
    }
  };

  const needsWidthHeight = shape === 'rectangle';

  return (
    <div className="shape-generator">
      <h3>{t('shapes')}</h3>
      <div className="shape-controls">
        <div className="shape-buttons">
          {SHAPES.map(s => (
            <button
              key={s.id}
              className={`shape-btn ${s.id === shape ? 'active' : ''}`}
              onClick={() => setShape(s.id)}
              title={t(s.labelKey)}
            >
              {s.icon}
            </button>
          ))}
        </div>

        {needsWidthHeight ? (
          <>
            <label>
              {t('width')}
              <input
                type="number"
                min={1}
                max={30}
                value={width}
                onChange={(e) => setWidth(Math.max(1, parseInt(e.target.value) || 1))}
              />
            </label>
            <label>
              {t('height')}
              <input
                type="number"
                min={1}
                max={30}
                value={height}
                onChange={(e) => setHeight(Math.max(1, parseInt(e.target.value) || 1))}
              />
            </label>
          </>
        ) : (
          <label>
            {t('size')}
            <input
              type="number"
              min={1}
              max={20}
              value={size}
              onChange={(e) => setSize(Math.max(1, parseInt(e.target.value) || 1))}
            />
          </label>
        )}

        {/* Shape-specific options */}
        {shape === 'arc' && (
          <label>
            {t('degrees')}
            <input
              type="number"
              min={30}
              max={360}
              step={15}
              value={arcDegrees}
              onChange={(e) => setArcDegrees(Math.max(30, Math.min(360, parseInt(e.target.value) || 180)))}
            />
          </label>
        )}

        {shape === 'rocket' && (
          <label className="checkbox-label">
            <input
              type="checkbox"
              checked={rocketFire}
              onChange={(e) => setRocketFire(e.target.checked)}
            />
            {t('withFire')}
          </label>
        )}

        {shape === 'cloud' && (
          <label>
            {t('bumps')}
            <input
              type="number"
              min={1}
              max={7}
              value={cloudBubbles}
              onChange={(e) => setCloudBubbles(Math.max(1, Math.min(7, parseInt(e.target.value) || 3)))}
            />
          </label>
        )}

        <button className="generate-btn" onClick={handleGenerate}>
          {t('generate')}
        </button>
        <button className="clear-btn" onClick={clearAll}>
          {t('reset')}
        </button>

        <div className="rotation-controls">
          <span>{t('rotate')}</span>
          <button
            className="rotate-btn"
            onClick={() => rotateAll(false)}
            title={t('rotateCCW')}
          >
            ↺
          </button>
          <button
            className="rotate-btn"
            onClick={() => rotateAll(true)}
            title={t('rotateCW')}
          >
            ↻
          </button>
        </div>

      </div>
    </div>
  );
}
