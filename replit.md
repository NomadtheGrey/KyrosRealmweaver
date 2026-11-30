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
- **Runtime**: Node.js with Express
- **Language**: TypeScript (ESM modules)
- **API Pattern**: RESTful endpoints under /api prefix
- **Build**: esbuild for production bundling with selective dependency inlining

### Data Storage
- **Schema Definition**: Drizzle ORM with Zod validation
- **Current Storage**: In-memory storage (MemStorage class) with Map-based preset management
- **Database Ready**: PostgreSQL configuration exists via drizzle.config.ts for future migration

### Map Generation System
- **Algorithm**: Custom Perlin Noise implementation (client-side, pure JavaScript)
- **Map Levels**: Three tiers - surface, subterranean, and dungeon
- **Tile System**: Each tile contains character, type, elevation, moisture, and passability data
- **Connections**: Maps link between levels via stairs, portals, and cave entrances

### Key Design Patterns
- **Shared Schema**: Types defined once in /shared/schema.ts, consumed by both frontend and backend
- **Component Architecture**: Functional components with hooks, organized by feature (controls, display, navigation)
- **Theme System**: Light/dark mode with CSS custom properties and ThemeProvider context

## External Dependencies

### UI Components
- **Radix UI**: Full primitive set for accessible components (dialogs, menus, sliders, etc.)
- **shadcn/ui**: Pre-styled component layer on Radix primitives
- **Lucide React**: Icon library

### Data & State
- **TanStack React Query**: Async state management and caching
- **Zod**: Runtime schema validation (shared between client/server)
- **Drizzle ORM**: Database toolkit with PostgreSQL dialect configured

### Styling
- **Tailwind CSS**: Utility-first CSS framework
- **class-variance-authority**: Component variant management
- **clsx/tailwind-merge**: Class name utilities

### Fonts
- **Inter**: UI text (Google Fonts)
- **JetBrains Mono**: ASCII map display (monospaced)

### Development
- **Vite**: Development server with HMR
- **tsx**: TypeScript execution for Node.js
- **Replit plugins**: Error overlay, cartographer, dev banner (development only)