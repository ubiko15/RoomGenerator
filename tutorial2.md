# Schritt-für-Schritt: Gebäude laden (2.1)

## Übersicht: Was wir bauen

Ein System zum Laden von JSON-Gebäudedateien mit:
- Type Safety (TypeScript weiß, was in der Datei steckt)
- Fehlerbehandlung (falls die Datei kaputt ist)
- Validierung (prüfen, ob die Daten korrekt sind)
- Benutzerfreundliche File-Upload-Funktion

---

## Schritt 1: TypeScript-Typen definieren

**Warum zuerst Typen?**
- TypeScript kann nur helfen, wenn es weiß, wie deine Daten aussehen
- Typen sind wie ein "Vertrag": Sie beschreiben exakt, was erlaubt ist
- Einmal definiert, warnt dich TypeScript bei jedem Fehler
- **Analogie:** Wie ein Bauplan, bevor du anfängst zu bauen

Erstelle `src/types/building.ts`:

```typescript
// src/types/building.ts

/**
 * Ein einzelnes Rechteck im Gebäude-Grundriss
 * Warum Interface statt Type? 
 * - Interfaces sind erweiterbar (falls du später mehr Eigenschaften brauchst)
 * - Bessere Fehlermeldungen im Editor
 */
export interface Rectangle {
    x: number;        // X-Koordinate (oben links)
    y: number;        // Y-Koordinate (oben links)
    width: number;    // Breite in Pixeln
    height: number;   // Höhe in Pixeln
    rotation: 0;      // Immer 0 (literal type - nur dieser Wert erlaubt!)
}

/**
 * Bounding Box - der kleinste Rahmen um alle Rechtecke
 * Warum separate Interface?
 * - Wiederverwendbar (z.B. für Räume später)
 * - Klare Struktur statt verschachteltes Object
 */
export interface Bounds {
    minX: number;
    minY: number;
    maxX: number;
    maxY: number;
}

/**
 * Das komplette Gebäude
 * Warum nullable/optional Felder?
 * - typeId kann null sein (laut Spec)
 * - location kann undefined sein (laut Spec)
 * - TypeScript erzwingt dann, dass du vor Verwendung prüfst!
 */
export interface Building {
    rectangles: Rectangle[];      // Array - mindestens 1 Rechteck
    floors: number;                // Anzahl Stockwerke (1-50)
    typeId: string | null;         // Gebäudetyp oder null
    location?: string;             // Optional - kann fehlen
    bounds: Bounds;                // Bounding Box
}

/**
 * Gebäude-Typ-IDs als Konstanten
 * Warum as const?
 * - Macht das Array zu einem "readonly tuple"
 * - TypeScript kann damit präzise Typ-Checks machen
 * - Autocomplete in der IDE zeigt nur diese Werte
 */
export const BUILDING_TYPES = [
    'residential',
    'commercial', 
    'industrial'
] as const;

// Type aus Array ableiten - DRY (Don't Repeat Yourself)
export type BuildingType = typeof BUILDING_TYPES[number];
// Das bedeutet: BuildingType = 'residential' | 'commercial' | 'industrial'
```

**TypeScript-Tipp 1: Union Types vs Enums**
```typescript
// Union Type (empfohlen für einfache Fälle)
type Status = 'loading' | 'success' | 'error';

// Enum (wenn du Methoden brauchst oder numerische Werte)
enum Status {
    Loading = 'LOADING',
    Success = 'SUCCESS', 
    Error = 'ERROR'
}

// Vorteil Union: Einfacher, weniger Code
// Vorteil Enum: Namespace, erweiterbar
```

---

## Schritt 2: Validierungs-Funktionen erstellen

**Warum validieren?**
- User könnten falsche/beschädigte Dateien hochladen
- JSON.parse wirft nur bei Syntax-Fehlern, nicht bei falschen Daten
- TypeScript-Typen existieren nur zur Compile-Zeit, nicht zur Laufzeit!
- **Analogie:** Wie Sicherheitskontrolle am Flughafen - prüft, ob alles stimmt

Erstelle `src/utils/validation.ts`:

```typescript
// src/utils/validation.ts
import type { Building, Rectangle, Bounds } from '../types/building';

/**
 * Type Guard für Rectangle
 * Warum Type Guard?
 * - Zur Laufzeit prüfen, ob ein Objekt die richtige Form hat
 * - TypeScript versteht dann: "Ab hier ist es ein Rectangle"
 * - 'is' Keyword macht es zu einem Type Predicate
 */
function isRectangle(obj: unknown): obj is Rectangle {
    // unknown = TypeScript weiß nichts über dieses Objekt
    // Wir müssen alles manuell prüfen
    
    if (typeof obj !== 'object' || obj === null) {
        return false;
    }
    
    const rect = obj as Record<string, unknown>;
    // Record<string, unknown> = Objekt mit beliebigen Properties
    
    return (
        typeof rect.x === 'number' &&
        typeof rect.y === 'number' &&
        typeof rect.width === 'number' &&
        typeof rect.height === 'number' &&
        rect.rotation === 0  // Exakt 0, nichts anderes!
    );
}

/**
 * Type Guard für Bounds
 */
function isBounds(obj: unknown): obj is Bounds {
    if (typeof obj !== 'object' || obj === null) {
        return false;
    }
    
    const bounds = obj as Record<string, unknown>;
    
    return (
        typeof bounds.minX === 'number' &&
        typeof bounds.minY === 'number' &&
        typeof bounds.maxX === 'number' &&
        typeof bounds.maxY === 'number'
    );
}

/**
 * Hauptvalidierung für Building
 * Warum throws statt return boolean?
 * - Bessere Error-Messages für den User
 * - Sofortiger Abbruch bei erstem Fehler
 * - Stack-Trace für Debugging
 */
export function validateBuilding(data: unknown): asserts data is Building {
    // 'asserts' = TypeScript weiß: Nach dieser Funktion ist data ein Building
    
    if (typeof data !== 'object' || data === null) {
        throw new Error('Gebäude-Daten müssen ein Objekt sein');
    }
    
    const building = data as Record<string, unknown>;
    
    // Rectangles prüfen
    if (!Array.isArray(building.rectangles)) {
        throw new Error('rectangles muss ein Array sein');
    }
    
    if (building.rectangles.length === 0) {
        throw new Error('Gebäude muss mindestens 1 Rechteck haben');
    }
    
    building.rectangles.forEach((rect, index) => {
        if (!isRectangle(rect)) {
            throw new Error(`Rechteck ${index} ist ungültig`);
        }
    });
    
    // Floors prüfen
    if (typeof building.floors !== 'number') {
        throw new Error('floors muss eine Zahl sein');
    }
    
    if (building.floors < 1 || building.floors > 50) {
        throw new Error('floors muss zwischen 1 und 50 liegen');
    }
    
    // TypeId prüfen (string oder null erlaubt)
    if (building.typeId !== null && typeof building.typeId !== 'string') {
        throw new Error('typeId muss string oder null sein');
    }
    
    // Location prüfen (optional, aber wenn vorhanden, dann string)
    if (building.location !== undefined && typeof building.location !== 'string') {
        throw new Error('location muss string oder undefined sein');
    }
    
    // Bounds prüfen
    if (!isBounds(building.bounds)) {
        throw new Error('bounds ist ungültig');
    }
}

/**
 * Zusätzliche Plausibilitätsprüfungen
 * Warum separate Funktion?
 * - Trennung: Struktur-Validierung vs. Business-Logic
 * - Optional: Kann übersprungen werden, wenn Performance wichtig ist
 */
export function validateBuildingLogic(building: Building): void {
    // Prüfe, ob Bounds zu Rectangles passen
    const actualMinX = Math.min(...building.rectangles.map(r => r.x));
    const actualMaxX = Math.max(...building.rectangles.map(r => r.x + r.width));
    
    if (Math.abs(building.bounds.minX - actualMinX) > 0.01) {
        console.warn('Bounds minX stimmt nicht mit Rectangles überein');
    }
    
    // Weitere Checks...
    // (Diese sind optional - je nach Qualität der Quelldaten)
}
```

**TypeScript-Tipp 2: Type Guards vs Assertions**
```typescript
// Type Guard - prüft und gibt boolean zurück
function isString(value: unknown): value is string {
    return typeof value === 'string';
}

// Assertion - wirft Fehler oder nichts
function assertString(value: unknown): asserts value is string {
    if (typeof value !== 'string') {
        throw new Error('Not a string');
    }
}

// Verwendung
if (isString(data)) {
    // TypeScript weiß: data ist string
    console.log(data.toUpperCase());
}

assertString(data);
// TypeScript weiß ab hier: data ist string
console.log(data.toUpperCase());
```

---

## Schritt 3: File-Reader-Service erstellen

**Warum ein eigener Service?**
- Wiederverwendbar (später auch für Export, andere Dateien)
- Trennung von Verantwortlichkeiten (File I/O ≠ Validierung ≠ UI)
- Einfacher zu testen
- **Analogie:** Wie ein Postbote - nur für Dateien zuständig, kümmert sich nicht um Inhalt

Erstelle `src/services/fileService.ts`:

```typescript
// src/services/fileService.ts

/**
 * Liest eine Datei als Text
 * Warum Promise?
 * - FileReader ist asynchron (dauert Zeit)
 * - Mit async/await können wir sauber warten
 * - Fehlerbehandlung mit try/catch
 */
export function readFileAsText(file: File): Promise<string> {
    return new Promise((resolve, reject) => {
        // Promise = Container für einen zukünftigen Wert
        
        const reader = new FileReader();
        // FileReader = Browser-API zum Lesen von Dateien
        
        // Event-Handler für erfolgreiches Laden
        reader.onload = (event) => {
            // Event hat optional result - könnte null sein
            const text = event.target?.result;
            
            if (typeof text === 'string') {
                resolve(text);  // Erfolg! Gib Text zurück
            } else {
                reject(new Error('Datei konnte nicht als Text gelesen werden'));
            }
        };
        
        // Event-Handler für Fehler
        reader.onerror = () => {
            reject(new Error('Fehler beim Lesen der Datei'));
        };
        
        // Starte das Lesen
        reader.readAsText(file);
        // Warum readAsText und nicht readAsDataURL?
        // - JSON ist Text, keine Binärdaten
        // - readAsText ist effizienter für Textdateien
    });
}

/**
 * Parst JSON-String zu Objekt
 * Warum generischer Type?
 * - <T> = Platzhalter für jeden Typ
 * - Aufrufer bestimmt, was zurückkommt
 * - Trotzdem Type-Safe!
 */
export function parseJSON<T>(jsonString: string): T {
    try {
        const parsed = JSON.parse(jsonString);
        return parsed as T;
        // 'as T' = Wir versprechen, dass es Type T ist
        // Vorsicht: Laufzeit-Prüfung noch nötig (siehe Validierung)!
    } catch (error) {
        // JSON.parse wirft bei Syntax-Fehlern
        if (error instanceof SyntaxError) {
            throw new Error(`Ungültiges JSON-Format: ${error.message}`);
        }
        throw error;
    }
}

/**
 * Kombinierte Funktion: Datei → Text → JSON → Typ T
 * Warum kombiniert?
 * - Häufiger Use-Case
 * - Ein Funktionsaufruf statt drei
 * - Aber: Nutzt die einzelnen Funktionen (wiederverwendbar!)
 */
export async function readJSONFile<T>(file: File): Promise<T> {
    // async = Diese Funktion gibt ein Promise zurück
    // await = Warte auf das Promise
    
    const text = await readFileAsText(file);
    const data = parseJSON<T>(text);
    return data;
}
```

**TypeScript-Tipp 3: Generics**
```typescript
// Ohne Generic - unflexibel
function getFirstItem(arr: string[]): string {
    return arr[0];
}

// Mit Generic - funktioniert für alle Typen!
function getFirstItem<T>(arr: T[]): T {
    return arr[0];
}

const firstNumber = getFirstItem([1, 2, 3]);     // T = number
const firstName = getFirstItem(['a', 'b', 'c']); // T = string

// TypeScript leitet T automatisch ab!
```

---

## Schritt 4: Building-Loader erstellen

**Warum ein separater Loader?**
- Kombiniert File-Reading, Parsing und Validierung
- Zentrale Stelle für Gebäude-spezifische Logik
- Einfach zu mocken für Tests
- **Analogie:** Wie ein Qualitätsprüfer, der die Lieferung komplett durchgeht

Erstelle `src/services/buildingLoader.ts`:

```typescript
// src/services/buildingLoader.ts
import type { Building } from '../types/building';
import { validateBuilding, validateBuildingLogic } from '../utils/validation';
import { readJSONFile } from './fileService';

/**
 * Lädt und validiert eine Gebäude-Datei
 * Warum async?
 * - File-Reading ist asynchron
 * - await macht den Code lesbarer als .then()
 */
export async function loadBuilding(file: File): Promise<Building> {
    // 1. Dateiname/Typ prüfen (optional, aber guter UX)
    if (!file.name.endsWith('.json')) {
        throw new Error('Nur JSON-Dateien sind erlaubt');
    }
    
    // 2. Dateigröße prüfen (verhindert Speicher-Probleme)
    const maxSize = 10 * 1024 * 1024; // 10 MB
    if (file.size > maxSize) {
        throw new Error('Datei ist zu groß (max. 10 MB)');
    }
    
    // 3. Datei lesen und parsen
    const data = await readJSONFile<unknown>(file);
    // unknown = Wir wissen noch nicht, was drin ist
    
    // 4. Strukturvalidierung
    validateBuilding(data);
    // Nach dieser Zeile weiß TypeScript: data ist Building!
    
    // 5. Logik-Validierung (optional)
    validateBuildingLogic(data);
    
    // 6. Erfolg! Gib validiertes Building zurück
    console.log('Gebäude erfolgreich geladen:', {
        rectangles: data.rectangles.length,
        floors: data.floors,
        typeId: data.typeId,
        location: data.location
    });
    
    return data;
}

/**
 * Lädt Gebäude mit detailliertem Fehler-Handling
 * Warum Result-Pattern?
 * - Unterscheidet Erfolg/Fehler klar
 * - Aufrufer muss Fehler behandeln (TypeScript erzwingt es)
 * - Keine verschluckten Exceptions
 */
export type LoadResult = 
    | { success: true; building: Building }
    | { success: false; error: string };
    // Das ist eine Discriminated Union!

export async function loadBuildingSafe(file: File): Promise<LoadResult> {
    try {
        const building = await loadBuilding(file);
        return { success: true, building };
    } catch (error) {
        // Fehler in benutzerfreundliche Nachricht umwandeln
        let errorMessage = 'Unbekannter Fehler beim Laden';
        
        if (error instanceof Error) {
            errorMessage = error.message;
        }
        
        return { success: false, error: errorMessage };
    }
}
```

**TypeScript-Tipp 4: Discriminated Unions**
```typescript
// Klassisches Problem: Was kommt zurück?
function loadData(): { data?: User, error?: string } {
    // Problem: Beide können gleichzeitig undefined sein!
}

// Lösung: Discriminated Union
type Result = 
    | { status: 'success'; data: User }
    | { status: 'error'; error: string };

function loadData(): Result { /* ... */ }

// Verwendung - TypeScript erzwingt Fehlerbehandlung!
const result = loadData();
if (result.status === 'success') {
    // TypeScript weiß: result.data existiert
    console.log(result.data.name);
} else {
    // TypeScript weiß: result.error existiert
    console.error(result.error);
}
```

---

## Schritt 5: UI-Komponente erstellen

**Warum HTML + TypeScript trennen?**
- Klare Verantwortlichkeiten (Darstellung vs. Logik)
- Einfacher zu stylen
- TypeScript hat volle Kontrolle über das DOM
- **Analogie:** Wie Theaterbühne (HTML) und Regie (TypeScript)

Erstelle `src/components/buildingUploader.ts`:

```typescript
// src/components/buildingUploader.ts
import type { Building } from '../types/building';
import { loadBuildingSafe } from '../services/buildingLoader';

/**
 * Callback-Type für erfolgreiches Laden
 * Warum Type Alias für Funktionen?
 * - Wiederverwendbar
 * - Selbstdokumentierend
 * - Vereinfacht komplexe Signaturen
 */
export type OnBuildingLoadedCallback = (building: Building) => void;

/**
 * Erstellt einen File-Upload-Button
 * Warum Funktion statt Klasse?
 * - Einfacher für kleine Komponenten
 * - Weniger Boilerplate
 * - Funktional, kein State nötig
 */
export function createBuildingUploader(
    onBuildingLoaded: OnBuildingLoadedCallback
): HTMLElement {
    // Container für gesamte Komponente
    const container = document.createElement('div');
    container.className = 'building-uploader';
    
    // File Input (versteckt)
    const fileInput = document.createElement('input');
    fileInput.type = 'file';
    fileInput.accept = '.json';  // Nur JSON-Dateien anzeigen
    fileInput.style.display = 'none';  // Unsichtbar machen
    // Warum versteckt? Wir stylen den Button, nicht das Input!
    
    // Sichtbarer Button
    const uploadButton = document.createElement('button');
    uploadButton.textContent = 'Gebäude laden';
    uploadButton.className = 'btn btn-primary';
    
    // Button öffnet File-Dialog
    uploadButton.addEventListener('click', () => {
        fileInput.click();
        // Warum click() auf Input?
        // - Triggert nativen Datei-Browser
        // - Funktioniert überall (Desktop, Mobile)
    });
    
    // Status-Anzeige
    const statusDiv = document.createElement('div');
    statusDiv.className = 'upload-status';
    
    // Event: Datei wurde ausgewählt
    fileInput.addEventListener('change', async (event) => {
        // event.target ist das Input-Element
        const input = event.target as HTMLInputElement;
        const file = input.files?.[0];
        // Optional Chaining: files könnte null sein
        // [0] = erste Datei (bei multiple=false immer nur eine)
        
        if (!file) {
            return;  // Kein File = nichts zu tun
        }
        
        // UI-Feedback: Laden gestartet
        statusDiv.textContent = 'Lade Gebäude...';
        statusDiv.className = 'upload-status loading';
        uploadButton.disabled = true;
        
        // Datei laden
        const result = await loadBuildingSafe(file);
        
        if (result.success) {
            // Erfolg!
            statusDiv.textContent = `✓ Gebäude geladen (${result.building.floors} Stockwerke)`;
            statusDiv.className = 'upload-status success';
            
            // Callback aufrufen
            onBuildingLoaded(result.building);
            
            // Auto-Ausblenden nach 3 Sekunden
            setTimeout(() => {
                statusDiv.textContent = '';
            }, 3000);
        } else {
            // Fehler!
            statusDiv.textContent = `✗ Fehler: ${result.error}`;
            statusDiv.className = 'upload-status error';
        }
        
        // Button wieder aktivieren
        uploadButton.disabled = false;
        
        // Input zurücksetzen (ermöglicht erneutes Laden derselben Datei)
        input.value = '';
    });
    
    // Zusammenbauen
    container.appendChild(fileInput);
    container.appendChild(uploadButton);
    container.appendChild(statusDiv);
    
    return container;
}
```

**TypeScript-Tipp 5: DOM-Typen**
```typescript
// TypeScript kennt alle DOM-Typen!
const button = document.createElement('button');  // HTMLButtonElement
const input = document.createElement('input');    // HTMLInputElement
const div = document.createElement('div');        // HTMLDivElement

// Type Assertion bei querySelector nötig
const myButton = document.querySelector('#myBtn') as HTMLButtonElement;
// Warum? querySelector gibt Element | null zurück
// Wir wissen mehr als TypeScript -> as

// Besser: Type Guard
const myButton = document.querySelector('#myBtn');
if (myButton instanceof HTMLButtonElement) {
    myButton.disabled = true;  // TypeScript weiß: es ist ein Button
}
```

---

## Schritt 6: Alles zusammenführen

**Warum main.ts als Einstiegspunkt?**
- Zentrale Orchestrierung
- Initialisiert die App
- Verbindet alle Module
- **Analogie:** Wie der Dirigent eines Orchesters

Aktualisiere `src/main.ts`:

```typescript
// src/main.ts
import type { Building } from './types/building';
import { createBuildingUploader } from './components/buildingUploader';
import './style.css';  // CSS importieren (Vite kümmert sich darum)

/**
 * Aktueller Zustand der App
 * Warum globale Variable?
 * - Einfachste State-Verwaltung für kleine Apps
 * - Später: Ersetzen durch Store (Redux, Zustand, etc.)
 */
let currentBuilding: Building | null = null;

/**
 * Wird aufgerufen, wenn Gebäude geladen wurde
 */
function handleBuildingLoaded(building: Building): void {
    console.log('Gebäude empfangen:', building);
    
    // State aktualisieren
    currentBuilding = building;
    
    // UI aktualisieren
    displayBuildingInfo(building);
}

/**
 * Zeigt Gebäude-Informationen an
 */
function displayBuildingInfo(building: Building): void {
    const infoDiv = document.getElementById('building-info');
    if (!infoDiv) return;
    
    infoDiv.innerHTML = `
        <h2>Geladenes Gebäude</h2>
        <ul>
            <li>Rechtecke: ${building.rectangles.length}</li>
            <li>Stockwerke: ${building.floors}</li>
            <li>Typ: ${building.typeId ?? 'Kein Typ'}</li>
            <li>Ort: ${building.location ?? 'Nicht angegeben'}</li>
        </ul>
    `;
    // ?? = Nullish Coalescing - Ersatzwert wenn null/undefined
}

/**
 * App initialisieren
 */
function initApp(): void {
    const app = document.getElementById('app');
    if (!app) {
        console.error('App-Container nicht gefunden!');
        return;
    }
    
    // Titel
    const title = document.createElement('h1');
    title.textContent = 'Raum Generator';
    app.appendChild(title);
    
    // Uploader
    const uploader = createBuildingUploader(handleBuildingLoaded);
    app.appendChild(uploader);
    
    // Info-Bereich
    const infoDiv = document.createElement('div');
    infoDiv.id = 'building-info';
    app.appendChild(infoDiv);
}

// App starten, wenn DOM bereit ist
initApp();
```

**TypeScript-Tipp 6: Nullish Coalescing vs OR**
```typescript
const value1 = null;
const value2 = '';
const value3 = 0;

// || (OR) - falsy values
console.log(value1 || 'default');  // 'default'
console.log(value2 || 'default');  // 'default' ('' ist falsy!)
console.log(value3 || 'default');  // 'default' (0 ist falsy!)

// ?? (Nullish Coalescing) - nur null/undefined
console.log(value1 ?? 'default');  // 'default'
console.log(value2 ?? 'default');  // '' (string ist nicht null!)
console.log(value3 ?? 'default');  // 0 (number ist nicht null!)

// Faustregel: ?? ist meist besser, da präziser
```

---

## Schritt 7: CSS hinzufügen

**Warum CSS in TypeScript importieren?**
- Vite bündelt CSS automatisch
- Komponenten bleiben modular
- Hot-Reload funktioniert auch für CSS
- **Analogie:** Wie Möbel und Deko für dein Haus

Erstelle `src/style.css`:

```css
/* src/style.css */

* {
    box-sizing: border-box;
    margin: 0;
    padding: 0;
}

body {
    font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
    padding: 2rem;
    background: #f5f5f5;
}

#app {
    max-width: 1200px;
    margin: 0 auto;
    background: white;
    padding: 2rem;
    border-radius: 8px;
    box-shadow: 0 2px 8px rgba(0,0,0,0.1);
}

h1 {
    margin-bottom: 2rem;
    color: #333;
}

.building-uploader {
    margin-bottom: 2rem;
}

.btn {
    padding: 0.75rem 1.5rem;
    font-size: 1rem;
    border: none;
    border-radius: 4px;
    cursor: pointer;
    transition: background 0.2s;
}

.btn-primary {
    background: #007bff;
    color: white;
}

.btn-primary:hover:not(:disabled) {
    background: #0056b3;
}

.btn:disabled {
    opacity: 0.6;
    cursor: not-allowed;
}

.upload-status {
    margin-top: 1rem;
    padding: 0.5rem;
    border-radius: 4px;
    font-size: 0.9rem;
}

.upload-status.loading {
    background: #fff3cd;
    color: #856404;
}

.upload-status.success {
    background: #d4edda;
    color: #155724;
}

.upload-status.error {
    background: #f8d7da;
    color: #721c24;
}

#building-info {
    margin-top: 2rem;
}

#building-info ul {
    list-style: none;
    padding-left: 0;
}

#building-info li {
    padding: 0.5rem 0;
    border-bottom: 1px solid #eee;
}

#building-info li:last-child {
    border-bottom: none;
}
```

---

## Schritt 8: Testen!

**Erstelle eine Test-Datei:** `test-building.json`

```json
{
    "rectangles": [
        {
            "x": 0,
            "y": 0,
            "width": 100,
            "height": 80,
            "rotation": 0
        },
        {
            "x": 50,
            "y": 40,
            "width": 60,
            "height": 90,
            "rotation": 0
        }
    ],
    "floors": 3,
    "typeId": "residential",
    "location": "Wohnhaus",
    "bounds": {
        "minX": 0,
        "minY": 0,
        "maxX": 110,
        "maxY": 130
    }
}
```

**Starte den Server:**
```bash
npm run dev
```

**Teste verschiedene Szenarien:**
1. ✅ Valide JSON-Datei hochladen
2. ❌ Nicht-JSON-Datei hochladen (.txt)
3. ❌ JSON mit fehlendem Feld hochladen
4. ❌ JSON mit falschem Datentyp hochladen

---

## Bonus: Vite-Tipps für TypeScript

### 1. Import-Aliase konfigurieren

**Problem:** Lange relative Imports
```typescript
import { Building } from '../../../types/building';
```

**Lösung:** Aliase in `tsconfig.json`
```json
{
  "compilerOptions": {
    "baseUrl": ".",
    "paths": {
      "@/*": ["src/*"],
      "@types/*": ["src/types/*"],
      "@utils/*": ["src/utils/*"]
    }
  }
}
```

Dann in `vite.config.ts`:
```typescript
import { defineConfig } from 'vite';
import path from 'path';

export default defineConfig({
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
      '@types': path.resolve(__dirname, './src/types'),
      '@utils': path.resolve(__dirname, './src/utils')
    }
  }
});
```

Jetzt:
```typescript
import { Building } from '@types/building';
import { validateBuilding } from '@utils/validation';
```

### 2. Environment Variables

**Warum?**
- API-Keys nicht im Code
- Unterschiedliche Configs für Dev/Prod

Erstelle `.env`:
```
VITE_API_URL=http://localhost:3000
VITE_MAX_FILE_SIZE=10485760
```

Verwendung:
```typescript
const apiUrl = import.meta.env.VITE_API_URL;
const maxSize = Number(import.meta.env.VITE_MAX_FILE_SIZE);
```

**Wichtig:** Nur `VITE_` Prefix ist im Client sichtbar!

### 3. TypeScript-Strict-Mode richtig nutzen

**Was macht `"strict": true`?**
Aktiviert alle diese Flags:
- `strictNullChecks`: null/undefined müssen explizit behandelt werden
- `noImplicitAny`: Jede Variable braucht einen Typ
- `strictFunctionTypes`: Funktionsparameter streng geprüft
- Und mehr...

**Tipp:** Beginne mit `strict: true`, nicht nachträglich aktivieren!

### 4. Auto-Import konfigurieren

In VSCode: `.vscode/settings.json`
```json
{
  "typescript.suggest.autoImports": true,
  "typescript.updateImportsOnFileMove.enabled": "always",
  "editor.codeActionsOnSave": {
    "source.organizeImports": true
  }
}
```

**Bonus:** Unused Imports werden automatisch entfernt!

---

## Zusammenfassung

Du hast jetzt:
- ✅ TypeScript-Typen für Building-Daten
- ✅ Validierung mit Type Guards
- ✅ File-Reading-Service
- ✅ Building-Loader mit Fehlerbehandlung
- ✅ UI-Komponente mit Event-Handling
- ✅ Vollständige Integration

**Das Wichtigste:**
- **Types first:** Immer erst Typen definieren
- **Validation:** Laufzeit-Prüfung ist Pflicht (TypeScript hilft nur bei Compile-Time)
- **Error Handling:** try/catch oder Result-Pattern
- **Separation of Concerns:** Jede Datei hat eine klare Aufgabe
- **Async/Await:** Besser lesbar als Promises mit .then()

**Nächste Schritte:**
- Canvas für Visualisierung hinzufügen
- State Management (z.B. Zustand)
- Testing mit Vitest
- Weitere Features aus der Spec implementieren
