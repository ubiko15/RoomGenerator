import type { TypeList } from "../types/typeList";
import { validateTypeList } from "../utils/validation";
import { readJSONFile } from "./fileService";

export type LoadTypeListResult = { success: true; typeList: TypeList } | { success: false; error: string };

export async function loadTypeListSafe(file: File): Promise<LoadTypeListResult> {
    try {
        const data = await readJSONFile(file);

        validateTypeList(data);

        return { success: true, typeList: data as TypeList };
    } catch (error) {
        const errorMessage = error instanceof Error ? error.message : "Unbekannter Fehler beim Laden der Type-Liste";

        return {
            success: false,
            error: errorMessage,
        };
    }
}
