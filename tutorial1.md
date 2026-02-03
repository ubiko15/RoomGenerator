Ich erkläre dir Schritt für Schritt, wie du ein TypeScript-Projekt initialisierst und **warum** jeder Schritt notwendig ist.

## 1. Node.js und npm installieren

**Was:** Node.js ist eine JavaScript-Laufzeitumgebung, npm ist der Node Package Manager.

**Warum:**

- **Node.js** brauchst du, um JavaScript/TypeScript außerhalb des Browsers auszuführen
- **npm** ist der Paketmanager, mit dem du TypeScript und andere Bibliotheken installierst
- Beides zusammen bildet das Fundament für moderne JavaScript/TypeScript-Entwicklung

**Wie:** Lade Node.js von [nodejs.org](https://nodejs.org) herunter (LTS-Version empfohlen). npm wird automatisch mitinstalliert.

**Prüfen:**

```bash
node --version
npm --version
```

---

## 2. Projektordner erstellen und initialisieren

```bash
mkdir raum-generator
cd raum-generator
npm init -y
```

**Warum `npm init`:**

- Erstellt eine `package.json`-Datei
- Diese Datei ist das "Inhaltsverzeichnis" deines Projekts
- Sie listet alle Abhängigkeiten (Pakete), Skripte und Metadaten auf
- **Analogie:** Wie ein Rezeptbuch, das alle Zutaten (Pakete) und Anweisungen (Skripte) enthält

**Warum `-y`:**

- Überspringt die interaktiven Fragen
- Erstellt eine Standard-`package.json` sofort
- Du kannst sie später jederzeit bearbeiten

---

## 3. TypeScript installieren

```bash
npm install --save-dev typescript
```

**Warum TypeScript:**

- **Typ-Sicherheit:** Fängt Fehler schon beim Schreiben, nicht erst beim Ausführen
- **Bessere IDE-Unterstützung:** Autovervollständigung, Inline-Dokumentation
- **Refactoring:** Änderungen sind sicherer, weil der Compiler Fehler findet
- **Beispiel:** Wenn du `user.name` schreibst und `user` hat kein `name`, sagt TypeScript dir das sofort

**Warum `--save-dev`:**

- Speichert TypeScript als **Entwicklungs-Abhängigkeit** (devDependency)
- TypeScript wird nur beim Entwickeln gebraucht, nicht in der fertigen App
- Der TypeScript-Compiler wandelt `.ts` in `.js` um
- **Analogie:** Wie ein Backofen, den du nur zum Backen brauchst, aber nicht mit dem Kuchen mitlieferst

---

## 4. TypeScript konfigurieren

```bash
npx tsc --init
```

**Was ist `npx`:**

- Führt Pakete aus, die lokal installiert sind
- Du musst nicht den vollen Pfad angeben (`./node_modules/.bin/tsc`)

**Warum `tsc --init`:**

- Erstellt eine `tsconfig.json`-Datei
- Diese Datei sagt TypeScript, **wie** es deinen Code kompilieren soll
- Ohne sie müsstest du bei jedem Kompilieren alle Optionen angeben

**Wichtige Einstellungen in `tsconfig.json`** (öffne die Datei und ändere):

```json
{
    "compilerOptions": {
        "target": "ES2020", // Modernes JavaScript als Ausgabe
        "module": "ES2020", // ES-Module verwenden (import/export)
        "outDir": "./dist", // Kompilierte .js-Dateien kommen hierhin
        "rootDir": "./src", // TypeScript-Quelldateien liegen hier
        "strict": true, // Strenge Typ-Prüfung (empfohlen!)
        "esModuleInterop": true, // Bessere Kompatibilität mit npm-Paketen
        "skipLibCheck": true, // Schnellere Kompilierung
        "forceConsistentCasingInFileNames": true
    },
    "include": ["src/**/*"], // Alle .ts-Dateien in src/
    "exclude": ["node_modules"] // Ignoriere Bibliotheken
}
```

**Warum diese Einstellungen:**

- **`outDir` und `rootDir`:** Trennt Quellcode von kompiliertem Code (Ordnung!)
- **`strict: true`:** Zwingt dich zu sauberem Code (anfangs nervig, später dankbar!)
- **`target: ES2020`:** Modernes JavaScript, wird von allen aktuellen Browsern unterstützt

---

## 5. Entwicklungsserver installieren

```bash
npm install --save-dev vite
```

**Warum Vite:**

- **Extrem schnell:** Lädt nur die Dateien, die du gerade brauchst
- **Hot Module Replacement (HMR):** Änderungen erscheinen sofort im Browser, ohne Neuladen
- **TypeScript-Support:** Funktioniert out-of-the-box, keine komplizierte Konfiguration
- **Modern:** Nutzt native ES-Module im Browser

**Alternativen:**

- Webpack (komplizierter, für große Projekte)
- Parcel (einfacher, aber weniger Kontrolle)

---

## 6. Projektstruktur erstellen

```bash
mkdir src
mkdir public
```

**Warum diese Ordner:**

- **`src/`:** Hier liegt dein TypeScript/JavaScript-Code
    - Wird von Vite kompiliert und transformiert
    - Hier arbeitest du hauptsächlich
- **`public/`:** Statische Dateien (Bilder, Fonts, etc.)
    - Werden 1:1 kopiert, ohne Verarbeitung
    - Für Dateien, die nicht importiert werden

---

## 7. HTML-Datei erstellen

Erstelle `index.html` im **Projekt-Root** (nicht in `src/` oder `public/`):

```html
<!DOCTYPE html>
<html lang="de">
    <head>
        <meta charset="UTF-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1.0" />
        <title>Raum Generator</title>
    </head>
    <body>
        <div id="app"></div>
        <script type="module" src="/src/main.ts"></script>
    </body>
</html>
```

**Warum im Root:**

- Vite sucht `index.html` standardmäßig im Projektordner
- Von hier aus werden alle anderen Dateien referenziert

**Warum `type="module"`:**

- Ermöglicht `import`/`export` im Browser
- Vite kann `.ts`-Dateien direkt laden und kompilieren

---

## 8. TypeScript-Einstiegsdatei erstellen

Erstelle `src/main.ts`:

```typescript
// main.ts - Der Einstiegspunkt deiner App

console.log("Hello TypeScript!");

// Beispiel: TypeScript-Typen in Aktion
function greet(name: string): string {
    return `Hallo, ${name}!`;
}

const message = greet("Entwickler");
document.getElementById("app")!.innerHTML = `<h1>${message}</h1>`;

// Beachte: Das ! nach getElementById sagt TypeScript:
// "Ich bin sicher, dass dieses Element existiert"
```

**Warum `main.ts`:**

- Zentrale Einstiegsdatei für deine gesamte Anwendung
- Wird in `index.html` referenziert
- Von hier aus importierst du alle anderen Module

---

## 9. NPM-Skripte hinzufügen

Öffne `package.json` und füge unter `"scripts"` hinzu:

```json
{
    "scripts": {
        "dev": "vite",
        "build": "tsc && vite build",
        "preview": "vite preview"
    }
}
```

**Warum npm-Skripte:**

- **Abkürzungen:** Statt `npx vite` kannst du `npm run dev` schreiben
- **Standardisierung:** Jeder, der dein Projekt nutzt, weiß sofort, wie man es startet
- **Mehrere Befehle:** `build` führt erst TypeScript-Check, dann Vite-Build aus

**Was die Skripte tun:**

- **`npm run dev`:** Startet Entwicklungsserver (mit Auto-Reload)
- **`npm run build`:** Erstellt optimierte Produktions-Version
- **`npm run preview`:** Zeigt die gebaute Version lokal an

---

## 10. Server starten!

```bash
npm run dev
```

**Was passiert:**

1. Vite startet einen lokalen Server (z.B. `http://localhost:5173`)
2. Öffnet automatisch deinen Browser
3. Kompiliert TypeScript on-the-fly
4. Bei Änderungen an deinem Code aktualisiert sich die Seite automatisch

**Warum `npm run` statt nur `npm`:**

- `npm run` führt Skripte aus `package.json` aus
- `npm` ohne `run` ist für bestimmte Standard-Befehle (install, start, test)

---

## Zusammenfassung: Die komplette Befehlskette

```bash
# 1. Ordner erstellen und hineinwechseln
mkdir raum-generator
cd raum-generator

# 2. Projekt initialisieren
npm init -y

# 3. TypeScript und Vite installieren
npm install --save-dev typescript vite

# 4. TypeScript konfigurieren
npx tsc --init

# 5. Ordnerstruktur erstellen
mkdir src public

# 6. Dateien erstellen (manuell oder mit Editor)
# - index.html (im Root)
# - src/main.ts
# - tsconfig.json bearbeiten

# 7. Server starten
npm run dev
```

---

## Warum diese Struktur?

**Trennung von Entwicklung und Produktion:**

- **Entwicklung:** Du schreibst TypeScript (`src/`)
- **Build:** TypeScript wird zu JavaScript kompiliert (`dist/`)
- **Laufzeit:** Browser führt JavaScript aus

**Der Workflow:**

1. Du schreibst `.ts`-Dateien
2. Vite kompiliert sie automatisch zu `.js`
3. Browser lädt das kompilierte JavaScript
4. Bei Änderungen: Vite aktualisiert nur die geänderten Teile

**Analogie:**

- TypeScript = Bauplan (detailliert, mit Maßen)
- JavaScript = fertiges Haus (Browser kann damit arbeiten)
- Vite = Bauarbeiter (baut schnell und automatisch)

---

## Nächste Schritte

Jetzt hast du ein funktionierendes TypeScript-Projekt! Du kannst:

- In `src/` weitere `.ts`-Dateien erstellen
- Module mit `import`/`export` verwenden
- CSS-Dateien importieren: `import './style.css'`
- NPM-Pakete installieren und nutzen

Wenn der Server läuft, öffne `http://localhost:5173` und du solltest "Hallo, Entwickler!" sehen!
