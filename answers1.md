# Antworten zu deinen React & TypeScript Fragen

Diese Datei beantwortet alle Fragen, die während des Durcharbeitens von tutorial3.md aufgekommen sind.

---

## 1. Was kann ich machen, wenn ich das Projekt bereits nach der alten Anleitung initialisiert habe?

**Kurze Antwort:** Du hast zwei Optionen:

### Option A: Von vorne beginnen (empfohlen, wenn wenig Code existiert)

```bash
# Neues Projekt mit React-Template erstellen
npm create vite@latest raum-generator-react -- --template react-ts
cd raum-generator-react
npm install

# Deine bestehenden Dateien kopieren
# - src/types/building.ts
# - src/utils/validation.ts
# - src/services/ (alle Dateien)
```

**Vorteil:** Du bekommst eine perfekt konfigurierte React-Umgebung.

**Nachteil:** Du musst Dateien manuell kopieren.

### Option B: React nachträglich hinzufügen (wenn viel Code existiert)

```bash
# React installieren
npm install react react-dom

# TypeScript-Typen für React
npm install --save-dev @types/react @types/react-dom

# Vite-Plugin für React
npm install --save-dev @vitejs/plugin-react
```

Dann musst du `vite.config.ts` anpassen:

```typescript
// vite.config.ts
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
    plugins: [react()],
});
```

Und `tsconfig.json` erweitern:

```json
{
    "compilerOptions": {
        // ... deine bestehenden Einstellungen ...
        "jsx": "react-jsx" // ← Diese Zeile hinzufügen!
    }
}
```

**Wichtig:** Danach `.ts`-Dateien zu `.tsx` umbenennen, wenn sie JSX enthalten!

```bash
# Beispiel
mv src/main.ts src/main.tsx
```

---

## 2. Fragment-Syntax — Was ist der Unterschied?

Du hast geschrieben, du siehst **keinen Unterschied** zwischen:

```typescript
function Falsch() {
  return (
    // ❌ Zwei Elemente ohne Wrapper
    <>
      <h1>Titel</h1>
      <p>Text</p>
    </>  // Ohne <> wäre das ein Fehler
  );
}

function AuchRichtig() {
  return (
    <>  // ✅ Fragment — kein DOM-Element
      <h1>Titel</h1>
      <p>Text</p>
    </>
  );
}
```

**Das ist richtig!** Beide Beispiele sind **identisch**. Der Kommentar war verwirrend.

### Die eigentliche Erklärung

Das Tutorial wollte zeigen: **React erlaubt nur EIN Root-Element.**

```typescript
// ❌ FEHLER — zwei separate Elemente
function Falsch() {
  return (
    <h1>Titel</h1>
    <p>Text</p>
  );
}
// TypeScript-Fehler: "JSX expressions must have one parent element"

// ✅ LÖSUNG 1: Mit <div> umwickeln
function MitDiv() {
  return (
    <div>
      <h1>Titel</h1>
      <p>Text</p>
    </div>
  );
}

// ✅ LÖSUNG 2: Mit Fragment umwickeln (besser!)
function MitFragment() {
  return (
    <>
      <h1>Titel</h1>
      <p>Text</p>
    </>
  );
}
```

### Warum Fragment besser als `<div>` ist

```typescript
// Mit <div>
function App() {
  return (
    <div className="container">
      <Header />
      <Content />
    </div>
  );
}

function Header() {
  return (
    <div>  {/* ← Unnötiges <div>! */}
      <h1>Titel</h1>
      <nav>Navigation</nav>
    </div>
  );
}

// Ergebnis im DOM:
// <div class="container">
//   <div>           ← Dieses <div> ist überflüssig!
//     <h1>Titel</h1>
//     <nav>Navigation</nav>
//   </div>
//   <div>Content</div>
// </div>
```

```typescript
// Mit Fragment
function Header() {
  return (
    <>  {/* ← Wird NICHT im DOM erzeugt */}
      <h1>Titel</h1>
      <nav>Navigation</nav>
    </>
  );
}

// Ergebnis im DOM:
// <div class="container">
//   <h1>Titel</h1>      ← Direkt, kein unnötiges <div>
//   <nav>Navigation</nav>
//   <div>Content</div>
// </div>
```

**Merke:**

- `<>...</>` ist ein **unsichtbarer Wrapper**
- Wird nicht ins DOM geschrieben
- Spart unnötige HTML-Elemente
- Macht CSS einfacher (weniger verschachtelte Elemente)

---

## 3. Was sind Props?

**Props** = **Properties** = **Eigenschaften, die von außen übergeben werden**

### Analogie: Funktionen

```typescript
// Normale Funktion
function begrüssen(name: string, alter: number) {
    return `Hallo ${name}, du bist ${alter} Jahre alt`;
}

begrüssen("Max", 25); // Argumente übergeben
```

```typescript
// React-Komponente
interface BegrüssungProps {
  name: string;
  alter: number;
}

function Begrüssung(props: BegrüssungProps) {
  return <p>Hallo {props.name}, du bist {props.alter} Jahre alt</p>;
}

// Verwendung:
<Begrüssung name="Max" alter={25} />  // Props übergeben
```

### Props mit Destrukturierung (idiomatisch)

```typescript
// Statt props.name und props.alter zu schreiben:
function Begrüssung({ name, alter }: BegrüssungProps) {
  //                 ^^^^^^^^^^^^^^  Destrukturierung
  return <p>Hallo {name}, du bist {alter} Jahre alt</p>;
}
```

**Das ist JavaScript Destrukturierung:**

```typescript
// Normal
const props = { name: "Max", alter: 25 };
const name = props.name;
const alter = props.alter;

// Mit Destrukturierung (kürzer!)
const { name, alter } = props;
```

### Props-Beispiele aus dem Tutorial

```typescript
// BuildingUploader bekommt einen Callback als Prop
interface BuildingUploaderProps {
  onBuildingLoaded: (building: Building) => void;
  // ^^^^^^^^^^^^^^^^ Name der Prop
  // (building: Building) => void  <- Typ: Eine Funktion!
}

function BuildingUploader({ onBuildingLoaded }: BuildingUploaderProps) {
  //                        ^^^^^^^^^^^^^^^^ Destrukturierung

  const handleFileChange = async (file: File) => {
    const result = await loadBuildingSafe(file);
    if (result.success) {
      onBuildingLoaded(result.building);  // ← Callback aufrufen
    }
  };

  return <div>...</div>;
}
```

**Verwendung:**

```typescript
function App() {
  const handleBuildingLoaded = (building: Building) => {
    console.log("Gebäude geladen!", building);
  };

  return (
    <BuildingUploader
      onBuildingLoaded={handleBuildingLoaded}
    />
    // ^^^^^^^^^^^^^^^^ Prop-Name
    //                  ^^^^^^^^^^^^^^^^^^^^^ Wert (eine Funktion)
  );
}
```

### Warum Props?

Props ermöglichen **Wiederverwendbarkeit**:

```typescript
// Eine Komponente, viele Verwendungen
function Button({ text, farbe }: { text: string; farbe: string }) {
  return <button style={{ backgroundColor: farbe }}>{text}</button>;
}

// Drei verschiedene Buttons, gleiche Komponente
<Button text="Speichern" farbe="green" />
<Button text="Löschen" farbe="red" />
<Button text="Abbrechen" farbe="gray" />
```

**Merksatz:**

- Props = Daten von außen
- Immer **read-only** (unveränderlich in der Komponente)
- Wie Funktionsargumente, aber für UI-Komponenten

---

## 4. Warum steht `{onBuildingLoaded}` in geschweiften Klammern?

```typescript
export default function BuildingUploader({ onBuildingLoaded }: BuildingUploaderProps) {
  //                                      ^^^^^^^^^^^^^^^^
  //                                      Warum die { } ?
```

Das ist **JavaScript Destrukturierung von Funktionsparametern**.

### Ohne Destrukturierung:

```typescript
function BuildingUploader(props: BuildingUploaderProps) {
    //                       ^^^^^ Alle Props in einem Objekt

    // Musst du so zugreifen:
    props.onBuildingLoaded(building);
    //^^^^^
}
```

### Mit Destrukturierung:

```typescript
function BuildingUploader({ onBuildingLoaded }: BuildingUploaderProps) {
    //                       ^^^^^^^^^^^^^^^^^^^ Direkt extrahiert

    // Kannst direkt zugreifen:
    onBuildingLoaded(building);
    // Kein props. davor nötig!
}
```

### Längeres Beispiel

```typescript
interface UserProps {
  name: string;
  alter: number;
  email: string;
}

// Ohne Destrukturierung
function UserCard(props: UserProps) {
  return (
    <div>
      <h2>{props.name}</h2>
      <p>Alter: {props.alter}</p>
      <p>Email: {props.email}</p>
    </div>
  );
}

// Mit Destrukturierung (weniger Tippen!)
function UserCard({ name, alter, email }: UserProps) {
  return (
    <div>
      <h2>{name}</h2>
      <p>Alter: {alter}</p>
      <p>Email: {email}</p>
    </div>
  );
}
```

### Mehrere Props destrukturieren

```typescript
interface Props {
  titel: string;
  beschreibung: string;
  istAktiv: boolean;
}

// Alle drei auf einmal extrahieren
function Card({ titel, beschreibung, istAktiv }: Props) {
  return (
    <div>
      <h3>{titel}</h3>
      <p>{beschreibung}</p>
      {istAktiv && <span>✓ Aktiv</span>}
    </div>
  );
}
```

**Merke:**

- `{ }` in Funktionsparametern = Destrukturierung
- Extrahiert Properties direkt aus dem Objekt
- Spart viel Schreibarbeit (`name` statt `props.name`)

---

## 5. Was macht `export default`?

`export default` erlaubt es, eine Komponente/Funktion aus einer Datei zu **exportieren**, damit sie in anderen Dateien **importiert** werden kann.

### Es gibt zwei Export-Arten:

#### Named Export (benannt)

```typescript
// datei.ts
export function berechnePreis() { ... }
export const STEUER = 0.19;

// Beim Import MUSST du den gleichen Namen verwenden:
// andere-datei.ts
import { berechnePreis, STEUER } from './datei';
```

#### Default Export (Standard)

```typescript
// BuildingUploader.tsx
export default function BuildingUploader() { ... }
//^^^^^^^^^^^^^^ Markiert als "Standard-Export"

// Beim Import kannst du JEDEN Namen verwenden:
// App.tsx
import BuildingUploader from './components/BuildingUploader';
// Oder:
import MeinUploader from './components/BuildingUploader';
// Oder:
import BlaBla from './components/BuildingUploader';
// Alles funktioniert! (Aber: nutze sinnvolle Namen!)
```

### Wann welches?

**Default Export — für Komponenten (Konvention):**

```typescript
// Button.tsx
export default function Button() { ... }

// App.tsx
import Button from './Button';
```

**Named Export — für Utilities/Typen:**

```typescript
// types/building.ts
export interface Building { ... }
export interface Rectangle { ... }

// Andere Datei
import { Building, Rectangle } from './types/building';
//       ^^^^^^^^^^^^^^^^^^^^^ Musst exakte Namen verwenden
```

### Beide kombinieren

```typescript
// utils.ts
export function formatieren(x: number) { ... }  // Named
export function validieren(x: string) { ... }   // Named

export default function hauptFunktion() { ... } // Default

// Verwendung
import hauptFunktion, { formatieren, validieren } from './utils';
//     ^^^^^^^^^^^^^^  ^^^^^^^^^^^^^^^^^^^^^^^^^
//     Default         Named Exports
```

### Warum Default in React?

**Konvention:** Eine Datei = Eine Hauptkomponente

```typescript
// BuildingUploader.tsx
export default function BuildingUploader() { ... }
// ↑ Diese Komponente ist der "Hauptzweck" dieser Datei

// Du könntest auch Hilfs-Komponenten exportieren:
export function LoadingSpinner() { ... }  // Named Export
```

**Merke:**

- `export default` = Haupt-Export einer Datei
- Beim Import frei benennbar (aber: nutze sinnvolle Namen!)
- React-Konvention: Komponenten als Default exportieren

---

## 6. Wie arbeitet `useState`? Was macht `[..., ...]`?

### Grundlagen

`useState` gibt dir zwei Dinge zurück: **einen Wert** und **eine Funktion zum Ändern**.

```typescript
const [wert, setWert] = useState(anfangswert);
//     ^^^^  ^^^^^^^            ^^^^^^^^^^^
//     1.     2.                 3.
//     Aktueller Wert
//           Funktion zum Ändern
//                               Startwert
```

### Warum Array-Destrukturierung?

`useState` gibt ein **Array** mit 2 Elementen zurück:

```typescript
// Was useState WIRKLICH macht:
const ergebnis = useState(0);
// ergebnis = [0, function setWert() {...}]

// Mit Destrukturierung (eleganter):
const [wert, setWert] = useState(0);
//     ^^^^  ^^^^^^^
//     ergebnis[0]  ergebnis[1]
```

**Array-Destrukturierung** allgemein:

```typescript
// Normale Variablen
const farben = ["rot", "grün", "blau"];
const erste = farben[0];
const zweite = farben[1];

// Mit Destrukturierung (kürzer!)
const [erste, zweite] = farben;
//     ^^^^^  ^^^^^^
//     farben[0]  farben[1]
```

### Beispiel: Zähler

```typescript
function Zaehler() {
  const [count, setCount] = useState(0);
  //     ^^^^^  ^^^^^^^^            ^
  //     Startwert ist 0

  const erhöhen = () => {
    setCount(count + 1);  // Setzt neuen Wert
    // React merkt: "State hat sich geändert!"
    // → Komponente wird neu gezeichnet
  };

  return (
    <div>
      <p>Zähler: {count}</p>
      <button onClick={erhöhen}>+1</button>
    </div>
  );
}
```

**Was passiert bei Klick:**

```
1. Button wird geklickt
2. erhöhen() läuft
3. setCount(1) wird aufgerufen
4. React merkt: State hat sich geändert!
5. Zaehler() wird ERNEUT aufgerufen
6. Diesmal: useState(0) gibt [1, setCount] zurück
   (useState merkt sich den Wert!)
7. return (...) wird ausgeführt
8. {count} ist jetzt 1
9. React aktualisiert das DOM
```

### Mehrere States

```typescript
function Formular() {
  const [name, setName] = useState("");
  const [alter, setAlter] = useState(0);
  const [email, setEmail] = useState("");

  return (
    <form>
      <input
        value={name}
        onChange={(e) => setName(e.target.value)}
      />
      <input
        type="number"
        value={alter}
        onChange={(e) => setAlter(Number(e.target.value))}
      />
      <input
        value={email}
        onChange={(e) => setEmail(e.target.value)}
      />
    </form>
  );
}
```

### Objekt als State (fortgeschritten)

```typescript
interface User {
  name: string;
  alter: number;
}

function UserForm() {
  const [user, setUser] = useState<User>({ name: "", alter: 0 });

  const updateName = (name: string) => {
    setUser({ ...user, name });
    //       ^^^^^^^^^ Spread-Operator (siehe nächster Abschnitt)
    //                  ^^^^ Kurzschreibweise für name: name
  };

  return <div>...</div>;
}
```

---

## 7. Was macht `[..., ...]`? Spread-Syntax

Das `...` heißt **Spread-Operator** (Ausbreitungs-Operator).

### Bei Arrays

```typescript
// Kopieren
const original = [1, 2, 3];
const kopie = [...original]; // [1, 2, 3]

// Kombinieren
const liste1 = [1, 2];
const liste2 = [3, 4];
const kombiniert = [...liste1, ...liste2]; // [1, 2, 3, 4]

// Elemente hinzufügen
const zahlen = [1, 2, 3];
const mehr = [...zahlen, 4, 5]; // [1, 2, 3, 4, 5]
```

### Bei Objekten (wichtig für React State!)

```typescript
// Objekt kopieren
const original = { name: "Max", alter: 25 };
const kopie = { ...original }; // { name: "Max", alter: 25 }

// Eigenschaften überschreiben
const user = { name: "Max", alter: 25, stadt: "Berlin" };
const aktualisiert = { ...user, alter: 26 };
// Ergebnis: { name: "Max", alter: 26, stadt: "Berlin" }
//                              ^^^^^ Überschrieben!
```

### Warum wichtig für React?

**State darf NICHT direkt geändert werden!**

```typescript
// ❌ FALSCH — Direct Mutation
const [user, setUser] = useState({ name: "Max", alter: 25 });

user.alter = 26; // ← React merkt das NICHT!
// Die UI wird nicht aktualisiert!

// ✅ RICHTIG — Neues Objekt erstellen
setUser({ ...user, alter: 26 });
//       ^^^^^^^^^ Kopiert alle Properties
//                 ^^^^^^^^^ Überschreibt nur alter
```

### Praktisches Beispiel aus dem Tutorial

```typescript
interface LoadingState {
  status: 'idle' | 'loading' | 'success' | 'error';
  errorMessage: string;
  building: Building | null;
}

function BuildingUploader() {
  const [state, setState] = useState<LoadingState>({
    status: 'idle',
    errorMessage: '',
    building: null
  });

  const handleFileChange = async (file: File) => {
    // Nur status ändern, Rest behalten
    setState({ ...state, status: 'loading' });

    const result = await loadBuildingSafe(file);

    if (result.success) {
      // Mehrere Eigenschaften gleichzeitig ändern
      setState({
        ...state,
        status: 'success',
        building: result.building
      });
    } else {
      setState({
        ...state,
        status: 'error',
        errorMessage: result.error
      });
    }
  };

  return <div>...</div>;
}
```

### Wo funktioniert Spread noch?

**Überall wo Werte ausgebreitet werden:**

```typescript
// Funktionsaufrufe
const zahlen = [1, 2, 3];
Math.max(...zahlen);  // Gleich wie Math.max(1, 2, 3)

// String zu Array
const buchstaben = [..."Hallo"];  // ['H', 'a', 'l', 'l', 'o']

// In JSX (Props weitergeben)
const props = { name: "Max", alter: 25 };
<Begrüssung {...props} />
// Gleich wie: <Begrüssung name="Max" alter={25} />
```

**Merke:**

- `...` kopiert/breitet Werte aus
- Bei Objekten: Überschreibt doppelte Keys
- Bei Arrays: Fügt Elemente hinzu
- In React: Verwende immer Spread, um State zu aktualisieren!

---

## 8. Was ist der Unterschied zwischen Funktion und Komponente?

### Technisch: Kein Unterschied!

Eine React-Komponente **ist** eine Funktion. Aber mit bestimmten Regeln:

```typescript
// Normale Funktion
function berechnePreis(menge: number, preis: number): number {
  return menge * preis;
}

// React-Komponente
function PreisAnzeige({ menge, preis }: { menge: number; preis: number }) {
  return <div>Preis: {menge * preis}€</div>;
  //     ^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^ Gibt JSX zurück!
}
```

### Die Regeln für Komponenten:

1. **Name mit Großbuchstabe** (Konvention + wichtig für React!)
2. **Gibt JSX zurück** (oder `null`, wenn nichts angezeigt werden soll)
3. **Kann React Hooks verwenden** (`useState`, `useEffect`, etc.)

```typescript
// ❌ Keine Komponente (Kleinbuchstabe)
function formatDatum(datum: Date): string {
  return datum.toLocaleDateString();
}

// ✅ Komponente (Großbuchstabe + JSX)
function DatumAnzeige({ datum }: { datum: Date }) {
  return <div>{datum.toLocaleDateString()}</div>;
}
```

### Verwendung

```typescript
// Normale Funktion — aufrufen mit ()
const ergebnis = berechnePreis(5, 10);  // 50
console.log(ergebnis);

// Komponente — verwenden als JSX-Tag
<PreisAnzeige menge={5} preis={10} />
// React ruft PreisAnzeige({ menge: 5, preis: 10 }) für dich auf!
```

### Normale Funktion IN Komponente (häufig!)

```typescript
function Zaehler() {
  const [count, setCount] = useState(0);

  // ← Normale Funktion (Helper)
  const erhöhen = () => {
    setCount(count + 1);
  };

  // ← Komponente gibt JSX zurück
  return (
    <div>
      <p>{count}</p>
      <button onClick={erhöhen}>+1</button>
    </div>
  );
}
```

### Wann was?

| Was                         | Typ        | Beispiel                  |
| --------------------------- | ---------- | ------------------------- |
| UI-Element anzeigen         | Komponente | `<Button />`              |
| Berechnung                  | Funktion   | `berechnePreis(5, 10)`    |
| Daten transformieren        | Funktion   | `formatDatum(new Date())` |
| Event-Handler               | Funktion   | `onClick={handleClick}`   |
| Wiederverwendbares UI-Stück | Komponente | `<Card titel="..." />`    |

**Merksatz:**

- **Funktion:** Macht etwas, gibt Wert zurück
- **Komponente:** Funktion die JSX zurückgibt, stellt UI dar

---

## 9. Könnte ich statt `const handleFileChange = (...) => {}` auch `function` verwenden?

**Ja!** Beide Varianten funktionieren:

```typescript
// Arrow Function (Pfeilfunktion)
const handleFileChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
    // ...
};

// Normale Function Declaration
async function handleFileChange(event: React.ChangeEvent<HTMLInputElement>) {
    // ...
}
```

### Unterschiede

#### 1. `this`-Binding (in React meist egal)

```typescript
class AlteKomponente extends React.Component {
    // Arrow Function — this ist automatisch gebunden
    handleClick = () => {
        console.log(this); // → AlteKomponente
    };

    // Function — this muss im Constructor gebunden werden
    handleClick() {
        console.log(this); // → undefined (ohne Binding!)
    }
}

// Aber: Du nutzt Function Components, keine Class Components!
// → Dort ist this egal, du hast kein this
```

#### 2. Hoisting (wo kann die Funktion verwendet werden?)

```typescript
// Function Declaration — wird "hochgezogen"
machWas(); // ✅ Funktioniert!

function machWas() {
    console.log("Hi");
}

// Arrow Function — wird NICHT hochgezogen
machWas(); // ❌ Fehler: Cannot access 'machWas' before initialization

const machWas = () => {
    console.log("Hi");
};
```

#### 3. Lesbarkeit (persönliche Präferenz)

```typescript
// Arrow Function — kompakt
const handleClick = () => { ... };

// Function — expliziter
function handleClick() { ... }
```

### In React Function Components: Beides OK!

```typescript
function MeineKomponente() {
  // Arrow Function (häufiger in modernem React)
  const handleClick = () => {
    console.log("Geklickt!");
  };

  // Normale Function (auch OK!)
  function handleSubmit() {
    console.log("Abgeschickt!");
  }

  return (
    <div>
      <button onClick={handleClick}>Klick</button>
      <button onClick={handleSubmit}>Absenden</button>
    </div>
  );
}
```

### Wann welches? (Faustregel)

- **Arrow Functions:** Für Event-Handler, Callbacks (meiste Zeit)
- **Function Declarations:** Für längere Funktionen, die unabhängig sind

```typescript
function BuildingUploader() {
  // Arrow Function — kurzer Event-Handler
  const handleClick = () => setStatus('loading');

  // Function Declaration — längere, komplexe Logik
  async function loadAndValidateBuilding(file: File) {
    const data = await file.text();
    const json = JSON.parse(data);
    validateBuilding(json);
    return json;
  }

  return <div>...</div>;
}
```

**Merke:**

- Beide Varianten funktionieren in React Function Components
- Arrow Functions sind in modernem React häufiger
- Wähle, was du lesbarer findest!

---

## 10. Was ist `React.ChangeEvent` und `HTMLInputElement`?

### TypeScript-Typen für DOM-Events

```typescript
const handleFileChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
  //                                    ^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^
  //                                    Was ist das?
```

#### `React.ChangeEvent`

Ein **Change-Event von React** — wird ausgelöst, wenn sich der Wert eines Input-Elements ändert.

```typescript
// React definiert verschiedene Event-Typen:
React.ChangeEvent; // onChange
React.MouseEvent; // onClick, onMouseOver, etc.
React.KeyboardEvent; // onKeyDown, onKeyPress
React.FormEvent; // onSubmit
React.FocusEvent; // onFocus, onBlur
```

#### `<HTMLInputElement>`

Das **Generic** (Typ-Parameter) sagt: "Welches HTML-Element?"

```typescript
React.ChangeEvent<HTMLInputElement>; // <input>
React.ChangeEvent<HTMLTextAreaElement>; // <textarea>
React.ChangeEvent<HTMLSelectElement>; // <select>

React.MouseEvent<HTMLButtonElement>; // <button>
React.MouseEvent<HTMLDivElement>; // <div>
```

### Warum braucht man das?

**TypeScript weiß dann, welche Properties das Event hat:**

```typescript
const handleChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    console.log(event.target.value); // ✅ TypeScript weiß: value existiert
    console.log(event.target.checked); // ✅ Für Checkboxen
    console.log(event.target.files); // ✅ Für File-Inputs
};

// Ohne Typ:
const handleChange = (event) => {
    console.log(event.target.value); // ❌ TypeScript warnt: value könnte fehlen
};
```

### Praktisches Beispiel

```typescript
// Text Input
const handleNameChange = (event: React.ChangeEvent<HTMLInputElement>) => {
  const neuerName = event.target.value;
  //                       ^^^^^^ string
  setName(neuerName);
};

<input type="text" onChange={handleNameChange} />
```

```typescript
// Checkbox
const handleCheckboxChange = (event: React.ChangeEvent<HTMLInputElement>) => {
  const istChecked = event.target.checked;
  //                        ^^^^^^^ boolean
  setIstAktiv(istChecked);
};

<input type="checkbox" onChange={handleCheckboxChange} />
```

```typescript
// File Input (aus dem Tutorial)
const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
  const datei = event.target.files?.[0];
  //                    ^^^^^ FileList | null
  //                          ^[0] Erste Datei
  //                         ^ Optional chaining (könnte null sein)

  if (datei) {
    loadBuildingSafe(datei);
  }
};

<input type="file" onChange={handleFileChange} />
```

### Andere Event-Typen

```typescript
// Button Click
const handleClick = (event: React.MouseEvent<HTMLButtonElement>) => {
  console.log(event.clientX, event.clientY);  // Maus-Position
};

<button onClick={handleClick}>Klick</button>
```

```typescript
// Form Submit
const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
  event.preventDefault();  // Verhindert Seiten-Reload
  // ... Daten verarbeiten
};

<form onSubmit={handleSubmit}>...</form>
```

```typescript
// Keyboard
const handleKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
  if (event.key === 'Enter') {
    console.log("Enter gedrückt!");
  }
};

<input onKeyDown={handleKeyDown} />
```

### Kann ich den Typ weglassen?

**Ja, aber unvorsichtig:**

```typescript
// TypeScript versucht, den Typ zu erraten
const handleChange = (event) => {
    //                  ^^^^^ Typ: any (unsicher!)
    const value = event.target.value; // Keine Autocomplete!
};
```

**Besser: Immer Typen angeben!**

```typescript
const handleChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    //                         ^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^
    //                         IDE zeigt dir alle Properties
    const value = event.target.value; // ✅ Autocomplete!
};
```

**Merke:**

- `React.ChangeEvent<T>` = Event-Typ für `onChange`
- `<HTMLInputElement>` = Welches HTML-Element
- TypeScript gibt dir dann Autocomplete & Fehlerprüfung
- Immer Typen angeben für bessere IDE-Unterstützung!

---

## 11. Was macht `disabled={status === "loading"}`?

Das setzt das `disabled`-Attribut eines HTML-Elements **dynamisch**, basierend auf einer Bedingung.

### HTML disabled-Attribut

```html
<!-- Normales HTML -->
<button disabled>Ich bin deaktiviert</button>
<!-- User kann nicht klicken, Button ist ausgegraut -->

<button>Ich bin aktiviert</button>
<!-- User kann klicken -->
```

### In React: Dynamisch setzen

```typescript
function BuildingUploader() {
  const [status, setStatus] = useState<'idle' | 'loading'>('idle');

  return (
    <input
      type="file"
      disabled={status === 'loading'}
      //       ^^^^^^^^^^^^^^^^^^^^^^
      //       Gibt true oder false zurück
    />
  );
}
```

**Was passiert:**

```
Wenn status === 'loading':
  → disabled={true}
  → <input disabled>  (Attribut gesetzt, Input deaktiviert)

Wenn status === 'idle':
  → disabled={false}
  → <input>  (Attribut nicht gesetzt, Input aktiviert)
```

### Warum wichtig?

**Verhindert, dass User während des Ladens nochmal eine Datei hochlädt:**

```typescript
const handleFileChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    setStatus("loading"); // ← disabled wird true
    // → User kann jetzt NICHTS mehr hochladen

    const result = await loadBuildingSafe(file); // Dauert 2 Sekunden...

    setStatus("idle"); // ← disabled wird false
    // → User kann wieder hochladen
};
```

### Andere Beispiele

```typescript
// Button deaktivieren wenn Formular ungültig
const [name, setName] = useState('');

<button disabled={name.length === 0}>
  Absenden
</button>
// Nur klickbar wenn name nicht leer
```

```typescript
// Input deaktivieren wenn gesperrt
const [istGesperrt, setIstGesperrt] = useState(false);

<input disabled={istGesperrt} />
```

```typescript
// Mehrere Bedingungen
const [name, setName] = useState('');
const [email, setEmail] = useState('');
const [lädt, setLädt] = useState(false);

<button disabled={name === '' || email === '' || lädt}>
  Registrieren
</button>
// Nur aktiv wenn alle Felder gefüllt UND nicht am Laden
```

### Mit CSS stylen

```css
/* CSS für deaktivierte Elemente */
button:disabled {
    opacity: 0.5;
    cursor: not-allowed;
    background: gray;
}
```

**Merke:**

- `disabled={condition}` setzt HTML-Attribut dynamisch
- `true` → Element deaktiviert (ausgegraut, nicht klickbar)
- `false` → Element aktiviert
- Verhindert User-Interaktion während Ladezeit

---

## 12. Wie funktioniert `return` bei React? Was kommt da rein?

### Grundregel

Eine React-Komponente **muss JSX zurückgeben** (oder `null`).

```typescript
function MeineKomponente() {
  return (
    // Hier kommt JSX rein
  );
}
```

### Was ist erlaubt im `return`?

#### 1. JSX-Elemente

```typescript
return <div>Hallo Welt</div>;
```

#### 2. Mehrere Elemente (mit Wrapper oder Fragment)

```typescript
// Mit Wrapper-Element
return (
  <div>
    <h1>Titel</h1>
    <p>Text</p>
  </div>
);

// Oder mit Fragment
return (
  <>
    <h1>Titel</h1>
    <p>Text</p>
  </>
);
```

#### 3. JavaScript-Ausdrücke in `{}`

```typescript
return (
  <div>
    <p>1 + 2 = {1 + 2}</p>
    {/* Ergebnis: 1 + 2 = 3 */}

    <p>Name: {user.name}</p>
    {/* Zeigt user.name an */}

    <p>Heute ist: {new Date().toLocaleDateString()}</p>
    {/* Zeigt aktuelles Datum */}
  </div>
);
```

#### 4. Bedingte Darstellung

```typescript
// Mit &&
return (
  <div>
    {istAngemeldet && <p>Willkommen zurück!</p>}
    {/* Nur sichtbar wenn istAngemeldet === true */}
  </div>
);

// Mit Ternary (? :)
return (
  <div>
    {istAngemeldet ? <p>Hallo!</p> : <p>Bitte anmelden</p>}
    {/* Zeigt entweder das eine oder das andere */}
  </div>
);

// Mit if/else VOR dem return
function Begruessung({ istAngemeldet }) {
  if (istAngemeldet) {
    return <p>Willkommen zurück!</p>;
  }

  return <p>Bitte anmelden</p>;
}
```

#### 5. Listen mit `.map()`

```typescript
const namen = ['Max', 'Anna', 'Tim'];

return (
  <ul>
    {namen.map((name, index) => (
      <li key={index}>{name}</li>
    ))}
    {/* Ergebnis:
        <li>Max</li>
        <li>Anna</li>
        <li>Tim</li>
    */}
  </ul>
);
```

#### 6. `null` (nichts anzeigen)

```typescript
function WarnMeldung({ zeigeWarnung }) {
  if (!zeigeWarnung) {
    return null;  // ← Nichts wird angezeigt
  }

  return <div className="warnung">Achtung!</div>;
}
```

#### 7. Andere Komponenten

```typescript
function App() {
  return (
    <div>
      <Header />
      <BuildingUploader onBuildingLoaded={handleLoad} />
      <Footer />
    </div>
  );
}
```

### Was ist NICHT erlaubt?

```typescript
// ❌ Objekte direkt
return { name: "Max" };  // Fehler!

// ❌ Arrays direkt (ohne .map)
return [1, 2, 3];  // Fehler!

// ❌ Promises
return Promise.resolve(<div>Hi</div>);  // Fehler!

// ❌ Zwei Elemente ohne Wrapper
return (
  <h1>Titel</h1>
  <p>Text</p>
);  // Fehler: Adjacent JSX elements must be wrapped

// ✅ Mit Fragment funktioniert es:
return (
  <>
    <h1>Titel</h1>
    <p>Text</p>
  </>
);
```

### "Ist HTML-ähnlicher Code immer true?"

**Nein!** JSX ist **kein Boolean**, es ist ein **React Element**.

```typescript
const element = <div>Hallo</div>;
// Typ: JSX.Element (ein Objekt, kein Boolean!)

// Aber: JSX.Element ist "truthy" (wird als true behandelt in if/&&)
if (<div>Hallo</div>) {
  console.log("Das läuft");  // ✅ Läuft, weil JSX "truthy" ist
}

// Praktisch: Bedingte Darstellung
{istSichtbar && <div>Ich erscheine nur wenn istSichtbar true ist</div>}
//             ^^
//             Wenn istSichtbar false → wird <div> gar nicht evaluiert
```

### Klammern bei `return`

```typescript
// Ohne Klammern (nur einzeilig möglich)
return <div>Hallo</div>;

// Mit Klammern (mehrzeilig empfohlen)
return (
  <div>
    <h1>Titel</h1>
    <p>Text</p>
  </div>
);

// ❌ Ohne Klammern, mehrzeilig — FEHLER!
return
  <div>Hallo</div>;
// JavaScript fügt automatisch ; nach return ein → return; (nichts!)
```

### Vollständiges Beispiel

```typescript
interface UserProps {
  name: string;
  alter: number;
  istAngemeldet: boolean;
}

function UserCard({ name, alter, istAngemeldet }: UserProps) {
  // Früher return — möglich!
  if (!istAngemeldet) {
    return <div>Bitte anmelden</div>;
  }

  // Haupt-return
  return (
    <div className="user-card">
      <h2>{name}</h2>
      <p>Alter: {alter}</p>

      {/* Bedingte Darstellung */}
      {alter >= 18 && <span>🔞 Volljährig</span>}

      {/* Ternary */}
      {alter >= 18 ? (
        <button>Wein kaufen</button>
      ) : (
        <button disabled>Zu jung</button>
      )}
    </div>
  );
}
```

**Merke:**

- `return` gibt JSX zurück (HTML-ähnliche Syntax)
- JSX = JavaScript-Objekt (React Element)
- Immer ein Wrapper-Element oder Fragment
- JavaScript in `{}` einbetten
- Klammern bei mehrzeiligem JSX empfohlen!

---

## Zusammenfassung: Die wichtigsten Punkte

| Frage                          | Kurz-Antwort                                                 |
| ------------------------------ | ------------------------------------------------------------ |
| Projekt bereits initialisiert? | React nachträglich installieren oder neu starten             |
| `<>...</>` Fragment?           | Unsichtbarer Wrapper, kein DOM-Element                       |
| Was sind Props?                | Eigenschaften von außen, wie Funktionsparameter              |
| `{onBuildingLoaded}` in `{}`?  | Destrukturierung von Props                                   |
| Was macht `export default`?    | Haupt-Export einer Datei, beim Import frei benennbar         |
| Wie funktioniert `useState`?   | Gibt `[wert, setWert]` zurück, wert änderbar via `setWert()` |
| Was macht `[..., ...]`?        | Spread-Operator, kopiert/breitet Array/Objekt aus            |
| Funktion vs. Komponente?       | Komponente = Funktion die JSX zurückgibt                     |
| Arrow vs. normale Function?    | Beides OK, Arrow häufiger in modernem React                  |
| `React.ChangeEvent`?           | TypeScript-Typ für onChange-Event                            |
| `disabled={condition}`?        | Setzt HTML-Attribut dynamisch (true/false)                   |
| Was kommt in `return`?         | JSX (HTML-ähnlich), immer ein Root-Element/Fragment          |

---

**Du hast jetzt solide Grundlagen!** Weiter mit dem Tutorial und baue das Projekt Schritt für Schritt auf. Bei weiteren Fragen: einfach fragen! 🚀
