# Gebäude JSON-Datei Format

Diese Dokumentation beschreibt das Format der gespeicherten Gebäude-JSON-Dateien, die mit dem Procedural Map Generator exportiert werden. Diese Dateien sind für die Verwendung mit einem separaten Raum-Generator vorgesehen.

## Dateiformat

Die JSON-Datei enthält die vollständige Struktur eines Gebäudes mit seinen geometrischen Eigenschaften.

## Struktur

```json
{
  "rectangles": [
    {
      "x": number,
      "y": number,
      "width": number,
      "height": number,
      "rotation": 0
    }
  ],
  "floors": number,
  "typeId": string | null,
  "location": string | undefined,
  "bounds": {
    "minX": number,
    "minY": number,
    "maxX": number,
    "maxY": number
  }
}
```

## Feldbeschreibungen

### `rectangles` (Array)

Ein Array von Rechtecken, die zusammen den Grundriss des Gebäudes bilden. Jedes Rechteck hat folgende Eigenschaften:

- **`x`** (number): Die X-Koordinate der linken oberen Ecke des Rechtecks (in Pixeln)
- **`y`** (number): Die Y-Koordinate der linken oberen Ecke des Rechtecks (in Pixeln)
- **`width`** (number): Die Breite des Rechtecks (in Pixeln)
- **`height`** (number): Die Höhe des Rechtecks (in Pixeln)
- **`rotation`** (number): Immer **0** - Alle Gebäude werden beim Speichern nach Norden ausgerichtet
    - Das gesamte Gebäude wird als eine Form um sein Zentrum rotiert
    - Die relative Position aller Rechtecke zueinander bleibt erhalten
    - Koordinaten sind relativ zum Ursprung (0, 0) normalisiert

### `floors` (number)

Die Anzahl der Stockwerke des Gebäudes.

- Mindestens: 1
- Maximum (typisch): 50
- Dies ist für die vertikale Ausdehnung im Raum-Generator relevant

### `typeId` (string | null)

Die ID des Gebäudetyps, falls dem Gebäude ein Typ zugewiesen wurde.

- **`null`**: Kein Typ zugewiesen (Standard-Gebäude)
- **`string`**: ID des zugewiesenen Gebäudetyps (z.B. "residential", "commercial", "industrial")
- Dieser Wert kann verwendet werden, um das Gebäude zu kategorisieren und spezifische Eigenschaften oder Räume zu generieren

### `location` (string | undefined)

Der präzise Ort/Name des Gebäudes, falls durch Typpräzisierung zugewiesen.

- **`undefined`**: Kein spezifischer Ort zugewiesen
- **`string`**: Genauer Ort (z.B. "Waffenshop", "Krankenhaus", "Polizeistation")
- Dieser Wert ist nützlich für die Generierung spezifischer Rauminhalte und NPCs
- Wird durch das Typpräzisierungs-System zugewiesen

### `bounds` (Object)

Die Bounding Box des gesamten Gebäudes (kleinster umschließender rechteckiger Bereich).

- **`minX`** (number): Die kleinste X-Koordinate aller Rechtecke
- **`minY`** (number): Die kleinste Y-Koordinate aller Rechtecke
- **`maxX`** (number): Die größte X-Koordinate aller Rechtecke
- **`maxY`** (number): Die größte Y-Koordinate aller Rechtecke

**Verwendung:** Diese Bounds können verwendet werden, um schnell zu prüfen, ob ein Punkt im Gebäude liegt, bevor detailliertere Kollisionsprüfungen durchgeführt werden.

## Beispiel

```json
{
    "rectangles": [
        {
            "x": 0,
            "y": 0,
            "width": 80,
            "height": 60,
            "rotation": 0
        },
        {
            "x": 40,
            "y": 30,
            "width": 50,
            "height": 70,
            "rotation": 0
        }
    ],
    "floors": 3,
    "typeId": "commercial",
    "location": "Waffenshop",
    "bounds": {
        "minX": 0,
        "minY": 0,
        "maxX": 90,
        "maxY": 100
    }
}
```

## Verwendung im Raum-Generator

### 1. Grundriss interpretieren

Jedes Rechteck im `rectangles`-Array repräsentiert einen Teil des Gebäude-Grundrisses. Zusammen bilden sie die komplette Gebäudeform.

**Schritte:**

1. Laden Sie die JSON-Datei
2. Iterieren Sie über alle Rechtecke
3. Verwenden Sie die Rechtecke direkt (keine Rotation nötig, da bereits normalisiert)
4. Verwenden Sie diese Polygone für die Raumgenerierung

### 2. Eckpunkte berechnen

Da alle Rechtecke nach Norden ausgerichtet sind (rotation = 0), ist die Eckpunkte-Berechnung vereinfacht:

```javascript
function getRectangleCorners(rect) {
    // Keine Rotation nötig, da rotation immer 0
    return [
        { x: rect.x, y: rect.y }, // Oben links
        { x: rect.x + rect.width, y: rect.y }, // Oben rechts
        { x: rect.x + rect.width, y: rect.y + rect.height }, // Unten rechts
        { x: rect.x, y: rect.y + rect.height }, // Unten links
    ];
}
```

Falls Sie das Gebäude im Raum-Generator rotieren möchten, können Sie nach dem Laden eine Rotation auf alle Rechtecke anwenden.

### 3. Stockwerke verwenden

Der `floors`-Wert gibt an, wie viele Etagen das Gebäude hat. Dies kann verwendet werden, um:

- Die Gesamthöhe des Gebäudes zu berechnen (z.B. `totalHeight = floors * stockwerkHöhe`)
- Räume auf verschiedenen Ebenen zu generieren
- Treppen/Aufzüge zwischen Stockwerken zu platzieren

### 4. Kollisionserkennung

Verwenden Sie die `bounds` für schnelle Vorab-Checks:

```javascript
function isPointInBounds(point, bounds) {
    return point.x >= bounds.minX && point.x <= bounds.maxX && point.y >= bounds.minY && point.y <= bounds.maxY;
}
```

Für präzise Kollisionserkennung müssen Sie prüfen, ob ein Punkt in einem der Rechtecke liegt:

```javascript
function isPointInRectangle(point, rect) {
    // Vereinfachte Prüfung, da rotation = 0
    return point.x >= rect.x && point.x <= rect.x + rect.width && point.y >= rect.y && point.y <= rect.y + rect.height;
}
```

## Koordinatensystem

- **Ursprung:** Oben links (0, 0)
- **X-Achse:** Nach rechts (positiv)
- **Y-Achse:** Nach unten (positiv)
- **Einheit:** Pixel (kann skaliert werden für Raum-Generator)

## Hinweise

1. **Überlappungen:** Rechtecke können sich überlappen - dies ist beabsichtigt für komplexe Gebäudeformen
2. **Maßstab:** Die Pixel-Koordinaten können nach Bedarf skaliert werden (z.B. 1 Pixel = 1 Meter)
3. **Rotation:** Alle Rechtecke haben `rotation = 0` - das Gebäude ist nach Norden ausgerichtet
4. **Normalisierung:** Das Gebäude wurde beim Speichern rotiert, sodass es nach Norden zeigt und um den Ursprung (0, 0) zentriert ist
5. **Bounds-Genauigkeit:** Die Bounds umschließen das gesamte normalisierte Gebäude

## Versionierung

- **Format-Version:** 1.0
- **Erstellt:** Januar 2026
- **Kompatibilität:** Für Procedural Map Generator v1.0+
