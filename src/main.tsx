// main.ts - Der Einstiegspunkt deiner App

console.log("Hello TypeScript!");

// Beispiel: TypeScript-Typen in Aktion
function greet(name: string): string {
    return `Hallo, ${name}!`;
}

const message = greet("Entwicklefr");
document.getElementById("app")!.innerHTML = `<h1>${message}</h1>`;

// Beachte: Das ! nach getElementById sagt TypeScript:
// "Ich bin sicher, dass dieses Element existiert"
