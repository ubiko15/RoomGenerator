import type { Building, Rectangle, Bounds } from "../types/building";

function isRectangle(obj: unknown): obj is Rectangle {
    if (typeof obj !== "object" || obj === null) {
        return false;
    }

    const rect = obj as Record<string, unknown>;

    return typeof rect.x === "number" && typeof rect.y === "number" && typeof rect.width === "number" && typeof rect.height === "number" && rect.rotation === 0;
}

function isBounds(obj: unknown): obj is Bounds {
    if (typeof obj !== "object" || obj === null) {
        return false;
    }

    const bounds = obj as Record<string, unknown>;

    return typeof bounds.minX === "number" && typeof bounds.minY === "number" && typeof bounds.maxX === "number" && typeof bounds.maxY === "number";
}

export function validateBuilding(data: unknown): asserts data is Building {
    if (typeof data !== "object" || data === null) {
        throw new Error("Gebäudedaten müssen ein Objekt sein.");
    }

    const building = data as Record<string, unknown>;

    if (!Array.isArray(building.rectangles)) {
        throw new Error("rectangles muss Array sein!");
    }

    if (building.rectangles.length === 0) {
        throw new Error("Gebäude muss aus mindestens einem Rechteck bestehen!");
    }

    building.rectangles.forEach((rect, index) => {
        if (!isRectangle(rect)) {
            throw new Error(`Rechteck ${index} ist ungültig.`);
        }
    });

    // Floors prüfen
    if (typeof building.floors !== "number") {
        throw new Error("floors muss eine Zahl sein");
    }

    if (building.floors < 1 || building.floors > 50) {
        throw new Error("floors muss zwischen 1 und 50 liegen");
    }

    // TypeId prüfen (string oder null erlaubt)
    if (building.typeId !== null && typeof building.typeId !== "string") {
        throw new Error("typeId muss string oder null sein");
    }

    // Location prüfen (optional, aber wenn vorhanden, dann string)
    if (building.location !== undefined && typeof building.location !== "string") {
        throw new Error("location muss string oder undefined sein");
    }

    // Bounds prüfen
    if (!isBounds(building.bounds)) {
        throw new Error("bounds ist ungültig");
    }
}

export function validateBuildingLogic(building: Building) {
    const actualMinX = Math.min(...building.rectangles.map((r) => r.x));
    const actualMaxX = Math.max(...building.rectangles.map((r) => r.x + r.width));
    const actualMinY = Math.min(...building.rectangles.map((r) => r.y));
    const actualMaxY = Math.max(...building.rectangles.map((r) => r.y + r.height));

    if (
        Math.abs(actualMaxX - building.bounds.maxX) > 0.01 ||
        Math.abs(actualMinX - building.bounds.minX) > 0.01 ||
        Math.abs(actualMaxY - building.bounds.maxY) > 0.01 ||
        Math.abs(actualMinY - building.bounds.minY) > 0.01
    ) {
        console.warn("Berechnete Grenzen stimmen nicnt mit angegebenen Grenzen überein.");
    }
}
