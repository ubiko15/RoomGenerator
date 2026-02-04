import { useState } from "react";
import type { Building } from "../types/building";
import { loadBuildingSafe } from "../services/buildingLoader";

interface BuildingUploaderProps {
    onBuildingLoaded: (building: Building) => void;
}

export default function BuildingUploader({ onBuildingLoaded }: BuildingUploaderProps) {
    const [status, setStatus] = useState<"idle" | "loading" | "success" | "error">("idle");
    const [errorMessage, setErrorMessage] = useState<string>("");
    const [loadedBuilding, setLoadedBuilding] = useState<Building | null>(null);

    const handleFileChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];

        if (!file) return;

        setStatus("loading");

        const result = await loadBuildingSafe(file);

        if (result.success) {
            setStatus("success");
            setLoadedBuilding(result.building);
            onBuildingLoaded(result.building);
        } else {
            setStatus("error");
            setErrorMessage(result.error);
        }
    };

    return (
        <div className="building-uploader">
            <label className="upload-label">
                <input type="file" accept=".json" onChange={handleFileChange} disabled={status === "loading"} className="file-input" />
                <span className="upload-button">{status === "loading" ? "Lädt..." : "Gebäude laden"}</span>
            </label>

            {status === "success" && loadedBuilding && <div className="status success">✓ Gebäude geladen ({loadedBuilding.floors} Stockwerke)</div>}

            {status === "error" && <div className="status error">✗ Fehler: {errorMessage}</div>}
        </div>
    );
}
