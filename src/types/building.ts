export interface Rectangle {
    x: number;
    y: number;
    width: number;
    height: number;
    rotation: 0;
}

export interface Bounds {
    minX: number;
    minY: number;
    maxX: number;
    maxY: number;
}

export interface Building {
    rectangles: Rectangle[];
    floors: number;
    typeId: string | null;
    location?: string;
    bounds: Bounds;
}

export const BUILDING_TYPES = ["residential", "commercial", "industrial"] as const;

export type BuildingType = (typeof BUILDING_TYPES)[number];
