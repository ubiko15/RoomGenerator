import type { Bounds } from "../types/building";

/**
 * Erstellt Transformations-Funktionen für Building → Canvas
 *
 * WARUM EINE FUNKTION UND KEINE KLASSE?
 * Eine Funktion, die ein Objekt mit Methoden zurückgibt, ist oft einfacher
 * und idiomatischer in modernem JavaScript/TypeScript als eine Klasse.
 *
 * @param bounds - Die Bounds des Gebäudes
 * @param canvasWidth - Breite des Canvas in Pixeln
 * @param canvasHeight - Höhe des Canvas in Pixeln
 * @param padding - Abstand zum Rand (Standard: 20px)
 * @returns Objekt mit Transformations-Funktionen
 */
export function createCoordinateTransform(bounds: Bounds, canvasWidth: number, canvasHeight: number, padding: number = 20) {
    // Schritt 1: Berechne die Dimensionen des Gebäudes in Building-Space
    const buildingWidth = bounds.maxX - bounds.minX;
    const buildingHeight = bounds.maxY - bounds.minY;

    // Schritt 2: Berechne verfügbaren Platz auf Canvas (abzüglich Padding)
    // Padding auf beiden Seiten → 2× padding abziehen
    const availableWidth = canvasWidth - 2 * padding;
    const availableHeight = canvasHeight - 2 * padding;

    // Schritt 3: Berechne Skalierungsfaktoren für beide Achsen
    // Faktor = "Wie viele Canvas-Pixel pro Building-Einheit?"
    const scaleX = availableWidth / buildingWidth;
    const scaleY = availableHeight / buildingHeight;

    // Schritt 4: Verwende den KLEINEREN Faktor für beide Achsen
    // WARUM? Damit das Gebäude nicht verzerrt wird!
    // Wenn scaleX=0.5 und scaleY=1.0, nehmen wir 0.5 für beide
    // → Gebäude behält Proportionen, es gibt Leerraum in einer Richtung
    const scale = Math.min(scaleX, scaleY);

    // Schritt 5: Berechne tatsächlich verwendete Größe auf Canvas
    const scaledWidth = buildingWidth * scale;
    const scaledHeight = buildingHeight * scale;

    // Schritt 6: Berechne Offsets für Zentrierung
    // Wenn scaledWidth < availableWidth, gibt es Leerraum
    // Diesen gleichmäßig links und rechts verteilen
    const offsetX = padding + (availableWidth - scaledWidth) / 2;
    const offsetY = padding + (availableHeight - scaledHeight) / 2;

    // WARUM CLOSURES?
    // Die folgenden Funktionen "merken" sich die Werte von scale, offsetX, etc.
    // Das heißt "Closure" — sie haben Zugriff auf den Scope, in dem sie definiert wurden

    /**
     * Transformiert Building X-Koordinate → Canvas X-Pixel
     * Formel: (x - minX) × scale + offsetX
     *
     * Erklärung:
     * 1. (x - minX): Verschiebe so, dass Building bei 0 startet
     * 2. × scale: Skaliere auf Canvas-Größe
     * 3. + offsetX: Verschiebe für Padding und Zentrierung
     */
    function toCanvasX(buildingX: number): number {
        return (buildingX - bounds.minX) * scale + offsetX;
    }

    /**
     * Transformiert Building Y-Koordinate → Canvas Y-Pixel
     * Gleiche Logik wie toCanvasX
     */
    function toCanvasY(buildingY: number): number {
        return (buildingY - bounds.minY) * scale + offsetY;
    }

    /**
     * Transformiert Canvas X-Pixel → Building X-Koordinate
     * Umkehrung von toCanvasX
     *
     * WARUM NÜTZLICH?
     * Später für Interaktivität: Wenn User auf Canvas klickt,
     * müssen wir Canvas-Pixel → Building-Koordinaten umrechnen
     */
    function toBuildingX(canvasX: number): number {
        return (canvasX - offsetX) / scale + bounds.minX;
    }

    /**
     * Transformiert Canvas Y-Pixel → Building Y-Koordinate
     */
    function toBuildingY(canvasY: number): number {
        return (canvasY - offsetY) / scale + bounds.minY;
    }

    // Gib Objekt mit allen Funktionen und nützlichen Werten zurück
    return {
        toCanvasX,
        toCanvasY,
        toBuildingX,
        toBuildingY,
        scale, // Nützlich für Debugging
        offsetX, // Nützlich für Debugging
        offsetY, // Nützlich für Debugging
    };
}
