# Forma Coffee �� Capsule holder configurator

A Next.js App Router, React, TypeScript, Three.js, React Three Fiber and Drei prototype. The 3D asset is a standalone binary glTF (GLB) generated from the concept references and estimated size. No external HDRI or model services required.

## Run locally

Use Node.js 22+ and npm:

```bash
git clone https://github.com/MadarcSport/capsule_holder.git
cd capsule_holder
npm install
npm run dev
```

Open http://localhost:3000. Use the four color swatches, drag to orbit, scroll/pinch to zoom, click a drawer or its corresponding button, and open/close all drawers. Reset view returns the camera to its initial position.

## 3D asset

`public/models/capsule-holder.glb` contains the separate `Drawer_1` through `Drawer_4` nodes, `HolderFinish` material, silver fronts, 40 capsule props and three espresso glasses. The physical concept is approximately 250 �� 105 �� 205 mm, represented at 1 scene unit = 100 mm (rescale on CAD import as needed). The drawer travel is 74 mm along +Z.

To regenerate the GLB with only Python 3 (no additional packages):

```bash
npm run model
```

The model is an illustrative, editable mesh prototype, not engineering CAD or production tooling. Capsule/cup fit, structural stability, rails, draft angles, manufacturing tolerances and final dimensions need physical verification. The glass is a transparent preview material rather than optically simulated glass.

## Structure

- `app/`: responsive product page and styling
- `components/Configurator.tsx`: color and drawer state, controls and product information
- `components/Viewer.tsx`: canvas, GLB loading, material interpolation, camera controls and drawer animations
- `scripts/generate_model.py`: reproducible GLB geometry generator

Run `npm run typecheck` and `npm run build` before deployment. For Vercel, import the repository and choose the default Next.js preset.

