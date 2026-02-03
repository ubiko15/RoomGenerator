export function readFileAsText(file: File): Promise<string> {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();

        reader.onload = (event) => {
            const text = event.target?.result;

            if (typeof text === "string") {
                resolve(text);
            } else {
                reject(new Error("Datei konnte nicht als Text gelesen werden."));
            }
        };

        reader.onerror = () => {
            reject(new Error("Fehler beim Lesen der Datei"));
        };

        reader.readAsText(file);
    });
}

export function parseJSON<T>(jsonString: string): T {
    try {
        const parsed = JSON.parse(jsonString);
        return parsed as T;
    } catch (error) {
        if (error instanceof SyntaxError) {
            throw new Error(`Ungültiges JSON-Format: ${error.message}`);
        }
        throw error;
    }
}

export async function readJSONFile<T>(file: File): Promise<T> {
    const text = await readFileAsText(file);
    const data = parseJSON<T>(text);
    return data;
}
