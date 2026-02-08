import { memo } from 'react';
import { hexToPixel, HEX_SIZE, getEdgeMidpoints, NEIGHBOR_DIRECTIONS, coordToKey, getHexagonCorners } from '../utils/hexMath';
import type { Hexagon as HexagonType } from '../types';
import { useHexGrid } from '../hooks/useHexGrid';

interface HexagonProps {
  hexagon: HexagonType;
  isSelected: boolean;
  assemblyOrder: number;
}

const edgeMidpoints = getEdgeMidpoints(HEX_SIZE);
const corners = getHexagonCorners(HEX_SIZE);

export const HexagonComponent = memo(function HexagonComponent({ hexagon, isSelected, assemblyOrder }: HexagonProps) {
  const { q, r, color, id, hasWallMount, isDone } = hexagon;
  const { x, y } = hexToPixel(q, r, HEX_SIZE);

  const {
    hexagons,
    currentTool,
    selectHexagon,
    addHexagon,
    removeHexagon,
    toggleWallMount,
    toggleDone,
  } = useHexGrid();

  // Find empty neighbor positions (for add buttons)
  const emptyNeighbors = NEIGHBOR_DIRECTIONS
    .map((dir, index) => ({
      q: q + dir.q,
      r: r + dir.r,
      direction: index,
    }))
    .filter(n => !hexagons.has(coordToKey(n.q, n.r)));

  const handleHexClick = (e: React.MouseEvent) => {
    e.stopPropagation();

    switch (currentTool) {
      case 'paint':
        // Paint is handled by HexGrid's paintHexAtPosition
        break;
      case 'delete':
        if (hexagons.size > 1) {
          removeHexagon(id);
        }
        break;
      case 'add':
        selectHexagon(isSelected ? null : id);
        break;
      case 'wallmount':
        toggleWallMount(id);
        break;
      case 'done':
        toggleDone(id);
        break;
    }
  };

  const handleContextMenu = (e: React.MouseEvent) => {
    e.preventDefault();
    if (hexagons.size > 1) {
      removeHexagon(id);
    }
  };

  const handleAddClick = (neighborQ: number, neighborR: number, e: React.MouseEvent) => {
    e.stopPropagation();
    addHexagon(neighborQ, neighborR);
  };

  // Generate the hexagon path
  const hexPath = `M ${corners.map(c => `${c.x},${c.y}`).join(' L ')} Z`;

  return (
    <g transform={`translate(${x}, ${y})`}>
      {/* Selection highlight (behind the hexagon) */}
      {isSelected && (
        <polygon
          points={corners.map(c => `${c.x},${c.y}`).join(' ')}
          fill="rgba(255,255,255,0.15)"
          stroke="#ffffff"
          strokeWidth={2}
          className="selection-highlight"
          style={{ pointerEvents: 'none' }}
        />
      )}

      {/* Invisible click area */}
      <polygon
        data-hex-id={id}
        points={corners.map(c => `${c.x},${c.y}`).join(' ')}
        fill="transparent"
        onClick={handleHexClick}
        onMouseDown={(e) => {
          // In paint mode: Let event through so HexGrid can set isPainting
          if (currentTool !== 'paint') {
            e.stopPropagation();
          }
        }}
        onContextMenu={handleContextMenu}
        style={{ cursor: 'pointer' }}
      />

      {/* Hexagon outline */}
      <path
        d={hexPath}
        fill={isDone ? 'rgba(46, 204, 113, 0.25)' : 'none'}
        stroke={color}
        strokeWidth={3}
        strokeLinejoin="round"
        style={{ pointerEvents: 'none' }}
      />

      {/* Done indicator */}
      {isDone && (
        <text
          x={0}
          y={0}
          dy="0.35em"
          textAnchor="middle"
          fill="#2ecc71"
          fontSize={24}
          fontWeight="bold"
          style={{ pointerEvents: 'none', userSelect: 'none' }}
        >
          ✓
        </text>
      )}

      {/* Wall mount indicator */}
      {hasWallMount && (
        <g style={{ pointerEvents: 'none' }}>
          {/* Circle with pin symbol */}
          <circle
            cx={0}
            cy={0}
            r={12}
            fill="rgba(0,0,0,0.6)"
            stroke="#fff"
            strokeWidth={1.5}
          />
          <text
            x={0}
            y={0}
            dy="0.35em"
            textAnchor="middle"
            fill="#fff"
            fontSize={12}
            style={{ userSelect: 'none' }}
          >
            W
          </text>
        </g>
      )}

      {/* Assembly order number (top-left) */}
      <text
        x={corners[4].x + 8}
        y={corners[4].y + 12}
        textAnchor="middle"
        fill="rgba(255,255,255,0.7)"
        fontSize={10}
        fontWeight="bold"
        style={{ pointerEvents: 'none', userSelect: 'none' }}
      >
        {assemblyOrder}
      </text>

      {/* Add buttons on empty edges (only when selected and in add mode) */}
      {isSelected && currentTool === 'add' && emptyNeighbors.map((neighbor) => {
        const midpoint = edgeMidpoints[neighbor.direction];
        return (
          <g
            key={`add-${neighbor.direction}`}
            transform={`translate(${midpoint.x}, ${midpoint.y})`}
            onClick={(e) => handleAddClick(neighbor.q, neighbor.r, e)}
            onMouseDown={(e) => e.stopPropagation()}
            style={{ cursor: 'pointer' }}
          >
            <circle r={8} fill="#4CAF50" stroke="#fff" strokeWidth={1.5} />
            <text
              x={0}
              y={0}
              dy="0.35em"
              textAnchor="middle"
              fill="white"
              fontSize={14}
              fontWeight="bold"
              style={{ pointerEvents: 'none', userSelect: 'none' }}
            >
              +
            </text>
          </g>
        );
      })}
    </g>
  );
});
