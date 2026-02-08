import type { HexCoord } from '../types';

// Hexagon size (radius: center to corner)
export const HEX_SIZE = 40;

// Spacing between hexagons (so edges are side-by-side instead of overlapping)
export const HEX_SPACING = 3; // = stroke width

// Flat-top hexagon: 6 neighbors (in edge order, starting at 0°)
// Edge midpoints point in these directions:
export const NEIGHBOR_DIRECTIONS: HexCoord[] = [
  { q: +1, r: 0 },   // Edge 0: bottom-right
  { q: 0, r: +1 },   // Edge 1: bottom
  { q: -1, r: +1 },  // Edge 2: bottom-left
  { q: -1, r: 0 },   // Edge 3: top-left
  { q: 0, r: -1 },   // Edge 4: top
  { q: +1, r: -1 },  // Edge 5: top-right
];

// Coordinate key for Map
export function coordToKey(q: number, r: number): string {
  return `${q},${r}`;
}

export function keyToCoord(key: string): HexCoord {
  const [q, r] = key.split(',').map(Number);
  return { q, r };
}

// Rotates a single hex coordinate 60° clockwise (around origin)
export function rotateHexCW(q: number, r: number): HexCoord {
  // 60° clockwise: (q, r, s) → (-r, -s, -q) where s = -q-r
  const s = -q - r;
  return { q: -r, r: -s };
}

// Rotates a single hex coordinate 60° counter-clockwise (around origin)
export function rotateHexCCW(q: number, r: number): HexCoord {
  // 60° counter-clockwise: (q, r, s) → (-s, -q, -r) where s = -q-r
  const s = -q - r;
  return { q: -s, r: -q };
}

// Calculates the centroid (center) of a list of hex coordinates
export function calculateHexCenter(coords: HexCoord[]): { q: number; r: number } {
  if (coords.length === 0) return { q: 0, r: 0 };

  let sumQ = 0;
  let sumR = 0;
  for (const { q, r } of coords) {
    sumQ += q;
    sumR += r;
  }
  return {
    q: sumQ / coords.length,
    r: sumR / coords.length,
  };
}

// Rotates an entire hex grid by 60° (clockwise or counter-clockwise)
export function rotateHexGrid(coords: HexCoord[], clockwise: boolean): HexCoord[] {
  if (coords.length === 0) return [];

  // Calculate the center
  const center = calculateHexCenter(coords);

  // Rotate each coordinate around the center
  const rotated = coords.map(({ q, r }) => {
    // Translate to origin
    const relQ = q - center.q;
    const relR = r - center.r;

    // Rotate
    const rot = clockwise ? rotateHexCW(relQ, relR) : rotateHexCCW(relQ, relR);

    // Translate back and round
    return {
      q: Math.round(rot.q + center.q),
      r: Math.round(rot.r + center.r),
    };
  });

  return rotated;
}

// Pixel position from axial coordinates (flat-top)
// With spacing factor so adjacent hexagons are slightly apart
export function hexToPixel(q: number, r: number, size: number = HEX_SIZE, spacing: number = HEX_SPACING): { x: number; y: number } {
  const effectiveSize = size + spacing / 2;
  const x = effectiveSize * (3 / 2) * q;
  const y = effectiveSize * (Math.sqrt(3) / 2 * q + Math.sqrt(3) * r);
  return { x, y };
}

// Pixel to hex coordinates (for click detection)
export function pixelToHex(x: number, y: number, size: number = HEX_SIZE): HexCoord {
  const q = (2 / 3 * x) / size;
  const r = (-1 / 3 * x + Math.sqrt(3) / 3 * y) / size;
  return hexRound(q, r);
}

// Rounds floating-point coordinates to integer hex coordinates
function hexRound(q: number, r: number): HexCoord {
  const s = -q - r;

  let rq = Math.round(q);
  let rr = Math.round(r);
  const rs = Math.round(s);

  const qDiff = Math.abs(rq - q);
  const rDiff = Math.abs(rr - r);
  const sDiff = Math.abs(rs - s);

  if (qDiff > rDiff && qDiff > sDiff) {
    rq = -rr - rs;
  } else if (rDiff > sDiff) {
    rr = -rq - rs;
  }

  return { q: rq, r: rr };
}

// All 6 neighbors of a hexagon
export function getNeighbors(q: number, r: number): HexCoord[] {
  return NEIGHBOR_DIRECTIONS.map(dir => ({
    q: q + dir.q,
    r: r + dir.r,
  }));
}

// SVG path for a flat-top hexagon
export function getHexagonPath(size: number = HEX_SIZE): string {
  const points: string[] = [];
  for (let i = 0; i < 6; i++) {
    // Flat-top: Start at 0 degrees (right vertex)
    const angle = (Math.PI / 180) * (60 * i);
    const x = size * Math.cos(angle);
    const y = size * Math.sin(angle);
    points.push(`${x.toFixed(2)},${y.toFixed(2)}`);
  }
  return `M ${points.join(' L ')} Z`;
}

// Calculates the 6 corners of a hexagon (relative to center)
export function getHexagonCorners(size: number = HEX_SIZE): Array<{ x: number; y: number }> {
  const corners: Array<{ x: number; y: number }> = [];
  for (let i = 0; i < 6; i++) {
    const angle = (Math.PI / 180) * (60 * i);
    corners.push({
      x: size * Math.cos(angle),
      y: size * Math.sin(angle),
    });
  }
  return corners;
}

// Calculates inset corners (for shared edges)
export function getInsetCorners(size: number = HEX_SIZE, inset: number = 1.5): Array<{ x: number; y: number }> {
  const corners: Array<{ x: number; y: number }> = [];
  const scale = (size - inset) / size;
  for (let i = 0; i < 6; i++) {
    const angle = (Math.PI / 180) * (60 * i);
    corners.push({
      x: size * scale * Math.cos(angle),
      y: size * scale * Math.sin(angle),
    });
  }
  return corners;
}

// Calculates the midpoints of the 6 edges of a hexagon
export function getEdgeMidpoints(size: number = HEX_SIZE): Array<{ x: number; y: number; direction: number }> {
  const midpoints: Array<{ x: number; y: number; direction: number }> = [];
  for (let i = 0; i < 6; i++) {
    const angle1 = (Math.PI / 180) * (60 * i);
    const angle2 = (Math.PI / 180) * (60 * (i + 1));
    const x = size * (Math.cos(angle1) + Math.cos(angle2)) / 2;
    const y = size * (Math.sin(angle1) + Math.sin(angle2)) / 2;
    midpoints.push({ x, y, direction: i });
  }
  return midpoints;
}

// Finds the closest edge to a click point (relative to hexagon center)
export function findClosestEdge(relX: number, relY: number, size: number = HEX_SIZE): number {
  const midpoints = getEdgeMidpoints(size);
  let closestIndex = 0;
  let closestDist = Infinity;

  for (let i = 0; i < midpoints.length; i++) {
    const dx = relX - midpoints[i].x;
    const dy = relY - midpoints[i].y;
    const dist = dx * dx + dy * dy;
    if (dist < closestDist) {
      closestDist = dist;
      closestIndex = i;
    }
  }

  return closestIndex;
}

// Generates a rectangle of hexagons
export function generateRectangle(width: number, height: number): HexCoord[] {
  const hexagons: HexCoord[] = [];

  for (let row = 0; row < height; row++) {
    for (let col = 0; col < width; col++) {
      // Offset coordinates to axial coordinates (odd-q)
      const q = col;
      const r = row - Math.floor(col / 2);
      hexagons.push({ q, r });
    }
  }

  return hexagons;
}

// Calculates the bounding box of a hexagon set
export function calculateBounds(hexagons: HexCoord[], size: number = HEX_SIZE): {
  minX: number; minY: number; maxX: number; maxY: number; width: number; height: number
} {
  if (hexagons.length === 0) {
    return { minX: 0, minY: 0, maxX: 0, maxY: 0, width: 0, height: 0 };
  }

  let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;

  for (const hex of hexagons) {
    const { x, y } = hexToPixel(hex.q, hex.r, size);
    minX = Math.min(minX, x - size);
    maxX = Math.max(maxX, x + size);
    minY = Math.min(minY, y - size);
    maxY = Math.max(maxY, y + size);
  }

  return {
    minX,
    minY,
    maxX,
    maxY,
    width: maxX - minX,
    height: maxY - minY,
  };
}

// === Shape Generators ===

// Calculates distance from center in hex coordinates
function hexDistance(q: number, r: number): number {
  return (Math.abs(q) + Math.abs(q + r) + Math.abs(r)) / 2;
}

// Generates a filled circle
export function generateCircle(radius: number): HexCoord[] {
  const hexagons: HexCoord[] = [];
  for (let q = -radius; q <= radius; q++) {
    for (let r = -radius; r <= radius; r++) {
      if (hexDistance(q, r) <= radius) {
        hexagons.push({ q, r });
      }
    }
  }
  return hexagons;
}

// Generates a ring
export function generateRing(radius: number): HexCoord[] {
  const hexagons: HexCoord[] = [];
  for (let q = -radius; q <= radius; q++) {
    for (let r = -radius; r <= radius; r++) {
      const dist = hexDistance(q, r);
      if (dist === radius) {
        hexagons.push({ q, r });
      }
    }
  }
  return hexagons;
}

// Generates a triangle (pointing up)
export function generateTriangle(size: number): HexCoord[] {
  const hexagons: HexCoord[] = [];
  for (let row = 0; row < size; row++) {
    const width = row + 1;
    const startQ = -Math.floor(row / 2);
    for (let i = 0; i < width; i++) {
      const q = startQ + i;
      const r = row - Math.floor(q / 2) - Math.floor(size / 2);
      hexagons.push({ q, r });
    }
  }
  return hexagons;
}

// Generates a diamond
export function generateDiamond(size: number): HexCoord[] {
  const hexagons: HexCoord[] = [];
  const half = Math.floor(size / 2);

  for (let q = -half; q <= half; q++) {
    for (let r = -half; r <= half; r++) {
      if (Math.abs(q) + Math.abs(r) <= half) {
        hexagons.push({ q, r });
      }
    }
  }
  return hexagons;
}

// Generates a heart
export function generateHeart(size: number): HexCoord[] {
  const hexagons: HexCoord[] = [];
  const range = size + 2;

  for (let q = -range; q <= range; q++) {
    for (let r = -range; r <= range; r++) {
      // Convert hex coordinates to cartesian coordinates
      const { x, y } = hexToPixel(q, r, 1, 0);

      // Normalize to range [-1.3, 1.3] for the heart formula
      const scale = size * 0.9;
      const nx = x / scale;
      const ny = -(y / scale) + 0.3; // Invert Y and shift up

      // Heart formula: (x² + y² - 1)³ - x²y³ < 0
      const x2 = nx * nx;
      const y2 = ny * ny;
      const y3 = y2 * ny;
      const val = Math.pow(x2 + y2 - 1, 3) - x2 * y3;

      if (val < 0) {
        hexagons.push({ q, r });
      }
    }
  }
  return hexagons;
}

// Generates a star
export function generateStar(size: number, points: number = 5): HexCoord[] {
  const hexagons: HexCoord[] = [];
  const outerRadius = size;
  const innerRadius = size * 0.4;

  for (let q = -size; q <= size; q++) {
    for (let r = -size; r <= size; r++) {
      const { x, y } = hexToPixel(q, r, 1, 0);
      const dist = Math.sqrt(x * x + y * y);
      // Rotate by -90° so a point faces up
      const angle = Math.atan2(y, x) - Math.PI / 2;

      // Calculate the radius at this angle for the star
      const normalizedAngle = ((angle + Math.PI * 2) % (Math.PI * 2 / points)) / (Math.PI * 2 / points);
      const starRadius = innerRadius + (outerRadius - innerRadius) * (1 - Math.abs(normalizedAngle - 0.5) * 2);

      if (dist <= starRadius) {
        hexagons.push({ q, r });
      }
    }
  }
  return hexagons;
}

// Generates a large hexagon from small hexagons
export function generateHexagon(radius: number): HexCoord[] {
  return generateCircle(radius); // A hexagon grid is a circle in hex coordinates
}

// Generates an arc with configurable degrees
export function generateArc(size: number, degrees: number = 180): HexCoord[] {
  const hexagons: HexCoord[] = [];
  const outerRadius = size;
  const innerRadius = size * 0.5;

  // Convert degrees to radians and calculate start/end angles
  // The arc is centered around the top direction (-90° / -π/2)
  const halfAngle = (degrees / 2) * (Math.PI / 180);
  const startAngle = -Math.PI / 2 - halfAngle;
  const endAngle = -Math.PI / 2 + halfAngle;

  for (let q = -size; q <= size; q++) {
    for (let r = -size; r <= size; r++) {
      const { x, y } = hexToPixel(q, r, 1, 0);
      const dist = Math.sqrt(x * x + y * y);
      let angle = Math.atan2(y, x);

      // Normalize angle for comparison (handle wrap-around)
      if (angle > endAngle + Math.PI) angle -= 2 * Math.PI;
      if (angle < startAngle - Math.PI) angle += 2 * Math.PI;

      if (angle >= startAngle && angle <= endAngle) {
        if (dist >= innerRadius && dist <= outerRadius) {
          hexagons.push({ q, r });
        }
      }
    }
  }
  return hexagons;
}

// Generates a rocket (optionally with fire exhaust)
export function generateRocket(size: number, withFire: boolean = false): HexCoord[] {
  const hexagons: HexCoord[] = [];
  const height = size * 2;
  const bodyWidth = size * 0.4;
  const noseHeight = size * 0.6;
  const finSize = size * 0.4;
  const fireHeight = size * 0.8;

  for (let q = -size; q <= size; q++) {
    for (let r = -height; r <= size + (withFire ? size : 0); r++) {
      const { x, y } = hexToPixel(q, r, 1, 0);
      const ny = -y; // Invert Y (rocket points up)

      // Rocket body (rectangle)
      if (Math.abs(x) <= bodyWidth && ny >= 0 && ny <= height - noseHeight) {
        hexagons.push({ q, r });
        continue;
      }

      // Rocket nose (triangle)
      if (ny > height - noseHeight && ny <= height) {
        const noseProgress = (ny - (height - noseHeight)) / noseHeight;
        const noseWidth = bodyWidth * (1 - noseProgress);
        if (Math.abs(x) <= noseWidth) {
          hexagons.push({ q, r });
          continue;
        }
      }

      // Fins (bottom left and right)
      if (ny >= -finSize && ny <= finSize * 0.5) {
        const finProgress = 1 - (ny + finSize) / (finSize * 1.5);
        // Left fin
        if (x < -bodyWidth && x >= -bodyWidth - finSize * (1 - finProgress)) {
          hexagons.push({ q, r });
          continue;
        }
        // Right fin
        if (x > bodyWidth && x <= bodyWidth + finSize * (1 - finProgress)) {
          hexagons.push({ q, r });
          continue;
        }
      }

      // Fire exhaust (optional)
      if (withFire && ny < 0 && ny >= -fireHeight) {
        const fireProgress = -ny / fireHeight; // 0 at top, 1 at bottom
        // Flame shape: wider in middle, narrower at ends
        const flameWidth = bodyWidth * (1 - fireProgress * 0.7) * (0.3 + 0.7 * Math.sin(fireProgress * Math.PI));
        if (Math.abs(x) <= flameWidth) {
          hexagons.push({ q, r });
        }
      }
    }
  }
  return hexagons;
}

// Generates a cloud with configurable number of bumps on top
export function generateCloud(size: number, bubbleCount: number = 3): HexCoord[] {
  const hexagons: HexCoord[] = [];
  const set = new Set<string>();

  // Base body (flat ellipse at bottom)
  const circles: Array<{ cx: number; cy: number; r: number }> = [
    { cx: 0, cy: size * 0.1, r: size * 0.6 },
    { cx: -size * 0.5, cy: size * 0.15, r: size * 0.45 },
    { cx: size * 0.5, cy: size * 0.15, r: size * 0.45 },
  ];

  // Bumps on top based on bubbleCount
  const clampedCount = Math.max(1, Math.min(7, bubbleCount));
  const totalWidth = size * 1.2;
  const spacing = clampedCount > 1 ? totalWidth / (clampedCount - 1) : 0;
  const startX = clampedCount > 1 ? -totalWidth / 2 : 0;

  for (let i = 0; i < clampedCount; i++) {
    const x = startX + i * spacing;
    // Middle bumps slightly larger and higher
    const distFromCenter = Math.abs(x) / (totalWidth / 2 + 0.01);
    const bubbleSize = size * (0.35 + 0.15 * (1 - distFromCenter));
    const bubbleY = -size * (0.2 + 0.15 * (1 - distFromCenter));
    circles.push({ cx: x, cy: bubbleY, r: bubbleSize });
  }

  for (let q = -size * 2; q <= size * 2; q++) {
    for (let r = -size; r <= size; r++) {
      const { x, y } = hexToPixel(q, r, 1, 0);

      for (const circle of circles) {
        const dx = x - circle.cx;
        const dy = y - circle.cy;
        const dist = Math.sqrt(dx * dx + dy * dy);

        if (dist <= circle.r) {
          const key = `${q},${r}`;
          if (!set.has(key)) {
            set.add(key);
            hexagons.push({ q, r });
          }
          break;
        }
      }
    }
  }
  return hexagons;
}

// Generates an L-shape
export function generateLShape(size: number): HexCoord[] {
  const hexagons: HexCoord[] = [];
  const thickness = Math.max(2, Math.floor(size * 0.4));

  for (let row = 0; row < size; row++) {
    for (let col = 0; col < size; col++) {
      // Vertical part (left)
      if (col < thickness) {
        const q = col;
        const r = row - Math.floor(col / 2);
        hexagons.push({ q, r });
      }
      // Horizontal part (bottom)
      else if (row >= size - thickness) {
        const q = col;
        const r = row - Math.floor(col / 2);
        hexagons.push({ q, r });
      }
    }
  }
  return hexagons;
}

// Generates a T-shape
export function generateTShape(size: number): HexCoord[] {
  const hexagons: HexCoord[] = [];
  const thickness = Math.max(2, Math.floor(size * 0.35));
  const halfSize = Math.floor(size / 2);

  for (let row = 0; row < size; row++) {
    for (let col = 0; col < size; col++) {
      // Horizontal part (top)
      if (row < thickness) {
        const q = col - halfSize;
        const r = row - Math.floor((col - halfSize) / 2);
        hexagons.push({ q, r });
      }
      // Vertical part (center)
      else if (col >= halfSize - Math.floor(thickness / 2) && col < halfSize + Math.ceil(thickness / 2)) {
        const q = col - halfSize;
        const r = row - Math.floor((col - halfSize) / 2);
        hexagons.push({ q, r });
      }
    }
  }
  return hexagons;
}

// Generates stairs
export function generateStairs(size: number): HexCoord[] {
  const hexagons: HexCoord[] = [];
  const steps = size;
  const stepWidth = Math.max(2, Math.floor(size * 0.5));
  const stepHeight = Math.max(1, Math.floor(size * 0.3));

  for (let step = 0; step < steps; step++) {
    const startCol = step * stepWidth;
    const startRow = step * stepHeight;

    for (let row = startRow; row < startRow + stepHeight; row++) {
      for (let col = startCol; col < startCol + stepWidth; col++) {
        const q = col;
        const r = row - Math.floor(col / 2);
        hexagons.push({ q, r });
      }
    }
  }
  return hexagons;
}

/**
 * Calculates the assembly order for hexagon tiles using a percolation algorithm.
 *
 * Physical logic:
 * - Upper 3 edges (3, 4, 5): have adapters (protrusions)
 * - Lower 3 edges (0, 1, 2): have recesses
 * - Assembly by sliding up from the front
 * - A tile can only be placed if all tiles at its lower edges are already placed
 *
 * Percolation algorithm:
 * 1. Find the deepest (highest y-value) placeable hexagon
 * 2. Place it and percolate upward (upper neighbors 3, 4, 5)
 * 3. When no more upper neighbors can be placed, find the next
 *    deepest free placeable hexagon
 * 4. Repeat until all hexagons are numbered
 *
 * @returns Map from hex-key to order number (1 = place first)
 */
export function calculateAssemblyOrder(hexagons: Map<string, { q: number; r: number }>): Map<string, number> {
  if (hexagons.size === 0) return new Map();

  const hexSet = new Set(hexagons.keys());
  const placed = new Set<string>();
  const order = new Map<string, number>();
  let currentOrder = 1;

  // Lower edge directions (0, 1, 2): These neighbors must be placed first
  const lowerDirections = [0, 1, 2];
  // Upper edge directions (3, 4, 5): Percolation proceeds in this direction
  const upperDirections = [3, 4, 5];

  // Checks if a hexagon can be placed (all lower neighbors already placed)
  function canPlace(hexKey: string): boolean {
    const hex = hexagons.get(hexKey)!;
    for (const dirIndex of lowerDirections) {
      const dir = NEIGHBOR_DIRECTIONS[dirIndex];
      const neighborKey = coordToKey(hex.q + dir.q, hex.r + dir.r);
      // If neighbor exists but is not placed, this hex cannot be placed
      if (hexSet.has(neighborKey) && !placed.has(neighborKey)) {
        return false;
      }
    }
    return true;
  }

  // Finds the deepest (highest y-value) placeable hexagon
  function findDeepestPlaceable(): string | null {
    let bestKey: string | null = null;
    let bestY = -Infinity;
    let bestX = Infinity;

    for (const hexKey of hexSet) {
      if (placed.has(hexKey)) continue;
      if (!canPlace(hexKey)) continue;

      const hex = hexagons.get(hexKey)!;
      const { x, y } = hexToPixel(hex.q, hex.r, 1, 0);

      // Deepest = highest y-value, at same depth leftmost first
      if (y > bestY || (Math.abs(y - bestY) < 0.1 && x < bestX)) {
        bestY = y;
        bestX = x;
        bestKey = hexKey;
      }
    }

    return bestKey;
  }

  // Percolates upward from a starting point
  function percolateUp(startKey: string): void {
    const queue: string[] = [startKey];

    while (queue.length > 0) {
      // Sort queue: deepest first (highest y), then leftmost first
      queue.sort((a, b) => {
        const hexA = hexagons.get(a)!;
        const hexB = hexagons.get(b)!;
        const posA = hexToPixel(hexA.q, hexA.r, 1, 0);
        const posB = hexToPixel(hexB.q, hexB.r, 1, 0);
        if (Math.abs(posA.y - posB.y) > 0.1) return posB.y - posA.y; // Deepest first
        return posA.x - posB.x; // Then leftmost first
      });

      // Find first placeable element in queue
      let foundIndex = -1;
      for (let i = 0; i < queue.length; i++) {
        if (!placed.has(queue[i]) && canPlace(queue[i])) {
          foundIndex = i;
          break;
        }
      }

      if (foundIndex === -1) break; // No more placeable in this percolation

      const hexKey = queue.splice(foundIndex, 1)[0];
      placed.add(hexKey);
      order.set(hexKey, currentOrder++);

      // Add upper neighbors to queue
      const hex = hexagons.get(hexKey)!;
      for (const dirIndex of upperDirections) {
        const dir = NEIGHBOR_DIRECTIONS[dirIndex];
        const neighborKey = coordToKey(hex.q + dir.q, hex.r + dir.r);
        if (hexSet.has(neighborKey) && !placed.has(neighborKey) && !queue.includes(neighborKey)) {
          queue.push(neighborKey);
        }
      }
    }
  }

  // Main loop: Percolate until all hexagons are placed
  while (placed.size < hexagons.size) {
    const startHex = findDeepestPlaceable();
    if (!startHex) break; // Should not happen if algorithm is correct
    percolateUp(startHex);
  }

  return order;
}
