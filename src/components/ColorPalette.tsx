import { useHexGrid } from '../hooks/useHexGrid';
import { useTranslation } from '../i18n/useTranslation';

const PRESET_COLORS = [
  '#4a90d9', // Blue
  '#e74c3c', // Red
  '#2ecc71', // Green
  '#f39c12', // Orange
  '#9b59b6', // Purple
  '#1abc9c', // Turquoise
  '#e91e63', // Pink
  '#795548', // Brown
  '#607d8b', // Gray-Blue
  '#ffffff', // White
  '#ffeb3b', // Yellow
  '#000000', // Black
];

export function ColorPalette() {
  const { currentColor, setCurrentColor, selectedId, setHexagonColor, currentTool } = useHexGrid();
  const { t } = useTranslation();

  const handleColorClick = (color: string) => {
    setCurrentColor(color);
    // Only directly color the selected hexagon in paint mode
    if (selectedId && currentTool === 'paint') {
      setHexagonColor(selectedId, color);
    }
  };

  const handleCustomColor = (e: React.ChangeEvent<HTMLInputElement>) => {
    const color = e.target.value;
    setCurrentColor(color);
    if (selectedId && currentTool === 'paint') {
      setHexagonColor(selectedId, color);
    }
  };

  return (
    <div className="color-palette">
      <h3>{t('colors')}</h3>
      <div className="color-grid">
        {PRESET_COLORS.map((color) => (
          <button
            key={color}
            className={`color-swatch ${color === currentColor ? 'active' : ''}`}
            style={{ backgroundColor: color }}
            onClick={() => handleColorClick(color)}
            title={color}
          />
        ))}
      </div>
      <div className="custom-color">
        <label>
          {t('customColor')}
          <input
            type="color"
            value={currentColor}
            onChange={handleCustomColor}
          />
        </label>
      </div>
    </div>
  );
}
