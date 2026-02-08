export interface Hexagon {
  id: string;
  q: number;  // Axial coordinate
  r: number;  // Axial coordinate
  color: string;
  hasWallMount?: boolean;  // Has integrated wall mount
  isDone?: boolean;  // Is this hexagon already printed/completed
}

export interface HexCoord {
  q: number;
  r: number;
}

export type Tool = 'add' | 'paint' | 'delete' | 'wallmount' | 'done';

export interface GridState {
  hexagons: Map<string, Hexagon>;
  selectedId: string | null;
  currentColor: string;
  currentTool: Tool;
}

export interface ProjectData {
  hexagons: Array<{ q: number; r: number; color: string; hasWallMount?: boolean; isDone?: boolean }>;
  backgroundColor?: string;
}
