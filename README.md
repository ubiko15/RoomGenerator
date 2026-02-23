# Room Generator

A web-based tool for generating and editing detailed room layouts for RPG games. Import building structures from external map generators and create item-filled interior spaces.

## Technologies

- **React 19** with TypeScript
- **Vite** for fast development and building
- **Canvas API** for 2D rendering

## Features Implemented

### ✅ Building Management

- **JSON Import**: Load building structures from JSON files
- **Validation**: Type-safe building data with comprehensive validation
- **Properties Support**: Rectangles, floors, typeId, location, bounds

### ✅ Visualization

- **Canvas Rendering**: 2D visualization of building floor plans
- **Coordinate Transformation**: Automatic scaling and centering
- **Interactive Display**: Shows building boundaries and room rectangles

### ✅ Building Information

- Display rectangle count, floor count, type, and location
- Show building dimensions (width × height)
- Type list loading for metadata management

## Getting Started

### Prerequisites

- Node.js (v18 or higher)
- npm

### Installation

```bash
npm install
```

### Development

```bash
npm run dev
```

Open [http://localhost:5173](http://localhost:5173) in your browser.

### Build for Production

```bash
npm run build
```

## Usage

1. **Load Building**: Click "Gebäude laden" and select a JSON file (e.g., `building1rect.json`)
2. **View Structure**: The building floor plan renders on the canvas
3. **Check Info**: See building metadata below the canvas

### Building JSON Format

```json
{
    "rectangles": [{ "x": 0, "y": 0, "width": 100, "height": 50 }],
    "floors": 3,
    "typeId": "residential",
    "location": "apartment",
    "bounds": {
        "minX": 0,
        "minY": 0,
        "maxX": 100,
        "maxY": 50
    }
}
```

See `building_file_info.md` for detailed format specification.

## Project Structure

```
src/
├── components/
│   ├── buildngUploader.tsx    # Building file upload
│   ├── buildingCanvas.tsx     # Canvas rendering
│   └── typeListUploader.tsx   # Type metadata upload
├── services/
│   ├── buildingLoader.ts      # Building validation & loading
│   ├── fileService.ts         # File reading utilities
│   └── typeListLoader.ts      # Type list validation
├── types/
│   ├── building.ts            # Building interfaces
│   └── typeList.ts            # Type metadata interfaces
├── utils/
│   ├── validation.ts          # Validation helpers
│   └── canvasUtils.ts         # Canvas coordinate transformation
└── App.tsx                    # Main application
```

## Planned Features

- 🔲 **Item Library**: Create and manage furniture/object templates
- 🔲 **Room Subdivision**: Generate walls and manually place doors
- 🔲 **Item Generation**: Automatically place items based on building type
- 🔲 **Multi-floor Navigation**: Switch between building floors
- 🔲 **Interactive Editing**: Drag, resize, and delete items manually
- 🔲 **Export System**: Save modified buildings with all room data

See `raum-generator-spezifikation.md` for complete feature specification.

## Learning Resources

This project includes tutorial files for learning React and TypeScript:

- `tutorial1.md` - Project setup & TypeScript basics
- `tutorial2.md` - Building loading implementation
- `tutorial3.md` - React component conversion
- `tutorial4.md` - Canvas rendering
- `tutorial5.md` - Enhanced building information display

## License

Private project - no license specified.
