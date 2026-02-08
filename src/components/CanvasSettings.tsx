import { useHexGrid } from '../hooks/useHexGrid';
import { useTranslation } from '../i18n/useTranslation';
import type { TranslationKey } from '../i18n/translations';

const BACKGROUND_PRESETS: { color: string; labelKey: TranslationKey }[] = [
  { color: '#1a1a2e', labelKey: 'bgDarkBlue' },
  { color: '#0f0f1a', labelKey: 'bgBlack' },
  { color: '#ffffff', labelKey: 'bgWhite' },
  { color: '#f5f5f5', labelKey: 'bgLightGray' },
  { color: '#2d2d2d', labelKey: 'bgDarkGray' },
  { color: '#1a3a1a', labelKey: 'bgDarkGreen' },
];

export function CanvasSettings() {
  const { backgroundColor, setBackgroundColor } = useHexGrid();
  const { t } = useTranslation();

  return (
    <div className="canvas-settings">
      <h3>{t('background')}</h3>
      <div className="background-presets">
        {BACKGROUND_PRESETS.map((preset) => (
          <button
            key={preset.color}
            className={`color-swatch ${preset.color === backgroundColor ? 'active' : ''}`}
            style={{ backgroundColor: preset.color, border: preset.color === '#ffffff' ? '1px solid #ccc' : undefined }}
            onClick={() => setBackgroundColor(preset.color)}
            title={t(preset.labelKey)}
          />
        ))}
      </div>
      <div className="custom-color">
        <label>
          {t('customColor')}
          <input
            type="color"
            value={backgroundColor}
            onChange={(e) => setBackgroundColor(e.target.value)}
          />
        </label>
      </div>
    </div>
  );
}
