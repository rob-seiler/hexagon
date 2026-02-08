import { ColorPalette } from './ColorPalette';
import { ToolSelector } from './ToolSelector';
import { ShapeGenerator } from './ShapeGenerator';
import { ImageImport } from './ImageImport';
import { CanvasSettings } from './CanvasSettings';

export function Sidebar() {
  return (
    <aside className="sidebar">
      <ColorPalette />
      <ToolSelector />
      <ShapeGenerator />
      <ImageImport />
      <CanvasSettings />
    </aside>
  );
}
