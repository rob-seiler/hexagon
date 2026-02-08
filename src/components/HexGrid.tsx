import { useState, useRef, useCallback, useEffect, useMemo } from 'react';
import { HexagonComponent } from './Hexagon';
import { useHexGrid } from '../hooks/useHexGrid';
import { calculateAssemblyOrder } from '../utils/hexMath';

export function HexGrid() {
  const { hexagons, selectedId, selectHexagon, backgroundColor, currentTool, currentColor, setHexagonColor } = useHexGrid();

  // Calculate assembly order
  const assemblyOrder = useMemo(() => calculateAssemblyOrder(hexagons), [hexagons]);

  const [viewBox, setViewBox] = useState({ x: -400, y: -300, width: 800, height: 600 });
  const [isPanning, setIsPanning] = useState(false);
  const [panStart, setPanStart] = useState({ x: 0, y: 0 });
  const [hasMoved, setHasMoved] = useState(false);
  const [isPainting, setIsPainting] = useState(false);
  const svgRef = useRef<SVGSVGElement>(null);
  const lastPaintedHexRef = useRef<string | null>(null);

  // Ref for current viewBox value (for stable callbacks)
  const viewBoxRef = useRef(viewBox);
  useEffect(() => {
    viewBoxRef.current = viewBox;
  }, [viewBox]);

  // Paints the hexagon under the mouse position
  const paintHexAtPosition = useCallback((clientX: number, clientY: number) => {
    const element = document.elementFromPoint(clientX, clientY);
    if (element instanceof SVGElement) {
      const hexId = element.getAttribute('data-hex-id');
      if (hexId && hexId !== lastPaintedHexRef.current) {
        lastPaintedHexRef.current = hexId;
        setHexagonColor(hexId, currentColor);
      }
    }
  }, [currentColor, setHexagonColor]);

  const handleWheel = useCallback((e: React.WheelEvent) => {
    e.preventDefault();
    const scaleFactor = e.deltaY > 0 ? 1.1 : 0.9;

    setViewBox(prev => {
      const newWidth = prev.width * scaleFactor;
      const newHeight = prev.height * scaleFactor;

      // Zoom to center of current view
      return {
        x: prev.x - (newWidth - prev.width) / 2,
        y: prev.y - (newHeight - prev.height) / 2,
        width: newWidth,
        height: newHeight,
      };
    });
  }, []);

  const handleMouseDown = useCallback((e: React.MouseEvent) => {
    // Paint tool: Left click starts drag-paint
    if (e.button === 0 && currentTool === 'paint') {
      setIsPainting(true);
      lastPaintedHexRef.current = null;
      paintHexAtPosition(e.clientX, e.clientY);
      return; // Don't pan while painting
    }

    // Panning with middle mouse, right-click, or left-click (becomes pan when moved)
    if (e.button === 1 || e.button === 2 || e.button === 0) {
      setIsPanning(true);
      setPanStart({ x: e.clientX, y: e.clientY });
      setHasMoved(false);
      if (e.button === 1 || e.button === 2) {
        e.preventDefault();
      }
    }
  }, [currentTool, paintHexAtPosition]);

  const handleMouseMove = useCallback((e: React.MouseEvent) => {
    // Paint drag: Color hexagons under the mouse
    if (isPainting) {
      paintHexAtPosition(e.clientX, e.clientY);
      return;
    }

    if (!isPanning) return;

    const svg = svgRef.current;
    if (!svg) return;

    const dx = e.clientX - panStart.x;
    const dy = e.clientY - panStart.y;

    // Only pan when mouse has moved
    if (Math.abs(dx) > 3 || Math.abs(dy) > 3) {
      setHasMoved(true);
    }

    if (hasMoved || Math.abs(dx) > 3 || Math.abs(dy) > 3) {
      const rect = svg.getBoundingClientRect();
      const vb = viewBoxRef.current;
      const scaledDx = dx * (vb.width / rect.width);
      const scaledDy = dy * (vb.height / rect.height);

      setViewBox(prev => ({
        ...prev,
        x: prev.x - scaledDx,
        y: prev.y - scaledDy,
      }));

      setPanStart({ x: e.clientX, y: e.clientY });
    }
  }, [isPainting, paintHexAtPosition, isPanning, panStart, hasMoved]);

  const handleMouseUp = useCallback((e: React.MouseEvent) => {
    // End painting
    if (isPainting) {
      setIsPainting(false);
      lastPaintedHexRef.current = null;
      return;
    }

    // Only deselect if it was a simple click (not dragged)
    if (e.button === 0 && !hasMoved && isPanning) {
      selectHexagon(null);
    }
    setIsPanning(false);
    setHasMoved(false);
  }, [isPainting, hasMoved, isPanning, selectHexagon]);

  const handleContextMenu = useCallback((e: React.MouseEvent) => {
    e.preventDefault();
  }, []);

  // Prevent default scroll on wheel
  useEffect(() => {
    const svg = svgRef.current;
    if (!svg) return;

    const preventScroll = (e: WheelEvent) => {
      e.preventDefault();
    };

    svg.addEventListener('wheel', preventScroll, { passive: false });
    return () => svg.removeEventListener('wheel', preventScroll);
  }, []);

  const hexagonArray = Array.from(hexagons.values());

  return (
    <svg
      ref={svgRef}
      className="hex-grid"
      viewBox={`${viewBox.x} ${viewBox.y} ${viewBox.width} ${viewBox.height}`}
      onWheel={handleWheel}
      onMouseDown={handleMouseDown}
      onMouseMove={handleMouseMove}
      onMouseUp={handleMouseUp}
      onMouseLeave={() => { setIsPanning(false); setHasMoved(false); setIsPainting(false); lastPaintedHexRef.current = null; }}
      onContextMenu={handleContextMenu}
      style={{ cursor: isPanning && hasMoved ? 'grabbing' : 'default' }}
    >
      {/* Background - extra large for all aspect ratios */}
      <rect
        x={viewBox.x - viewBox.width * 2}
        y={viewBox.y - viewBox.height * 2}
        width={viewBox.width * 5}
        height={viewBox.height * 5}
        fill={backgroundColor}
      />

      {/* Hexagons */}
      {hexagonArray.map(hex => (
        <HexagonComponent
          key={hex.id}
          hexagon={hex}
          isSelected={hex.id === selectedId}
          assemblyOrder={assemblyOrder.get(hex.id) ?? 0}
        />
      ))}
    </svg>
  );
}
