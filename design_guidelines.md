# Procedural Map Generator - Design Guidelines

## Design Approach
**Selected System:** Material Design 3
**Justification:** Optimal for interactive tools requiring clear controls, visual feedback, and data-heavy interfaces. Provides excellent component patterns for forms, panels, and dynamic content display.

## Layout Architecture

**Application Structure:**
- Fixed header (64px) with app title and settings toggle
- Left sidebar (320px desktop, drawer on mobile) for parameter controls
- Main canvas area (flexible) for map display and legend
- No hero section - immediate tool access

**Spacing System:**
Use Tailwind units: **4, 8, 12, 16, 24** for consistent rhythm
- Component padding: p-4 to p-6
- Section spacing: gap-8 to gap-12
- Canvas margins: p-8

## Typography

**Font Family:** 
- UI Text: Inter (Google Fonts)
- Map Display: JetBrains Mono (monospaced, clear ASCII rendering)

**Hierarchy:**
- H1 (App Title): text-2xl font-semibold
- H2 (Section Headers): text-lg font-medium
- Body (Labels): text-sm font-normal
- Map Display: text-xs font-mono leading-tight
- Legend: text-sm font-medium

## Component Library

### Control Panel (Left Sidebar)
- Collapsible sections with clear headers
- Slider inputs with live value display
- Dropdown selects for terrain types
- Radio groups for map variants
- Generate button (prominent, primary action)
- Reset parameters button (secondary)

### Map Canvas
- Monospaced ASCII grid with optimal character spacing
- Scrollable container for large maps
- Zoom controls (+ / - buttons)
- Export/Download map button
- Regenerate with same settings button

### Legend Panel
- Fixed position (bottom-right or collapsible side panel)
- Character → meaning pairs in clear grid
- Visual distinction between terrain types
- Toggle to show/hide

### Parameter Controls
**Map Size:** Slider (16x16 to 128x128)
**Terrain Type:** Dropdown (Forest, Desert, Arctic, Volcanic, Ocean)
**Feature Density:** Slider with labels (Sparse/Dense)
**Noise Settings:** Advanced collapsible section (Octaves, Persistence, Lacunarity)

### Action Buttons
- Primary: "Generate Map" - prominent, full-width in control panel
- Secondary: "Export as Text", "Save Settings", "Load Preset"
- Tertiary: "Randomize All", "Reset to Default"

## Responsive Behavior

**Desktop (1024px+):**
- Sidebar visible by default
- Full canvas display
- Legend docked right

**Tablet (768px-1023px):**
- Sidebar toggleable
- Reduced canvas size
- Legend as overlay

**Mobile (<768px):**
- Bottom sheet for controls
- Full-width canvas
- Swipe to access legend

## Map Display Specifications

**ASCII Rendering:**
- Background container with subtle grid pattern
- Monospaced font at 12-14px
- Line-height: 1.2 for optimal density
- Character spacing: tracking-tight
- Preserve whitespace formatting

**Visual Treatment:**
- Contained within card/panel with border
- Subtle shadow for depth
- Scrollbars styled to match theme

## Interaction Patterns

**Real-time Updates:**
- Live preview as sliders adjust (debounced)
- Loading state during generation
- Progress indicator for large maps

**Feedback:**
- Parameter changes show visual confirmation
- Generation success/error messages
- Toast notifications for exports

## No Images Required
This is a functional tool - no hero images or decorative photography needed. Focus on clean, efficient interface.

## Layout Constraints
- Single-page application
- No viewport-filling sections
- Practical spacing based on content
- Grid-based parameter organization (2-column on desktop for form fields)

**Critical:** Prioritize clarity, legibility of ASCII output, and intuitive parameter controls over visual flourishes. The map itself is the centerpiece.