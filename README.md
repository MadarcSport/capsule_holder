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

Open http://localhost:3000. Choose a finish in the bottom-left of the 3D viewer. The side panel shows the selected finish. Drag left or right to rotate. Camera distance and tilt stay fixed. Click **Open drawers** in the top-right of the viewer or click any drawer to extend the trays from bottom to top (100%, 75%, 50%, 25%). **Close drawers** reverses the sequence.

## 3D asset

The viewer uses `public/capsuleHolder6.glb`. Choose Metallic gold (default), Midnight Blue, Creamy White or Ruby Red for the housing. The cups stay Creamy White. Drawers 1–4 run bottom to top. Each tray and its contents slide together along local -X, rotated to +Z in the viewer.

To regenerate only the legacy `public/models/capsule-holder.glb` with Python 3:

```bash
npm run model
```

The model is an illustrative, editable mesh prototype, not engineering CAD or production tooling. Capsule/cup fit, structural stability, rails, draft angles, manufacturing tolerances and final dimensions need physical verification.

## Structure

- `app/`: responsive product page and styling
- `components/Configurator.tsx`: color and drawer state, controls and product information
- `components/Viewer.tsx`: canvas, model placement, camera controls, neutral tone mapping and environment lighting from `public/lights/studio2.hdr` at 1.2× intensity for stronger reflections.
- `components/finishes.ts`: shared swatches and PBR settings. Creamy White uses less ambient light to preserve shading and satin highlights. Append new finishes to preserve saved basket indices.
  The 3D viewer blends finishes and lighting over 450 ms, or switches instantly when reduced motion is enabled.
- `public/materials/black-plastic/`: 1024 × 1024 satin-black maps for `top-cover-holed` only. Albedo is sRGB; normal and roughness are linear. The roughness map averages 0.42, so the material multiplier is 1. Specular intensity is 0.2 to soften highlights without dimming the studio lighting.
- `components/CapsuleHolder6.tsx`: gltfjsx component for `public/capsuleHolder6.glb` (no Draco required). `cup13` uses reflective glass with a fixed Creamy White tint. The material's `thickness` controls refraction in local model units, not mesh geometry. `outer_pack` transitions between finishes. All four drawers use drawer 4's dark blue `PBR.2` material for their capsule meshes.
- `scripts/generate_model.py`: reproducible GLB geometry generator

Run `npm run typecheck` and `npm run build` before deployment. For Vercel, import the repository and choose the default Next.js preset.

