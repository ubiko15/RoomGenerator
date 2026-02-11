import type { Building } from "../types/building";
import { validateBuildingLogic, validateBuilding } from "../utils/validation";
import { readJSONFile } from "./fileService";

export async function loadBuilding(file: File): Promise<Building> {
    if (!file.name.endsWith(".json")) {
        throw new Error("Nur JSON-Dateien sind erlaubt");
    }

    const maxSize = 10 * 1024 * 1024;
    if (file.size > maxSize) {
        throw new Error("Datei ist zu groß (max. 10 MB");
    }

    const data = await readJSONFile<unknown>(file);

    validateBuilding(data);

    validateBuildingLogic(data);

    console.log("Gebäude erfolgreich geladen:", {
        rectangles: data.rectangles.length,
        floors: data.floors,
        typeId: data.typeId,
        location: data.location,
    });

    return data;
}

export type LoadBuildingResult = { success: true; building: Building } | { success: false; error: string };

export async function loadBuildingSafe(file: File): Promise<LoadBuildingResult> {
    try {
        const building = await loadBuilding(file);
        return { success: true, building };
    } catch (error) {
        // Fehler in benutzerfreundliche Nachricht umwandeln
        let errorMessage = "Unbekannter Fehler beim Laden";

        if (error instanceof Error) {
            errorMessage = error.message;
        }

        return { success: false, error: errorMessage };
    }
}
