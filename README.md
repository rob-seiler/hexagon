# Hexagon Shelf Planner

A visual planning tool for modular hexagon shelves - perfect for planning Tonie figure displays, decorative wall art, or any hexagonal tile arrangement.

## Features

- **Visual hex grid editor** with pan & zoom controls
- **Color planning** with 12 preset colors and custom color picker
- **Shape generators** - Rectangle, Circle, Ring, Triangle, Diamond, Heart, Star, Arc, Rocket, Cloud, L-Shape, T-Shape, Stairs
- **Image import** - Convert any image into a hex pattern with automatic color quantization
- **Assembly order calculation** - Optimized numbering for physical mounting (percolation algorithm)
- **Wall mount markers** - Mark hexagons that need wall mounting hardware
- **Progress tracking** - Mark hexagons as "done" for multi-day build projects
- **Weight calculator** - Enter weight per hexagon to calculate totals by color and overall
- **Project save/load** - Save your designs as JSON files
- **SVG export** - Export your design for printing or sharing
- **Bilingual UI** - German and English interface (auto-detects browser language)

## Demo

[Live Demo](https://rob-seiler.github.io/hexagon/)

## Quick Start

```bash
# Install dependencies
npm install

# Start development server
npm run dev

# Build for production
npm run build

# Preview production build
npm run preview
```

## Usage

### Basic Controls

- **Mouse wheel** - Zoom in/out
- **Click & drag** - Pan the canvas (on empty area)
- **Right-click** on hexagon - Delete it

### Tools

| Tool | Description |
|------|-------------|
| **Add (+)** | Select a hexagon, then click the green circles on edges to add neighbors |
| **Paint** | Click or drag over hexagons to paint them with the selected color |
| **Delete (x)** | Click hexagons to remove them |
| **Wall Mount** | Toggle wall mount marker on hexagons |
| **Done** | Mark hexagons as completed (green checkmark) |

### Shape Generator

1. Select a shape from the shape buttons
2. Adjust size/width/height parameters
3. Click "Generate" to create the shape

### Image Import

1. Click "Choose Image"
2. Adjust resolution (number of hexagons wide)
3. Adjust number of colors for quantization
4. Click "Import"

## Assembly Order Algorithm

The assembly order numbers help you build the physical shelf by indicating which hexagon to mount first. The algorithm uses a **percolation-based approach**:

1. Starts from hexagons marked with wall mounts (or top-left if none marked)
2. Propagates outward, ensuring each new hexagon connects to at least 2 already-placed hexagons
3. This creates a structurally sound build order where each piece is properly supported

This is particularly important for 3D-printed hexagon shelves where proper support during mounting is crucial.

## Tech Stack

- [React 19](https://react.dev/) with TypeScript
- [Vite](https://vite.dev/) for build tooling
- [Zustand](https://zustand-demo.pmnd.rs/) for state management
- SVG rendering with custom hexagon math utilities

## Related

This planner is designed for planning layouts of [Hexagon Shelves for Tonie Figures](https://makerworld.com/de/models/126760-shelf-for-tonie-figures-regal-fur-tonie-figuren) - a 3D printable modular shelf system.

## Project Structure

```
src/
├── components/
│   ├── HexGrid.tsx      # Main canvas with pan/zoom
│   ├── Hexagon.tsx      # Individual hexagon rendering
│   ├── Toolbar.tsx      # Top toolbar with save/load/export
│   ├── ToolSelector.tsx # Tool selection panel
│   ├── ColorPalette.tsx # Color picker
│   ├── ShapeGenerator.tsx # Shape generation controls
│   ├── CanvasSettings.tsx # Background settings
│   └── ImageImport.tsx  # Image to hex converter
├── hooks/
│   └── useHexGrid.ts    # Zustand store for all state
├── i18n/
│   ├── translations.ts  # DE/EN translation strings
│   └── useTranslation.ts # Translation hook
├── utils/
│   └── hexMath.ts       # Hexagon geometry & algorithms
└── types/
    └── index.ts         # TypeScript types
```

## Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add some amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## License

MIT License - see [LICENSE](LICENSE) for details.
