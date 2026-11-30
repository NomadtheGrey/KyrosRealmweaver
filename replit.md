# Procedural Map Generator

## Overview

A procedural terrain map generator that creates ASCII-based maps using Perlin Noise algorithms. Users can customize parameters like map dimensions, terrain type (island, continent, archipelago, volcanic, arctic), and feature density to generate multi-level maps including surface terrain, subterranean caves, and dungeon systems. The application displays generated maps with colored ASCII characters and provides tools for navigation between map levels, preset management, and map export.

## Recent Changes
- Implemented complete Perlin Noise map generation with three map levels (surface, subterranean, dungeon)
- Added map parameter controls with sliders and selects for customization
- Created ASCII map display with zoom controls and colored terrain characters
- Added level navigation to switch between surface, caves, and dungeons
- Implemented preset system for saving and loading map configurations
- Added dark mode support with theme toggle
- Created legend panel showing terrain symbol meanings
- Added export functionality to save maps as text files
- Converted from Replit/Express to Cloudflare Workers (2026-11-30): the Express server is gone; the Worker serves the built client as static assets plus a small /api/presets API backed by KV. No database, no login, no secrets.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: React 18 with TypeScript
- **Routing**: Wouter (lightweight React router)
- **State Management**: TanStack React Query for server state, React useState for local UI state
- **Styling**: Tailwind CSS with shadcn/ui component library (New York style variant)
- **Build Tool**: Vite with path aliases (@/ for client/src, @shared/ for shared types)

### Backend Architecture
- **Runtime**: Cloudflare Workers (worker/index.ts)
- **Language**: TypeScript
- **API Pattern**: RESTful endpoints under /api prefix — GET/POST/DELETE /api/presets only
- **Build**: plain `vite build`; `wrangler deploy` ships the Worker + static assets

### Data Storage
- **Presets**: one JSON document (key "presets") in the `kyrosrealmweaver-presets` KV namespace — a list of { id, name, parameters }. The three built-in presets (Classic Island, Volcanic Wasteland, Frozen Tundra) ship in worker/index.ts as the fallback when KV is empty.
- **Old behaviour fixed by the move**: on Replit, user presets lived only in server memory (MemStorage) and evaporated on every restart/deploy. In KV they persist.
- **Validation**: worker/index.ts hand-checks the same bounds as shared/schema.ts mapParametersSchema (width/height 16–128, terrainType enum, featureDensity enum, octaves 1–8, persistence 0.1–1, lacunarity 1–4, name 1–50 chars) without a zod dependency.

### Map Generation System
- **Algorithm**: Custom Perlin Noise implementation (client-side, pure JavaScript)
- **Map Levels**: Three tiers - surface, subterranean, and dungeon
- **Tile System**: Each tile contains character, type, elevation, moisture, and passability data
- **Connections**: Maps link between levels via stairs, portals, and cave entrances

### Key Design Patterns
- **Shared Schema**: Types defined once in /shared/schema.ts, consumed by the frontend (type-only imports) and mirrored by the Worker's hand-rolled validation
- **Component Architecture**: Functional components with hooks, organized by feature (controls, display, navigation)
- **Theme System**: Light/dark mode with CSS custom properties and ThemeProvider context

## External Dependencies

### UI Components
- **Radix UI**: Full primitive set for accessible components (dialogs, menus, sliders, etc.)
- **shadcn/ui**: Pre-styled component layer on Radix primitives
- **Lucide React**: Icon library

### Data & State
- **TanStack React Query**: Async state management and caching
- **Zod**: Runtime schema validation (shared types; the Worker validates by hand)

### Styling
- **Tailwind CSS**: Utility-first CSS framework
- **class-variance-authority**: Component variant management
- **clsx/tailwind-merge**: Class name utilities

### Fonts
- **Inter**: UI text (Google Fonts)
- **JetBrains Mono**: ASCII map display (monospaced)

### Development
- **Vite**: Build tool (`npm run build`); `npm run dev` is `wrangler dev`
- **Wrangler**: Local dev server + deploys (`wrangler deploy`); the Workers Builds trigger is wired in the Cloudflare dashboard, main branch only
