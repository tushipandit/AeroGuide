---
name: Atmospheric Intelligence
colors:
  surface: '#f8f9ff'
  surface-dim: '#cbdbf5'
  surface-bright: '#f8f9ff'
  surface-container-lowest: '#ffffff'
  surface-container-low: '#eff4ff'
  surface-container: '#e5eeff'
  surface-container-high: '#dce9ff'
  surface-container-highest: '#d3e4fe'
  on-surface: '#0b1c30'
  on-surface-variant: '#3f484c'
  inverse-surface: '#213145'
  inverse-on-surface: '#eaf1ff'
  outline: '#6f787d'
  outline-variant: '#bec8cd'
  surface-tint: '#006781'
  primary: '#005a71'
  on-primary: '#ffffff'
  primary-container: '#0e7490'
  on-primary-container: '#d3f1ff'
  inverse-primary: '#81d1f0'
  secondary: '#006398'
  on-secondary: '#ffffff'
  secondary-container: '#5bb8fe'
  on-secondary-container: '#00476e'
  tertiary: '#355671'
  on-tertiary: '#ffffff'
  tertiary-container: '#4e6e8b'
  on-tertiary-container: '#e0eeff'
  error: '#ba1a1a'
  on-error: '#ffffff'
  error-container: '#ffdad6'
  on-error-container: '#93000a'
  primary-fixed: '#b9eaff'
  primary-fixed-dim: '#81d1f0'
  on-primary-fixed: '#001f29'
  on-primary-fixed-variant: '#004d62'
  secondary-fixed: '#cce5ff'
  secondary-fixed-dim: '#93ccff'
  on-secondary-fixed: '#001d31'
  on-secondary-fixed-variant: '#004b73'
  tertiary-fixed: '#cde5ff'
  tertiary-fixed-dim: '#a9caeb'
  on-tertiary-fixed: '#001d32'
  on-tertiary-fixed-variant: '#294a65'
  background: '#f8f9ff'
  on-background: '#0b1c30'
  surface-variant: '#d3e4fe'
typography:
  headline-xl:
    fontFamily: Plus Jakarta Sans
    fontSize: 44px
    fontWeight: '700'
    lineHeight: 52px
  headline-xl-mobile:
    fontFamily: Plus Jakarta Sans
    fontSize: 32px
    fontWeight: '700'
    lineHeight: 40px
  headline-lg:
    fontFamily: Plus Jakarta Sans
    fontSize: 32px
    fontWeight: '600'
    lineHeight: 40px
  headline-lg-mobile:
    fontFamily: Plus Jakarta Sans
    fontSize: 26px
    fontWeight: '600'
    lineHeight: 34px
  headline-md:
    fontFamily: Plus Jakarta Sans
    fontSize: 22px
    fontWeight: '600'
    lineHeight: 28px
  body-lg:
    fontFamily: Inter
    fontSize: 18px
    fontWeight: '400'
    lineHeight: 28px
  body-md:
    fontFamily: Inter
    fontSize: 15px
    fontWeight: '400'
    lineHeight: 22px
  body-sm:
    fontFamily: Inter
    fontSize: 13px
    fontWeight: '400'
    lineHeight: 18px
  label-lg:
    fontFamily: Inter
    fontSize: 14px
    fontWeight: '600'
    lineHeight: 20px
  label-md:
    fontFamily: Inter
    fontSize: 12px
    fontWeight: '500'
    lineHeight: 16px
  label-sm:
    fontFamily: Inter
    fontSize: 11px
    fontWeight: '600'
    lineHeight: 14px
  data-metric:
    fontFamily: Plus Jakarta Sans
    fontSize: 56px
    fontWeight: '800'
    lineHeight: 60px
rounded:
  sm: 0.25rem
  DEFAULT: 0.5rem
  md: 0.75rem
  lg: 1rem
  xl: 1.5rem
  full: 9999px
spacing:
  gutter: 1.25rem
  gutter-mobile: 0.75rem
  margin: 2rem
  margin-mobile: 1rem
  space-xs: 0.25rem
  space-sm: 0.5rem
  space-md: 1rem
  space-lg: 1.5rem
  space-xl: 2.5rem
---

## Brand & Style

The design system projects a clean, scientific, and deeply reliable environmental aura. AeroGuide merges atmospheric physics and real-time telemetry with actionable personal health stewardship. The visual tone is precise yet organic, evocative of pure high-altitude air and crystalline observational clarity.

### Aesthetic Direction: Modern Atmospheric Glass & Clinical Precision
Drawing upon high-end scientific instrumentation and airy Nordic minimalism:
- **Atmospheric Layering:** Soft translucent layers and muted frosted-glass backdrops reflect atmospheric density, particulate filtering, and dynamic environmental shifts without compromising visual clarity or processing performance.
- **Scientific Credibility:** High legibility, crisp structural dividing lines, micro-data telemetry chips, and structured "What / How / Why" insight modules.
- **Clarity Over Clutter:** Generous negative space balances information-dense geospatial readings, wind vector maps, and pollutant breakdown cards.

## Colors

The color architecture communicates environmental clarity and immediate status awareness. The foundation uses crisp sky cyans and deep oceanic teals, anchored by a globally standardized AQI chromatic spectrum.

### Functional Palette Roles
- **Primary (`#0E7490` - Deep Sky Cyan):** Core actions, primary brand highlights, and verified sensor badges.
- **Secondary (`#0284C7` - Atmospheric Azure):** Active interactive states, links, atmospheric charts, and progress vectors.
- **Tertiary (`#082F49` - Stratospheric Navy):** High-contrast headlines, deep panel backgrounds, and terminal data anchors.
- **Neutral (`#64748B` - Slate Mist):** Neutral balance for body text, structural dividers, and secondary telemetry metadata.

### Environmental AQI Metric Hierarchy
Specific semantic tokens govern real-time hazard classification across telemetry widgets:
- **Good (0–50):** `#10B981` (Emerald Green)
- **Moderate (51–100):** `#F59E0B` (Amber Amber)
- **Unhealthy for Sensitive Groups (101–150):** `#F97316` (Warm Tangerine)
- **Unhealthy / Severe (151–200):** `#E11D48` (Rose Crimson)
- **Hazardous (201+):** `#7E22CE` (Deep Atmospheric Purple)

### Surface & Atmosphere
- **Base Canvas:** `#F8FAFC` (Clean Ice Slate) providing high-luminance background contrast.
- **Surface Elevation:** `#FFFFFF` with 80% to 95% opacity when combined with backdrop-blur.

## Typography

Typography balances structural authority with effortless legibility across dense scalar data.

- **Primary Display & Headings:** `Plus Jakarta Sans` provides geometric modernity and crisp, welcoming humanist nuances. It frames metric displays, dashboard titling, and top-level card summaries.
- **Body & Data Readouts:** `Inter` handles operational guidance, clinical descriptions, telemetry listings, and localized advisories with neutral clarity and tall x-height.
- **Metric Presentation:** AQI scores, particulate values (PM2.5, PM10, O3, NO2), and percentage differentials utilize the `data-metric` level paired with tabular figures (`tnum`) to eliminate spatial shifting during real-time streaming updates.

## Layout & Spacing

The layout operates on an 8-point baseline grid paired with an adaptable multi-column canvas.

### Layout Mechanics
- **Desktop (1200px+):** 12-column fluid grid with `2rem` outer page margins and `1.25rem` gutters. Accommodates multi-pane sensor streaming, telemetry maps, and real-time guidance sidebars.
- **Tablet (768px - 1199px):** 8-column layout with `1.5rem` margins and `1rem` gutters. Secondary telemetry panes wrap beneath the primary map and AQI scoreboards.
- **Mobile (<768px):** 4-column layout with `1rem` margins and `0.75rem` gutters. Cards snap to full viewport width minus gutter allowances; horizontal scroll snap is utilized for multi-metric chip sets.

### Internal Spacing Rhythm
- Compact internal data clusters (e.g., pollutant tags, sensor timestamps) strictly apply `space-xs` and `space-sm`.
- Card paddings and modular insight groupings leverage `space-md` on mobile and scale to `space-lg` on desktop platforms.

## Elevation & Depth

Visual depth mirrors atmospheric layers: light, clean, and stratified without heavy drop shadows.

### Atmospheric Glassmorphism
- **Telemetry Live Glass:** Cards containing active telemetry metrics use `rgba(255, 255, 255, 0.75)` with a `16px` backdrop filter blur and an ultra-subtle border stroke (`rgba(255, 255, 255, 0.6)` or `rgba(14, 116, 144, 0.12)`).
- **Depth Stratification:**
  - **Level 0 (Canvas):** Flat `#F8FAFC` base.
  - **Level 1 (Standard Containers):** Pure `#FFFFFF` surface with low-opacity structural border (`#E2E8F0`, 1px solid) and an ambient shadow: `0 2px 8px -2px rgba(8, 47, 73, 0.04)`.
  - **Level 2 (Hover & Live Monitoring):** Glass overlay with `0 8px 24px -4px rgba(8, 47, 73, 0.08)`.
  - **Level 3 (Modals & Flyouts):** Dynamic air-layer elevation, `0 20px 32px -8px rgba(8, 47, 73, 0.12)`.

## Shapes

The geometric signature uses unified medium-radius rounding to combine clinical poise with approachable, organic softness.

- **Base Components (0.5rem / 8px):** Input boxes, structured data table rows, alert banners, and telemetry sub-cells.
- **Containers & Insight Panels (`rounded-lg` - 1rem / 16px):** Primary telemetry cards, "What/How/Why" insight modules, map overlays, and modal dialogues.
- **Interactive Badges & Status Indicators (`rounded-xl` / Full Pill):** AQI status tags, live sensor markers, filter chips, and primary floating call-to-action buttons.

## Components

### Buttons & Quick Actions
- **Primary:** Solid `#0E7490` background, pure white bold text, rounded-lg or pill, featuring subtle focus halos (`rgba(2, 132, 199, 0.35)`).
- **Secondary Atmospheric:** Frosted surface with `1px` subtle outline in `#0E7490`, inheriting interactive hover transitions to sky azure.
- **Tertiary / Utility:** Ghost buttons with muted slate typography (`#64748B`), shifting to deep teal (`#082F49`) on hover.

### Structured "What / How / Why" Card Containers
- **Container Structure:** Segmented into three distinct vertical or horizontal phases demarcated by thin micro-dividers (`#F1F5F9`).
- **What (The Diagnostic):** Large status indicator paired with real-time numeric reading (e.g., "AQI 42 - Clean Mountain Baseline").
- **How (The Mechanism):** Concise data telemetry illustrating wind shear, local emissions, or humidity traps.
- **Why (The Recommendation):** High-readability guidance module with an action-oriented icon (e.g., "Optimal window for natural ventilation until 14:00").

### Telemetry Chips & Status Pills
- Compact, fully rounded pill shapes (`height: 24px` to `28px`).
- Features a vibrant status beacon dot (4px circle) utilizing the AQI semantic color scale with dynamic soft pulsing for active live-feed monitoring.
- Backgrounds use a 10% tint of their respective status hue with fully saturated contrasting label text.

### Form Inputs & Telemetry Selectors
- Background: `#FFFFFF` or `rgba(255, 255, 255, 0.8)`.
- Border: `1px solid #CBD5E1`, transitioning to `#0E7490` on focus with an atmospheric ring shadow.
- Floating metric units (e.g., `µg/m³`, `ppm`) locked in muted slate within the input suffix area.

### Checkboxes, Radios, and Toggles
- Selection elements adopt circular/rounded geometries with solid `#0E7490` fills and crisp white vector checkmarks when active.
- Unchecked states use a clean `1.5px` border in `#94A3B8`.