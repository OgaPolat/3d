# Atelier 01 — 3D Memory Gallery

An Oncyber-inspired, browser-based 3D photography museum. Visitors enter a warm architectural gallery, walk as a third-person avatar and discover framed photographs across three connected exhibition rooms.

## Live site

After the first GitHub Pages deployment succeeds:

**https://ogapolat.github.io/3d/**

## Run locally

```bash
npm install
npm run dev
```

Open the local URL printed by Vite.

## Controls

- **W / A / S / D** or arrow keys — walk
- **Shift** — walk faster
- **Click and drag** — rotate the camera
- **Click a framed photograph** — open its story
- **E** — open the nearest photograph when close
- **Esc** — close the artwork viewer
- **Mobile** — use the on-screen joystick to move; drag the scene to look around

## What's included

- Three connected exhibition spaces: the central memory salon, Journeys & Places, and Little Moments
- Third-person procedural human avatar with idle and walking movement
- Wall partitions with walk-through openings and basic collision checks
- Ten framed sample photographs with descriptions
- Warm spot lighting, directional shadows, brass details, room plaques, plants and a small sculpture
- Artwork viewer with a local fallback image when an external photograph fails
- Loading progress for the sample collection and a helpful WebGL support message
- Mobile-aware rendering quality and responsive controls
- GitHub Pages deployment workflow on pushes to `main`

## Replace the sample photographs

The editable sample collection is near the top of `src/App.tsx` in the `artworks` array. Replace the image URL, title, subtitle, description and collection label with your own content.

The sample images are loaded remotely from Unsplash and are not copied into the repository. Unsplash's license permits broad free use subject to its terms: https://unsplash.com/license. For a long-term personal archive, store your own optimized image files in `public/photos/` rather than depending on external image URLs.

## GitHub Pages setup

1. Open the repository's **Settings → Pages**.
2. Under **Build and deployment → Source**, choose **GitHub Actions**.
3. Open the **Actions** tab and check the **Deploy to GitHub Pages** workflow.
4. When the workflow finishes successfully, visit the live site URL above.

Vite is configured with the `/3d/` project-site base path for GitHub Actions builds. Local development continues to use `/`.

## Technology

- React 19 + TypeScript
- Three.js
- Vite 8
- GitHub Actions + GitHub Pages

## Current scope and next steps

This is a static front-end experience. It does not yet have an admin uploader, cloud database, visitor accounts, multiplayer or a production-grade animated GLB avatar. The character is currently built from reusable Three.js geometry. Those features can be added without changing the GitHub Pages hosting model, as long as the gallery content remains static or is served from an external service.
