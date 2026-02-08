import { useHexGrid } from '../hooks/useHexGrid';
import { useTranslation } from '../i18n/useTranslation';
import type { Tool } from '../types';
import type { TranslationKey } from '../i18n/translations';

const TOOLS: { id: Tool; labelKey: TranslationKey; icon: string }[] = [
  { id: 'add', labelKey: 'toolAdd', icon: '+' },
  { id: 'paint', labelKey: 'toolPaint', icon: '🎨' },
  { id: 'delete', labelKey: 'toolDelete', icon: '×' },
  { id: 'wallmount', labelKey: 'toolWallmount', icon: '📌' },
  { id: 'done', labelKey: 'toolDone', icon: '✓' },
];

export function ToolSelector() {
  const { currentTool, setCurrentTool } = useHexGrid();
  const { t } = useTranslation();

  return (
    <div className="tool-selector">
      <h3>{t('tools')}</h3>
      <div className="tool-buttons">
        {TOOLS.map(tool => (
          <button
            key={tool.id}
            className={`tool-btn ${tool.id === currentTool ? 'active' : ''}`}
            onClick={() => setCurrentTool(tool.id)}
            title={t(tool.labelKey)}
          >
            {tool.icon}
          </button>
        ))}
      </div>
    </div>
  );
}
