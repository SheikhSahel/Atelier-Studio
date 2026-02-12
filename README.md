# 3D Product Showcase

A Vite + React + TypeScript experience featuring React Three Fiber, Drei, and Tailwind for a studio-grade product viewer.

## Features
- Interactive 3D product canvas with orbit controls and auto-rotation
- Theme switcher for light and dark presentation modes
- Guided feature tour, annotations, and exploded view toggle
- Comparison mode for side-by-side viewing
- Product detail panel with curated specs

## Getting Started
```bash
npm install
npm run dev
```

## Build
```bash
npm run build
npm run preview
```

## Notes
- The 3D products are procedural shapes that act as placeholders. Drop GLB files into `public/models` and toggle `GLTF Models` in the UI once assets are ready.
- Expected model filenames:
	- speaker-high.glb / speaker-mid.glb / speaker-low.glb
	- watch-high.glb / watch-mid.glb / watch-low.glb
	- bottle-high.glb / bottle-mid.glb / bottle-low.glb
- Add brand fonts to `public/fonts`:
	- AtelierSans-Regular.woff2
	- AtelierSans-Semibold.woff2
