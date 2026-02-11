import { useState } from "react";
import type { TypeList } from "../types/typeList";
import { loadTypeListSafe } from "../services/typeListLoader";

interface TypeListUploaderProps {
    onTypeListLoaded: (typeList: TypeList) => void;
}

function TypeListUploader({ onTypeListLoaded }: TypeListUploaderProps) {
    const [status, setStatus] = useState<"idle" | "loading" | "success" | "error">("idle");
    const [errorMessage, setErrorMessage] = useState<string | null>(null);
    const [loadedTypeList, setLoadedTypeList] = useState<TypeList | null>(null);

    const handleFileChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];

        if (!file) return;

        setStatus("loading");

        const result = await loadTypeListSafe(file);

        if (result.success) {
            setStatus("success");
            setLoadedTypeList(result.typeList);
            onTypeListLoaded(result.typeList);
        } else {
            setStatus("error");
            setErrorMessage(result.error);
        }
    };

    return (
        <div className="type-list-uploader">
            <label className="upload-label">
                <input type="file" accept=".json" onChange={handleFileChange} disabled={status === "loading"} className="file-input" />
                <span className="upload-button">{status === "loading" ? "Lädt..." : "Gebäude laden"}</span>
            </label>

            {status === "success" && loadedTypeList && <div className="status success">✓ Typliste geladen</div>}

            {status === "error" && <div className="status error">✗ Fehler: {errorMessage}</div>}
        </div>
    );
}
