# Atelier 01 — 3D Memory Gallery

A browser-based, Oncyber-inspired first prototype for exploring a personal photography exhibition in a third-person 3D space.

## Run locally

```bash
npm install
npm run dev
```

Open the local URL printed by Vite.

## Controls

- **W / A / S / D** or arrow keys — move
- **Shift** — move faster
- **Click and drag** — rotate the view
- **Click a framed photograph** — open its story
- **E** — interact with the nearest photograph
- **Esc** — close the artwork viewer
- **Mobile** — use the on-screen joystick to move and drag the scene to look around

## What's in this prototype

- One walkable, warmly lit museum room
- Procedural third-person human avatar with idle and walking animation
- Six framed sample photographs with titles and short stories
- Click-to-open artwork viewer
- Desktop keyboard and pointer controls, plus a mobile joystick
- Responsive interface and adaptive renderer pixel ratio
- GitHub Actions build check on pushes and pull requests to `main`

## Replacing the sample photographs

The sample image list is defined near the top of `src/App.tsx` in the `artworks` array. Replace each `image` URL, title, subtitle, description and year with your own photographs and metadata. The first prototype intentionally keeps this content separate from the scene-building code. A later phase can move it into a database and upload flow.

The sample photos load from Unsplash at runtime; they are not copied into this repository. Unsplash permits free use under its license, subject to its terms: https://unsplash.com/license

## Technical notes

- Vite + React + TypeScript
- Three.js WebGL renderer
- Geometry-built museum and procedural placeholder avatar; no external 3D model download required
- No backend, analytics, authentication, multiplayer, gallery editor or production deployment yet

This is a first playable prototype, not a finished museum builder. Multiple rooms, an interchangeable GLB avatar, saved collections, user photo uploads and cloud storage are future development phases.
