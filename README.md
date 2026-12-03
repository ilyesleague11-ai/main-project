# Museum 2046

Museum 2046 is an immersive, scroll-driven web experience about the fragility of Earth's interconnected systems. It opens with a cinematic 3D Earth; as the visitor scrolls, a fracture forms, the globe separates into two halves, and the story beneath is revealed.

## Experience

The page unfolds as one continuous sequence:

1. **Orbital introduction** — an interactive-feeling 3D Earth, stars, and opening title establish the scene.
2. **Fracture** — the globe cracks and glows, with a brief tremor and the message “A fracture changes everything.”
3. **Reveal** — the two Earth halves move apart to uncover the main page.
4. **Planetary chronicle** — explore three chapters: **Before the Catastrophe**, **During the Catastrophe**, and **After the Catastrophe**.

The main animation is tied to scroll progress. Smooth scrolling is provided by Lenis where supported; visitors who prefer reduced motion get a shorter, gentler sequence and native scrolling. The scene also adapts its rendering detail for mobile devices.

## Built with

- React 19
- Vite
- Three.js with React Three Fiber and Drei
- GSAP and ScrollTrigger
- Lenis
- Tailwind CSS

## Requirements

- Node.js compatible with the installed Vite version
- pnpm
- A modern browser with WebGL enabled for the 3D Earth scene

## Getting started

Install dependencies and start the development server:

```bash
pnpm install
pnpm dev
```

Open the local URL printed by Vite in your terminal.

## Available commands

| Command | Description |
| --- | --- |
| `pnpm dev` | Start the Vite development server with hot module replacement. |
| `pnpm build` | Create the production build in `dist/`. |
| `pnpm preview` | Serve the production build locally for a preview. |
| `pnpm lint` | Run ESLint across the project. |

## Earth textures

The app works without external Earth image assets. It generates procedural maps for the planet's surface, bump, roughness, clouds, and night lights as a fallback.

To supply your own local maps, place the following files in `public/textures/`:

```text
earth_albedo.jpg
earth_bump.jpg
earth_roughness.jpg
earth_clouds.png
earth_night.jpg
```

Each missing map is replaced individually by its generated fallback. Use texture assets that you have permission to distribute.

## Project structure

```text
src/
├── App.jsx                     # Page composition, device settings, and smooth scrolling
├── main.jsx                    # React entry point
├── index.css                   # Tailwind setup and cinematic global styles
├── components/
│   ├── intro/                   # Scroll-driven Earth introduction and reveal
│   ├── scene/                   # Three.js Earth, fracture, atmosphere, and stars
│   ├── website/                 # Hero and Before / During / After chapters
│   └── LoadingOverlay.jsx       # Scene initialization overlay
├── state/scrollState.js         # Shared animation state
└── utils/
    ├── device.js                # Mobile and reduced-motion profile
    ├── earthGeometry.js         # Geometry for the separated globe halves
    └── earthTextures.js         # Local texture loading and procedural fallback
```

## Customization

- Edit the chapter copy and cards in `src/components/website/BeforeSection.jsx`, `DuringSection.jsx`, and `AfterSection.jsx`.
- Change the reveal, fracture, and split timing in `src/components/intro/IntroSection.jsx`.
- Adjust Earth materials, lighting, and geometry in `src/components/scene/` and `src/utils/`.
- Update global styling and Tailwind utilities in `src/index.css` and `tailwind.config.js`.

The display fonts are loaded from Google Fonts in `index.html`, so a network connection is needed to fetch those fonts. The app itself does not require remote Earth texture downloads.
