import { useRef, useEffect } from "react";
import { createCoordinateTransform } from "../utils/canvasUtils";
import type { Building } from "../types/building";

interface BuildingCanvasProps {
    building: Building;
    width: number;
    height: number;
}

export default function BulidingCanvas({ building, width, height }: BuildingCanvasProps) {
    const canvasRef = useRef<HTMLCanvasElement>(null);

    useEffect(() => {
        const canvas = canvasRef.current;

        if (!canvas) return;

        const ctx = canvas.getContext("2d");

        drawBuilding(ctx, building, width, height);
    }, [building, width, height]);

    return (
        <canvas
            ref={canvasRef}
            width={width}
            height={height}
            style={{
                border: "2px solid #333", // Rand für Sichtbarkeit
                display: "block", // Entfernt Standard-Inline-Spacing
                margin: "20px auto", // Zentriert horizontal
            }}></canvas>
    );
}

function drawBuilding(ctx: CanvasRenderingContext2D, buidling: Building, canvasWidth: number, canvasHeight: number) {
    ctx.clearRect(0, 0, canvasWidth, canvasHeight);

    ctx.fillStyle = "#f5f5f5";
    ctx.fillRect(0, 0, canvasWidth, canvasHeight);

    const transform = createCoordinateTransform(
        buidling.bounds,
        canvasWidth,
        canvasHeight,
        20, // Padding: 20px Abstand zum Rand
    );

    buidling.rectangles.forEach((rect, index) => {
        const canvasX = transform.toCanvasX(rect.x);
        const canvasY = transform.toCanvasY(rect.y);
        const canvasWidth = transform.toCanvasX(rect.x + rect.width) - canvasX;
        const canvasHeight = transform.toCanvasY(rect.y + rect.height) - canvasY;

        ctx.strokeStyle = "#1976d2"; // Dunkelblau
        ctx.lineWidth = 2;
        ctx.strokeRect(canvasX, canvasY, canvasWidth, canvasHeight);
    });

    buidling.rectangles.forEach((rect, index) => {
        const canvasX = transform.toCanvasX(rect.x);
        const canvasY = transform.toCanvasY(rect.y);
        const canvasWidth = transform.toCanvasX(rect.x + rect.width) - canvasX;
        const canvasHeight = transform.toCanvasY(rect.y + rect.height) - canvasY;

        ctx.fillStyle = "#e3f2fd";
        ctx.fillRect(canvasX, canvasY, canvasWidth, canvasHeight);

        ctx.fillStyle = "#000";
        ctx.font = "14px Arial";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(`R${index + 1}`, canvasX + canvasWidth / 2, canvasY + canvasHeight / 2);
    });
}
