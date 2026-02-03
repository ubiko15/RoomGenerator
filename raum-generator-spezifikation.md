# Raum-Generator Spezifikation

## 1. Übersicht

Ein webbasiertes Tool zur Generierung und Bearbeitung von Räumen für ein RPG. Das Tool kann Gebäude aus einem separaten Map-Generator importieren und daraus detaillierte Raum-Layouts mit Items erstellen.

---

## 2. Gebäude-Import und -Verwaltung

### 2.1 Gebäude laden
- Import von JSON-Dateien im Format aus `building_file_info.md`
- Unterstützte Eigenschaften:
  - `rectangles`: Grundriss-Rechtecke
  - `floors`: Anzahl Stockwerke
  - `typeId`: Gebäudetyp (wichtig für Item-Generierung)
  - `location`: Spezifischer Ort (z.B. "Waffenshop", "Krankenhaus")
  - `bounds`: Bounding Box

### 2.2 Gebäude-Erstellung
- Möglichkeit, Gebäude von Grund auf neu zu erstellen
- Leeres Gebäude ohne importierte Struktur

### 2.3 Typ-Verwaltung
- Änderung des `typeId` nach dem Laden oder bei Neuerststellung
- Typ bestimmt, welche Items in Räumen generiert werden können

---

## 3. Item-Verwaltungssystem

### 3.1 Item-Eigenschaften

#### 3.1.1 Grundlegende Eigenschaften
- **Name**: Bezeichnung des Items
- **Typ-Zuordnung**:
  - Gebäudetyp-spezifisch (z.B. nur in "residential")
  - Beliebiger Typ (in allen Gebäuden)
- **Orts-Spezifikation** (optional):
  - Liste von speziellen Orten (`location`-Werte)
  - Item erscheint nur an diesen Orten
  - Mehrere Orte möglich (z.B. "Waffenshop, Polizeistation")

#### 3.1.2 Geometrische Eigenschaften
- **Form**: Auswahl aus verschiedenen Formen
  - Rechteck
  - Ellipse
  - Rechteck mit runden Kanten
  - Weitere Formen...
- **Maße**:
  - Minimale Breite und Höhe
  - Maximale Breite und Höhe
  - Visuelle Vorschau von minimaler und maximaler Größe

#### 3.1.3 Kollisionseigenschaften
- **Durchlässigkeit** (Checkbox):
  - Aktiviert: Andere Items können in diesem Item generiert werden
  - Deaktiviert: Keine Überlappung mit anderen Items

#### 3.1.4 Enthaltene Elemente
- **Element-Liste**: Strings, die auf/in dem Item sein können
  - Beispiel für Regal: ["Bücher", "Blumentopf", "Lampe"]
- **Anzahl-Bereich**:
  - Minimale Anzahl zu generierender Elemente
  - Maximale Anzahl zu generierender Elemente
  - Beispiel: 1-2 Elemente aus der Liste

### 3.2 Item-Bibliothek
- Zentrale Verwaltung aller verfügbaren Items
- Erstellen, Bearbeiten, Löschen von Item-Definitionen
- Filterung nach Typ und Ort

---

## 4. Raumunterteilung

### 4.1 Wand-Generierung
- **Button**: "Raumunterteilung generieren"
- **Eingabe**: Anzahl der zu generierenden Räume
- **Verhalten**:
  - Bei erneutem Klick: Alte Wände werden gelöscht
  - Neue Wände werden generiert
- **Automatismus**: Keine automatische Tür-Generierung

### 4.2 Tür-Verwaltung (Manuell)
- **Erstellen**: Türen als Rechtecke platzieren
- **Bearbeiten**:
  - Verschieben
  - Größe anpassen
- **Löschen**: Einzelne Türen entfernen

---

## 5. Item-Generierung und -Platzierung

### 5.1 Automatische Generierung
- **Eingabe**: Anzahl zu generierender Items
- **Button**: "Items Generieren"
- **Verteilung**: Zufällig in sichtbaren Räumen

#### 5.1.1 Generierungsregeln
- **Wand-Kollision**: Items dürfen Wände nicht überlappen
- **Item-Kollision**:
  - Überlappung nur erlaubt, wenn mindestens ein Item durchlässig ist
  - Sonst keine Überlappung
- **Typ-Filter**: Nur Items generieren, die zum Gebäudetyp passen
- **Orts-Filter**: Nur Items generieren, die zum `location`-Wert passen

### 5.2 Manuelle Item-Verwaltung
- **Hinzufügen**: Manuelle Platzierung einzelner Items
- **Verschieben**: Drag & Drop
- **Größe ändern**: Interaktive Größenanpassung (innerhalb Min/Max-Grenzen)
- **Löschen**: Einzelne Items entfernen

---

## 6. Stockwerks-Verwaltung

### 6.1 Navigation
- **Button**: "Stockwerk hoch" (+1)
- **Button**: "Stockwerk runter" (-1)
- **Anzeige**: Aktuelles Stockwerk (z.B. "2/5")

### 6.2 Grundriss
- Gleicher Grundriss für alle Stockwerke
- Rechteck-Struktur aus importiertem Gebäude

### 6.3 Persistierung
- **Speicherung**: Automatisch in `localStorage`
  - Raumunterteilung (Wände, Türen)
  - Platzierte Items (Position, Größe, Typ)
  - Pro Stockwerk separater Speicher
- **Laden**: Automatisch beim Stockwerkswechsel
  - Wiederherstellung des letzten Bearbeitungsstands
  - Leeres Stockwerk, falls noch nicht bearbeitet

---

## 7. Benutzeroberfläche - Hauptbereiche

### 7.1 Gebäude-Bereich
- Gebäude laden/erstellen
- Typ-Auswahl/Änderung
- Stockwerks-Navigation
- Gebäude-Informationen anzeigen

### 7.2 Item-Bibliothek
- Item-Liste mit Filter
- Item erstellen/bearbeiten/löschen
- Visuelle Vorschau

### 7.3 Raum-Editor (Canvas/Viewport)
- Visualisierung des Grundrisses
- Anzeige von Wänden und Türen
- Anzeige platzierter Items
- Interaktive Bearbeitung

### 7.4 Steuerung
- Raumunterteilung generieren
- Items generieren
- Manuelle Werkzeuge (Tür platzieren, Item hinzufügen)

---

## 8. Datenstrukturen (Vorschlag)

### 8.1 Item-Definition
```javascript
{
  id: string,
  name: string,
  typeId: string | null, // null = beliebiger Typ
  locations: string[], // Leeres Array = alle Orte
  shape: "rectangle" | "ellipse" | "rounded-rectangle" | ...,
  minWidth: number,
  maxWidth: number,
  minHeight: number,
  maxHeight: number,
  passable: boolean,
  elements: {
    items: string[], // Liste möglicher Elemente
    minCount: number,
    maxCount: number
  }
}
```

### 8.2 Platziertes Item
```javascript
{
  definitionId: string, // Referenz zur Item-Definition
  x: number,
  y: number,
  width: number,
  height: number,
  rotation: number,
  generatedElements: string[] // Konkret generierte Elemente
}
```

### 8.3 Stockwerk-Daten
```javascript
{
  floorNumber: number,
  walls: Line[], // Generierte Wände
  doors: Rectangle[], // Platzierte Türen
  items: PlacedItem[]
}
```

### 8.4 localStorage-Struktur
```javascript
{
  buildingId: string,
  floors: {
    [floorNumber]: FloorData
  }
}
```

---

## 9. Funktionale Anforderungen - Zusammenfassung

### 9.1 Muss-Kriterien
- ✅ Import von Gebäude-JSON-Dateien
- ✅ Erstellung leerer Gebäude
- ✅ Typ-Verwaltung (typeId ändern)
- ✅ Item-Bibliothek mit allen genannten Eigenschaften
- ✅ Automatische Raumunterteilung mit konfigurierbarer Raumanzahl
- ✅ Manuelle Tür-Verwaltung
- ✅ Automatische Item-Generierung mit Kollisionserkennung
- ✅ Manuelle Item-Platzierung und -Bearbeitung
- ✅ Stockwerks-Navigation
- ✅ Persistierung in localStorage

### 9.2 Kann-Kriterien
- Export der fertigen Raum-Layouts
- Rückgängig/Wiederherstellen-Funktion
- Vorlagen für Raumunterteilungen
- Zoom und Pan im Editor
- Mehrfach-Auswahl von Items

---

## 10. Technische Hinweise

### 10.1 Koordinatensystem
- Übernommen aus `building_file_info.md`:
  - Ursprung: Oben links (0, 0)
  - X-Achse: Nach rechts (positiv)
  - Y-Achse: Nach unten (positiv)

### 10.2 Kollisionserkennung
- Rechteck-Rechteck-Kollision (Wände, Items)
- Punkt-in-Polygon für komplexe Formen
- Bounds-basierte Vorab-Checks für Performance

### 10.3 Empfohlene Technologien
- Canvas oder SVG für Visualisierung
- React/Vue für UI-Verwaltung
- Lokale Bibliothek für geometrische Berechnungen
