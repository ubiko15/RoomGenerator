# Gebäude Laden — Mit React

---

## Wo ändert sich was?

Deine Vermutung war fast richtig. Es ändert sich aber nicht erst bei den
Components — schon bei der **Projektinitialisierung** wird manches anders,
weil React ein eigenes Vite-Template hat. Danach bleiben Schritt 1 und 2
(Typen und Validierung) komplett gleich. Ab Schritt 3 wird es React-spezifisch.

```
Schritt 1 — Typen definieren          → GLEICH
Schritt 2 — Validierung               → GLEICH
Schritt 3 — fileService.ts            → GLEICH (keine UI-Logik)
Schritt 4 — buildingLoader.ts         → GLEICH (keine UI-Logik)
Schritt 5 — UI-Komponente             → KOMPLETT ANDERS (React)
Schritt 6 — main.ts / Zusammenführen  → KOMPLETT ANDERS (React)
Schritt 7 — CSS                       → LEICHT ANDERS (Import-Weg)
Schritt 8 — Testen                    → GLEICH
```

---

## Was ist React überhaupt?

Bevor wir anfangen, erkläre ich React grundsätzlich.

### Das Problem ohne React

Mit dem alten Ansatz (Schritt 5 aus der vorherigen Anleitung) hast du das
DOM manuell gebaut:

```typescript
// Vorher: Alles manuell
const button = document.createElement('button');
button.textContent = 'Klick mich';
button.addEventListener('click', () => { ... });
container.appendChild(button);
```

Das wird bei einer großen App sofort unübersichtlich. Stell dir vor, du
änderst einen Wert — jetzt musst du selbst herausfinden, welche
DOM-Elemente sich ändern müssen, und sie manuell aktualisieren.

### Was React macht

React kehrt das Konzept um: **Du beschreibst, wie die UI aussehen SOLL.
React kümmert sich, wie sie dort hin KOMMT.**

```typescript
// Mit React: Du beschreibst das Ergebnis
function MeinButton() {
    return <button>Klick mich</button>;
}
// React erstellt das DOM-Element — du musst nicht createElement aufrufen
```

### Das Schlüsselkonzept: State

```typescript
// State = Zustand = Daten, die sich ändern können
// Wenn sich der State ändert → React aktualisiert die UI automatisch

function Zaehler() {
    const [count, setCount] = useState(0);
    //     ^^^^^  ^^^^^^^^
    //     Wert   Funktion zum Ändern

    return (
        <div>
            <p>Anzahl: {count}</p>
            <button onClick={() => setCount(count + 1)}>
                +1
            </button>
        </div>
    );
}

// Was passiert bei Klick:
// 1. setCount(1) wird aufgerufen
// 2. React merkt: State hat sich geändert!
// 3. React ruft Zaehler() ERNEUT auf
// 4. Diesmal gibt count = 1 zurück
// 5. React aktualisiert nur die geänderten Teile im DOM
```

### Was ist JSX?

JSX = **JavaScript XML** — HTML-ähnliche Syntax direkt im TypeScript-Code.

```typescript
// Das:
const element = <div className="box">Hallo</div>;

// Wird vom Compiler zu:
const element = React.createElement("div", { className: "box" }, "Hallo");

// Du schreibst ersteres — der Compiler macht das zweite automatisch
```

Wichtige Unterschiede zu HTML:
```typescript
// class → className (class ist ein reserviertes Wort in JS)
<div className="box">

// for → htmlFor
<label htmlFor="email">

// Selbstschließende Tags Pflicht:
<input />       // ✅ Mit />
<br />          // ✅ Mit />

// JavaScript in {} einbinden:
<p>Ergebnis: {1 + 2}</p>           // → "Ergebnis: 3"
<p>Name: {user.name}</p>           // → "Name: Max"
<p>{isActive ? "Ja" : "Nein"}</p>  // → "Ja" oder "Nein"
```

---

## Projektinitialisierung (ändert sich!)

Statt `npm init -y` + manuell TypeScript und Vite installieren, gibt es ein
fertiges Template:

```bash
# Erstelle Projekt mit React + TypeScript Template
npm create vite@latest raum-generator -- --template react-ts

cd raum-generator
npm install
```

### Was macht das?

`npm create vite@latest` ist ein **Projekt-Starter**. Das `-- --template react-ts`
sagt ihm: "Verwende das React + TypeScript Template."

Das Template erstellt direkt:
```
raum-generator/
├── public/
├── src/
│   ├── App.tsx          ← Hauptkomponente (NEU!)
│   ├── App.css          ← CSS für App
│   ├── main.tsx         ← Einstiegspunkt (war main.ts)
│   └── index.css        ← Globales CSS
├── index.html
├── package.json         ← React ist schon drin!
├── tsconfig.json        ← Schon konfiguriert
└── vite.config.ts       ← Schon konfiguriert
```

### Was ist `.tsx`?

```
.ts  = TypeScript
.tsx = TypeScript + JSX (HTML-ähnliche Syntax)

Wenn eine Datei JSX (<div>, <button>, etc.) enthält → .tsx
Wenn nicht → .ts
```

### Was ist in package.json?

React wird automatisch installiert:
```json
{
  "dependencies": {
    "react": "^19.0.0",
    "react-dom": "^19.0.0"
  },
  "devDependencies": {
    "@types/react": "^19.0.0",
    "@types/react-dom": "^19.0.0",
    "@vitejs/plugin-react": "^4.0.0",
    "typescript": "^5.0.0",
    "vite": "^6.0.0"
  }
}
```

- `react` = Die Kernbibliothek
- `react-dom` = Kümmert sich um das DOM (Browser-spezifisch)
- `@types/react` = TypeScript-Typen für React
- `@vitejs/plugin-react` = Damit Vite JSX verstehen kann

### tsconfig.json

Das Template gibt dir eine fertige Konfiguration. Du musst nur noch
`src/` und `public/` Ordner für deine eigenen Dateien nutzen. Lies
vorhandene Einstellungen durch — sie sind schon für React+Vite optimiert.

---

## Schritt 1 — Typen (GLEICH)

Erstelle `src/types/building.ts` genau wie vorher. Keine Änderung nötig.

---

## Schritt 2 — Validierung (GLEICH)

Erstelle `src/utils/validation.ts` genau wie vorher. Keine Änderung nötig.

---

## Schritt 3 — fileService (GLEICH)

Erstelle `src/services/fileService.ts` genau wie vorher. Keine Änderung nötig.
Kein React-Code hier — das ist reine Logik.

---

## Schritt 4 — buildingLoader (GLEICH)

Erstelle `src/services/buildingLoader.ts` genau wie vorher. Keine Änderung
nötig. Auch hier: reine Logik, kein React.

---

## Schritt 5 — UI-Komponente (KOMPLETT ANDERS!)

Hier kommt React. Statt manuelles DOM-Manipulation schreiben wir eine
React-**Komponente**.

### Was ist eine Komponente?

Eine Komponente ist eine **Funktion, die JSX zurückgibt**. Das ist alles.

```typescript
// Eine Komponente = Eine Funktion
function MeinKnopf() {
    return <button>Hallo</button>;
}

// Sie wird so verwendet:
// <MeinKnopf />
// React ruft die Funktion auf und setzt das Ergebnis ein
```

### Wichtige Regeln:
```typescript
// 1. Name muss mit Großbuchstabe anfangen!
function meinKnopf() { ... }  // ❌ React denkt: HTML-Element
function MeinKnopf() { ... }  // ✅ React weiß: Komponente

// 2. Gibt immer ein einzelnes Element zurück
function Falsch() {
    return (
        // ❌ Zwei Elemente ohne Wrapper
        <>
            <h1>Titel</h1>
            <p>Text</p>
        </>  // Ohne <> wäre das ein Fehler
    );
}

function Richtig() {
    return (
        <div>              // ✅ Ein Wrapper-Element
            <h1>Titel</h1>
            <p>Text</p>
        </div>
    );
}

// 3. Oder: React Fragment (unsichtbarer Wrapper)
function AuchRichtig() {
    return (
        <>                 // ✅ Fragment — kein DOM-Element
            <h1>Titel</h1>
            <p>Text</p>
        </>
    );
}
```

### Erstelle `src/components/BuildingUploader.tsx`:

```typescript
// src/components/BuildingUploader.tsx
import { useState } from 'react';
import type { Building } from '../types/building';
import { loadBuildingSafe } from '../services/buildingLoader';

// Props = Eigenschaften, die von außen übergeben werden
// Wie Funktionsparameter, aber für Komponenten
interface BuildingUploaderProps {
    onBuildingLoaded: (building: Building) => void;
    // Diese Funktion wird aufgerufen, wenn ein Gebäude geladen ist
}

// Die Komponente
export default function BuildingUploader({ onBuildingLoaded }: BuildingUploaderProps) {
    // useState — React lernt: Diese Werte können sich ändern
    // Wenn sie sich ändern → Komponente wird neu gezeichnet
    const [status, setStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle');
    const [errorMessage, setErrorMessage] = useState<string>('');
    const [loadedBuilding, setLoadedBuilding] = useState<Building | null>(null);

    // Diese Funktion wird aufgerufen, wenn eine Datei gewählt wird
    const handleFileChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];
        // files ist eine FileList — [0] ist die erste Datei
        // ?. weil files null sein könnte

        if (!file) return;  // Keine Datei gewählt

        setStatus('loading');  // UI zeigt: "Lädt..."

        const result = await loadBuildingSafe(file);

        if (result.success) {
            setStatus('success');
            setLoadedBuilding(result.building);
            onBuildingLoaded(result.building);  // Eltern-Komponente benachrichtigen
        } else {
            setStatus('error');
            setErrorMessage(result.error);
        }
    };

    // Was die Komponente AUSSIEHT wie:
    return (
        <div className="building-uploader">
            <label className="upload-label">
                {/* Verstecktes Input — wird durch Label aktiviert */}
                <input
                    type="file"
                    accept=".json"
                    onChange={handleFileChange}
                    disabled={status === 'loading'}
                    className="file-input"
                />
                {/* Sichtbarer Button — Klick auf Label aktiviert das Input oben */}
                <span className="upload-button">
                    {status === 'loading' ? 'Lädt...' : 'Gebäude laden'}
                </span>
            </label>

            {/* Bedingte Darstellung — nur anzeigen, wenn nötig */}
            {status === 'success' && loadedBuilding && (
                <div className="status success">
                    ✓ Gebäude geladen ({loadedBuilding.floors} Stockwerke)
                </div>
            )}

            {status === 'error' && (
                <div className="status error">
                    ✗ Fehler: {errorMessage}
                </div>
            )}
        </div>
    );
}
```

### Was passiert hier genau?

```
1. Benutzer klickt "Gebäude laden"
2. Label aktiviert das versteckte file-Input
3. Browser öffnet Datei-Dialog
4. Benutzer wählt .json-Datei
5. onChange feuert → handleFileChange läuft
6. setStatus('loading') → React zeichnet neu → "Lädt..." sichtbar
7. loadBuildingSafe läuft (async)
8. Ergebnis kommt zurück
9. setStatus('success') → React zeichnet neu → Erfolgsnachricht sichtbar
```

### Wichtige React-Konzepte hier:

**useState:**
```typescript
const [wert, setWert] = useState(anfangswert);
// wert     = aktueller Wert
// setWert  = Funktion zum Ändern
// React merkt: "setWert wurde aufgerufen" → Komponente neu zeichnen
```

**Bedingte Darstellung:**
```typescript
// Nur anzeigen wenn true:
{isSichtbar && <div>Ich bin sichtbar!</div>}

// Entweder-oder:
{isError ? <div>Fehler!</div> : <div>OK!</div>}

// Nichts anzeigen wenn false:
{status === 'error' && <ErrorBox />}
// Wenn status !== 'error' → nichts wird gerendert
```

**Props:**
```typescript
// Props = "Eigenschaften von außen"
// Wie Argumente einer Funktion

// Definition:
interface Props {
    name: string;
    alter: number;
}

// Verwendung in der Komponente:
function Begruessung({ name, alter }: Props) {
    return <p>Hallo {name}, du bist {alter} Jahre alt!</p>;
}

// Aufruf:
// <Begruessung name="Max" alter={25} />
// name="Max"  → string direkt
// alter={25}  → {} für JavaScript-Ausdruck
```

---

## Schritt 6 — Zusammenführen (KOMPLETT ANDERS!)

### Wie funktioniert React-App-Struktur?

```
index.html          → Nur ein <div id="root"> — React übernimmt danach
main.tsx            → Startet React, hängt App an #root
App.tsx             → Hauptkomponente — orchestriert alles
BuildingUploader    → Eine von vielen Komponenten
```

### Erstelle/Ändere `src/App.tsx`:

```typescript
// src/App.tsx
import { useState } from 'react';
import type { Building } from './types/building';
import BuildingUploader from './components/BuildingUploader';
import './App.css';

export default function App() {
    // Das aktuelle Gebäude — shared state für die ganze App
    const [currentBuilding, setCurrentBuilding] = useState<Building | null>(null);

    // Wird von BuildingUploader aufgerufen
    const handleBuildingLoaded = (building: Building) => {
        setCurrentBuilding(building);
    };

    return (
        <div className="app">
            <h1>Raum Generator</h1>

            {/* Uploader — gibt Callback weiter */}
            <BuildingUploader onBuildingLoaded={handleBuildingLoaded} />

            {/* Gebäude-Info — nur wenn ein Gebäude geladen ist */}
            {currentBuilding && (
                <BuildingInfo building={currentBuilding} />
            )}
        </div>
    );
}

// Kleine Komponente direkt in dieser Datei — das ist erlaubt!
function BuildingInfo({ building }: { building: Building }) {
    return (
        <div className="building-info">
            <h2>Geladenes Gebäude</h2>
            <ul>
                <li>Rechtecke: {building.rectangles.length}</li>
                <li>Stockwerke: {building.floors}</li>
                <li>Typ: {building.typeId ?? 'Kein Typ'}</li>
                <li>Ort: {building.location ?? 'Nicht angegeben'}</li>
            </ul>
        </div>
    );
}
```

### Was ist das mit den Callbacks?

```
App                          ← State: currentBuilding
 └── BuildingUploader        ← Bekommt: onBuildingLoaded (Callback)
      └── Datei wird geladen
           └── onBuildingLoaded(building) wird aufgerufen
                └── In App: setCurrentBuilding(building)
                     └── App wird neu gezeichnet
                          └── BuildingInfo wird angezeigt
```

**Warum so kompliziert?**
- State gehört immer einer Komponente
- Kinder können keinen State von Eltern direkt ändern
- Sie bekommen eine **Callback-Funktion** (Props), die sie aufrufen können
- Das heißt: **Daten fließen nach unten, Events nach oben**

```typescript
// Daten nach UNTEN (Props):
// <BuildingInfo building={currentBuilding} />
//                        ^^^^^^^^^^^^^^^^^ Daten nach unten

// Events nach OBEN (Callbacks):
// <BuildingUploader onBuildingLoaded={handleBuildingLoaded} />
//                                    ^^^^^^^^^^^^^^^^^^^^^^ Callback nach oben
```

### `main.tsx` — Vom Template, kaum Änderung nötig

Das Template gibt dir schon eine fertige `main.tsx`. Sie sieht so aus:

```typescript
// src/main.tsx — vom Template
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App.tsx';
import './index.css';

createRoot(document.getElementById('root')!).render(
    <StrictMode>
        <App />
    </StrictMode>
);
```

Was passiert hier:
```
1. getElementById('root') → Findet <div id="root"> in index.html
2. createRoot(...)        → React übernimmt dieses Element
3. .render(<App />)       → Zeichnet die App-Komponente
4. StrictMode             → Entwicklungs-Modus: zeigt mehr Warnungen
```

### `index.html` — Kaum Änderung

```html
<!DOCTYPE html>
<html lang="de">
<head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>Raum Generator</title>
</head>
<body>
    <div id="root"></div>
    <!-- React übernimmt ab hier alles -->
    <script type="module" src="/src/main.tsx"></script>
</body>
</html>
```

---

## Schritt 7 — CSS (LEICHT ANDERS)

Der Unterschied ist nur, **wo** du CSS importierst und wie du es organisierst.

### Zwei Möglichkeiten:

**Option A: Globales CSS (einfacher)**
```typescript
// src/App.tsx
import './App.css';  // Gilt für die gesamte App
```

**Option B: Komponentenspezifisches CSS (besser für große Apps)**
```
src/
├── components/
│   ├── BuildingUploader.tsx
│   └── BuildingUploader.css    ← CSS nur für diese Komponente
├── App.tsx
└── App.css                     ← Globales CSS
```

```typescript
// BuildingUploader.tsx
import './BuildingUploader.css';  // Nur für diese Komponente
```

Für jetzt: **Option A** reicht. Bei einer großen App wechsle zu Option B.

### `src/App.css`:

```css
/* src/App.css */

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

.app {
    max-width: 800px;
    margin: 0 auto;
    background: white;
    padding: 2rem;
    border-radius: 8px;
    box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

h1 {
    margin-bottom: 2rem;
    color: #333;
}

/* Upload */
.building-uploader {
    margin-bottom: 2rem;
}

.file-input {
    display: none;  /* Versteckt */
}

.upload-label {
    cursor: pointer;
}

.upload-button {
    display: inline-block;
    padding: 0.75rem 1.5rem;
    background: #007bff;
    color: white;
    border-radius: 4px;
    font-size: 1rem;
    transition: background 0.2s;
}

.upload-label:hover .upload-button {
    background: #0056b3;
}

/* Status */
.status {
    margin-top: 1rem;
    padding: 0.5rem 0.75rem;
    border-radius: 4px;
    font-size: 0.9rem;
}

.status.success {
    background: #d4edda;
    color: #155724;
}

.status.error {
    background: #f8d7da;
    color: #721c24;
}

/* Gebäude-Info */
.building-info {
    margin-top: 2rem;
}

.building-info h2 {
    margin-bottom: 1rem;
    color: #333;
}

.building-info ul {
    list-style: none;
}

.building-info li {
    padding: 0.5rem 0;
    border-bottom: 1px solid #eee;
}

.building-info li:last-child {
    border-bottom: none;
}
```

---

## Schritt 8 — Testen (GLEICH)

Server starten:
```bash
npm run dev
```

Teste mit der gleichen `test-building.json` wie vorher:

```json
{
    "rectangles": [
        { "x": 0, "y": 0, "width": 100, "height": 80, "rotation": 0 },
        { "x": 50, "y": 40, "width": 60, "height": 90, "rotation": 0 }
    ],
    "floors": 3,
    "typeId": "residential",
    "location": "Wohnhaus",
    "bounds": { "minX": 0, "minY": 0, "maxX": 110, "maxY": 130 }
}
```

---

## React Konzepte — Zusammenfassung

```
Konzept              Was es ist                          Wann
─────────────────────────────────────────────────────────────────
Komponente           Funktion die JSX zurückgibt        Immer
JSX                  HTML-ähnliche Syntax in .tsx       Bei UI
Props                Eigenschaften von außen            Kommunikation
useState             Änderbare Daten                    Bei dynamischer UI
Callback             Funktion als Prop übergeben       Events nach oben
Bedingte Darstellung {condition && <Element />}        Nur-wenn-nötig
Re-Render            Neuzeichnen bei State-Änderung    Automatisch
```

### Daten-Fluss Merksatz:
```
Daten:  Eltern → Kinder  (durch Props)
Events: Kinder → Eltern  (durch Callbacks)
```

### Häufige Fehler bei React:
```typescript
// ❌ Komponente mit Kleinbuchstabe
function meinKnopf() { return <button />; }

// ❌ Zwei Elemente ohne Wrapper
// return <h1>Titel</h1><p>Text</p>;

// ❌ class statt className
// <div class="box">  ← HTML-Syntax, nicht React!

// ❌ State direkt ändern
// currentBuilding = newBuilding;  // React merkt das nicht!
// setCurrentBuilding(newBuilding);  // ✅ So!

// ❌ Vergessen, dass useState-Setter async ist
// setStatus('loading');
// console.log(status);  // Noch 'idle'! Wird erst beim nächsten Render aktualisiert
```

---

## Datei-Übersicht am Ende

```
src/
├── types/
│   └── building.ts              ← GLEICH wie vorher
├── utils/
│   └── validation.ts            ← GLEICH wie vorher
├── services/
│   ├── fileService.ts           ← GLEICH wie vorher
│   └── buildingLoader.ts        ← GLEICH wie vorher
├── components/
│   └── BuildingUploader.tsx     ← NEU (React-Komponente)
├── App.tsx                      ← NEU (Hauptkomponente)
├── App.css                      ← NEU (Styles)
├── main.tsx                     ← vom Template
└── index.css                    ← vom Template (kann leer bleiben)
```
