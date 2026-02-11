import { useState } from "react";
import type { Building } from "./types/building";
import BuildingUploader from "./components/buildngUploader";
import "./App.css";
import BulidingCanvas from "./components/buildingCanvas";

function App() {
    const [currentBuilding, setCurrentBuilding] = useState<Building | null>(null);

    const handleBuildingLoaded = (building: Building) => {
        setCurrentBuilding(building);
    };
    const canvasWidth = 800;
    const canvasHeight = 600;

    return (
        <div className="app">
            <h1>Raum Generator</h1>

            <BuildingUploader onBuildingLoaded={handleBuildingLoaded} />

            {currentBuilding && <BulidingCanvas building={currentBuilding} width={canvasWidth} height={canvasHeight}></BulidingCanvas>}

            {currentBuilding && <BuildingInfo building={currentBuilding} />}
        </div>
    );
}

function BuildingInfo({ building }: { building: Building }) {
    return (
        <div className="building-info">
            <h2>Geladenes Gebäude</h2>
            <ul>
                <li>Rechtecke: {building.rectangles.length}</li>
                <li>Stockwerke: {building.floors}</li>
                <li>Typ: {building.typeId ?? "Kein Typ"}</li>
                <li>Ort: {building.location ?? "Nicht angegeben"}</li>
            </ul>
        </div>
    );
}

export default App;
