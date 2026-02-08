import { create } from 'zustand';
import type { Hexagon, Tool, ProjectData, HexCoord } from '../types';
import { coordToKey, getNeighbors, rotateHexGrid } from '../utils/hexMath';

interface HexGridStore {
  hexagons: Map<string, Hexagon>;
  selectedId: string | null;
  currentColor: string;
  currentTool: Tool;
  backgroundColor: string;

  // Actions
  addHexagon: (q: number, r: number, color?: string) => void;
  removeHexagon: (id: string) => void;
  setHexagonColor: (id: string, color: string) => void;
  toggleWallMount: (id: string) => void;
  toggleDone: (id: string) => void;
  selectHexagon: (id: string | null) => void;
  setCurrentColor: (color: string) => void;
  setCurrentTool: (tool: Tool) => void;
  setBackgroundColor: (color: string) => void;

  // Bulk actions
  generateRectangle: (width: number, height: number, color: string) => void;
  generateShape: (coords: HexCoord[], color: string) => void;
  generateFromImage: (hexagons: Array<{ q: number; r: number; color: string }>) => void;
  clearAll: () => void;
  rotateAll: (clockwise: boolean) => void;

  // Persistence
  exportProject: () => ProjectData;
  importProject: (data: ProjectData) => void;

  // Helpers
  getEmptyNeighbors: (q: number, r: number) => Array<{ q: number; r: number; direction: number }>;
}

export const useHexGrid = create<HexGridStore>((set, get) => ({
  hexagons: new Map<string, Hexagon>([
    ['0,0', { id: '0,0', q: 0, r: 0, color: '#4a90d9' }],
  ]),
  selectedId: null,
  currentColor: '#4a90d9',
  currentTool: 'add',
  backgroundColor: '#1a1a2e',

  addHexagon: (q, r, color) => {
    const id = coordToKey(q, r);
    const hexColor = color ?? get().currentColor;
    set((state) => {
      const newHexagons = new Map(state.hexagons);
      if (!newHexagons.has(id)) {
        newHexagons.set(id, { id, q, r, color: hexColor });
      }
      return { hexagons: newHexagons };
    });
  },

  removeHexagon: (id) => {
    set((state) => {
      const newHexagons = new Map(state.hexagons);
      newHexagons.delete(id);
      return {
        hexagons: newHexagons,
        selectedId: state.selectedId === id ? null : state.selectedId,
      };
    });
  },

  setHexagonColor: (id, color) => {
    set((state) => {
      const newHexagons = new Map(state.hexagons);
      const hex = newHexagons.get(id);
      if (hex) {
        newHexagons.set(id, { ...hex, color });
      }
      return { hexagons: newHexagons };
    });
  },

  toggleWallMount: (id) => {
    set((state) => {
      const newHexagons = new Map(state.hexagons);
      const hex = newHexagons.get(id);
      if (hex) {
        newHexagons.set(id, { ...hex, hasWallMount: !hex.hasWallMount });
      }
      return { hexagons: newHexagons };
    });
  },

  toggleDone: (id) => {
    set((state) => {
      const newHexagons = new Map(state.hexagons);
      const hex = newHexagons.get(id);
      if (hex) {
        newHexagons.set(id, { ...hex, isDone: !hex.isDone });
      }
      return { hexagons: newHexagons };
    });
  },

  selectHexagon: (id) => {
    set({ selectedId: id });
  },

  setCurrentColor: (color) => {
    set({ currentColor: color });
  },

  setCurrentTool: (tool) => {
    set({ currentTool: tool });
  },

  setBackgroundColor: (color) => {
    set({ backgroundColor: color });
  },

  generateRectangle: (width, height, color) => {
    set(() => {
      const newHexagons = new Map<string, Hexagon>();

      for (let row = 0; row < height; row++) {
        for (let col = 0; col < width; col++) {
          const q = col;
          const r = row - Math.floor(col / 2);
          const id = coordToKey(q, r);
          newHexagons.set(id, { id, q, r, color });
        }
      }

      return { hexagons: newHexagons, selectedId: null };
    });
  },

  generateShape: (coords, color) => {
    set(() => {
      const newHexagons = new Map<string, Hexagon>();
      for (const { q, r } of coords) {
        const id = coordToKey(q, r);
        newHexagons.set(id, { id, q, r, color });
      }
      return { hexagons: newHexagons, selectedId: null };
    });
  },

  generateFromImage: (hexagons) => {
    set(() => {
      const newHexagons = new Map<string, Hexagon>();
      for (const { q, r, color } of hexagons) {
        const id = coordToKey(q, r);
        newHexagons.set(id, { id, q, r, color });
      }
      return { hexagons: newHexagons, selectedId: null };
    });
  },

  clearAll: () => {
    set({
      hexagons: new Map([['0,0', { id: '0,0', q: 0, r: 0, color: '#4a90d9' }]]),
      selectedId: null,
    });
  },

  rotateAll: (clockwise) => {
    set((state) => {
      const hexArray = Array.from(state.hexagons.values());
      const coords = hexArray.map(h => ({ q: h.q, r: h.r }));

      const rotatedCoords = rotateHexGrid(coords, clockwise);

      const newHexagons = new Map<string, Hexagon>();
      for (let i = 0; i < rotatedCoords.length; i++) {
        const { q, r } = rotatedCoords[i];
        const id = coordToKey(q, r);
        const original = hexArray[i];
        newHexagons.set(id, { id, q, r, color: original.color, hasWallMount: original.hasWallMount });
      }

      return { hexagons: newHexagons, selectedId: null };
    });
  },

  exportProject: () => {
    const { hexagons, backgroundColor } = get();
    return {
      hexagons: Array.from(hexagons.values()).map(h => ({
        q: h.q,
        r: h.r,
        color: h.color,
        ...(h.hasWallMount && { hasWallMount: true }),
        ...(h.isDone && { isDone: true }),
      })),
      backgroundColor,
    };
  },

  importProject: (data) => {
    const newHexagons = new Map<string, Hexagon>();
    for (const h of data.hexagons) {
      const id = coordToKey(h.q, h.r);
      newHexagons.set(id, { id, q: h.q, r: h.r, color: h.color, hasWallMount: h.hasWallMount, isDone: h.isDone });
    }
    set({
      hexagons: newHexagons,
      selectedId: null,
      backgroundColor: data.backgroundColor ?? '#1a1a2e',
    });
  },

  getEmptyNeighbors: (q, r) => {
    const { hexagons } = get();
    const neighbors = getNeighbors(q, r);
    const emptyNeighbors: Array<{ q: number; r: number; direction: number }> = [];

    for (let i = 0; i < neighbors.length; i++) {
      const neighbor = neighbors[i];
      const key = coordToKey(neighbor.q, neighbor.r);
      if (!hexagons.has(key)) {
        emptyNeighbors.push({ ...neighbor, direction: i });
      }
    }

    return emptyNeighbors;
  },
}));
