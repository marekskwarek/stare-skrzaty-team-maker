---
name: "Stare Skrzaty — Matchday Manager Design System"
description: "Editorial football & Premier League-inspired dual-mode design system with Dark Mode as flagship, electric pitch-lime accents, prestige gold MVP highlights, and tabular-nums precision."
---

## Overview

**Stare Skrzaty — Matchday Manager** embodies a modern sports magazine and Premier League broadcast aesthetic ("nowoczesny magazyn sportowy"). Built for amateur football organizers, captains, and regulars, the interface balances high-energy matchday drama with crisp, scannable tabular precision.

- **Brand Personality:** Confident, athletic, editorial, and structured — like a live broadcast graphics package paired with an analytical scouting dossier.
- **Target Audience:** Amateur football organizers and squad members checking matchday lineups, balanced team draws, player ratings, and seasonal leaderboards on both desktop and pitchside mobile.
- **Theme Polarity:** **Dark Mode** (`html.dark`) is the flagship experience, pairing deep stadium-night slate surfaces (`#0B1326`, `#131B2E`) with electric pitch-lime (`#9EE939`) and prestige gold (`#FFB95F`). **Light Mode** provides a clean, high-contrast daylight equivalent (`#FAF8FF`, `#FFFFFF`) with deep turf green (`#416900`) and warm amber gold (`#855300`).

## Colors

The color system separates mode-adaptive surface/text roles (`light:` and `dark:`) from shared semantic status accents. Every foreground/background pair meets WCAG AA contrast (>= 4.5:1 for body text, >= 3:1 for large display & UI shapes).

- **Primary (Pitch Lime / Turf Green):** Drives primary CTAs ("Losuj drużyny"), active navigation states, and win/balance indicators.
- **Secondary / Prestige Gold:** Reserved exclusively for MVP awards, #1 leaderboard rankings, and golden boot highlights.
- **Success / Danger / Info / Warning:** Strictly semantic — used for match wins, losses/destructive actions, position badges, and skill tiers.
- **Chart.js Theme Palette:**
  - Dark Mode: Bar `#9EE939`, Fill `rgba(158, 233, 57, 0.20)`, Grid `rgba(218, 226, 253, 0.08)`, Axis Tick `#8B947D`, Tooltip Surface `#171F33`.
  - Light Mode: Bar `#416900`, Fill `rgba(65, 105, 0, 0.16)`, Grid `rgba(19, 27, 46, 0.08)`, Axis Tick `#727A64`, Tooltip Surface `#FFFFFF`.

```yaml
colors:
  success: "#22C55E"
  on-success: "#052E16"
  warning: "#F59E0B"
  on-warning: "#451A03"
  info: "#38BDF8"
  on-info: "#082F49"
  prestige-gold: "#F59E0B"
  on-prestige-gold: "#2A1700"
  pitch-lime: "#84CC16"
  on-pitch-lime: "#102000"
  light:
    primary: "#416900"
    on-primary: "#FFFFFF"
    primary-container: "#84CC16"
    on-primary-container: "#1F3700"
    secondary: "#855300"
    on-secondary: "#FFFFFF"
    secondary-container: "#FFDDB8"
    on-secondary-container: "#472A00"
    tertiary: "#0369A1"
    on-tertiary: "#FFFFFF"
    tertiary-container: "#E0F2FE"
    on-tertiary-container: "#0C4A6E"
    error: "#BA1A1A"
    on-error: "#FFFFFF"
    error-container: "#FFDAD6"
    on-error-container: "#93000A"
    background: "#FAF8FF"
    on-background: "#131B2E"
    surface: "#FAF8FF"
    surface-dim: "#EAEDFF"
    surface-bright: "#FFFFFF"
    surface-container-lowest: "#FFFFFF"
    surface-container-low: "#F2F3FF"
    surface-container: "#EAEDFF"
    surface-container-high: "#E2E7FF"
    surface-container-highest: "#DAE2FD"
    on-surface: "#131B2E"
    on-surface-variant: "#424936"
    outline: "#727A64"
    outline-variant: "#C1CAB0"
  dark:
    primary: "#9EE939"
    on-primary: "#1F3700"
    primary-container: "#84CC16"
    on-primary-container: "#102000"
    secondary: "#FFB95F"
    on-secondary: "#472A00"
    secondary-container: "#653E00"
    on-secondary-container: "#FFDDB8"
    tertiary: "#38BDF8"
    on-tertiary: "#082F49"
    tertiary-container: "#0C4A6E"
    on-tertiary-container: "#E0F2FE"
    error: "#FFB4AB"
    on-error: "#690005"
    error-container: "#93000A"
    on-error-container: "#FFDAD6"
    background: "#0B1326"
    on-background: "#DAE2FD"
    surface: "#0B1326"
    surface-dim: "#060E20"
    surface-bright: "#31394D"
    surface-container-lowest: "#060E20"
    surface-container-low: "#131B2E"
    surface-container: "#171F33"
    surface-container-high: "#222A3D"
    surface-container-highest: "#2D3449"
    on-surface: "#DAE2FD"
    on-surface-variant: "#C1CAB0"
    outline: "#8B947D"
    outline-variant: "#424936"
```

## Typography

A strict two-family Google Fonts pairing with full Polish diacritics (`latin-ext`) support:

- **Display / Headings (`Sofia Sans Condensed`):** Tight, athletic condensed grotesque inspired by Premier League broadcast scoreboards and editorial magazine covers.
- **Body / UI (`Instrument Sans`):** Crisp neo-grotesque for tables, forms, navigation, and dense matchday stats.
- **Tabular Numerals:** ALL numbers, match scores, skill ratings (`1–10`), dates, and percentages MUST apply `tabular-nums` (`font-variant-numeric: tabular-nums`).

Icons: lucide

```yaml
typography:
  display-lg:
    fontFamily: "Sofia Sans Condensed"
    fontSize: 48px
    fontWeight: 800
    lineHeight: 52px
    letterSpacing: -0.5px
  display-lg-mobile:
    fontFamily: "Sofia Sans Condensed"
    fontSize: 32px
    fontWeight: 800
    lineHeight: 36px
    letterSpacing: -0.25px
  display-md:
    fontFamily: "Sofia Sans Condensed"
    fontSize: 36px
    fontWeight: 800
    lineHeight: 40px
    letterSpacing: -0.25px
  display-md-mobile:
    fontFamily: "Sofia Sans Condensed"
    fontSize: 28px
    fontWeight: 800
    lineHeight: 32px
    letterSpacing: 0px
  headline-lg:
    fontFamily: "Sofia Sans Condensed"
    fontSize: 28px
    fontWeight: 700
    lineHeight: 34px
    letterSpacing: -0.2px
  headline-md:
    fontFamily: "Sofia Sans Condensed"
    fontSize: 22px
    fontWeight: 700
    lineHeight: 28px
    letterSpacing: 0px
  title-lg:
    fontFamily: "Instrument Sans"
    fontSize: 18px
    fontWeight: 600
    lineHeight: 24px
    letterSpacing: 0px
  title-md:
    fontFamily: "Instrument Sans"
    fontSize: 15px
    fontWeight: 600
    lineHeight: 20px
    letterSpacing: 0px
  body-md:
    fontFamily: "Instrument Sans"
    fontSize: 14px
    fontWeight: 400
    lineHeight: 20px
    letterSpacing: 0px
  body-sm:
    fontFamily: "Instrument Sans"
    fontSize: 12px
    fontWeight: 400
    lineHeight: 16px
    letterSpacing: 0.1px
  label-lg:
    fontFamily: "Instrument Sans"
    fontSize: 14px
    fontWeight: 600
    lineHeight: 20px
    letterSpacing: 0.1px
  label-md:
    fontFamily: "Instrument Sans"
    fontSize: 12px
    fontWeight: 600
    lineHeight: 16px
    letterSpacing: 0.4px
  label-sm:
    fontFamily: "Instrument Sans"
    fontSize: 11px
    fontWeight: 700
    lineHeight: 14px
    letterSpacing: 0.6px
```

## Layout & Spacing

- **Desktop (1440px):** Fixed left sidebar (`260px`) housing the `/logo.png` crest, 9 Polish navigation sections, and an active season summary widget. Main content area uses a fluid 12-column CSS Grid (`gap: 24px`, outer padding `32px`, max content width `1280px`).
- **Mobile (390px):** Zero horizontal page overflow (`overflow-x-hidden` on root). Sticky top bar with crest, active page title, theme toggle, and hamburger trigger for slide-over drawer, paired with a compact bottom quick-nav bar for top destinations. All interactive buttons and inputs enforce `min-h-[44px]` touch targets. Tables wrap in `overflow-x-auto`.
- **Spacing Scale:** Strict 4px/8px grid.

```yaml
spacing:
  gutter-xs: 4px
  gutter-sm: 8px
  gutter-md: 16px
  gutter-lg: 24px
  gutter-xl: 32px
  section: 32px
  page-margin: 24px
```

## Elevation & Depth

Hierarchy relies on **tonal surface layering** (`surface` → `surface-container-low` → `surface-container` → `surface-container-high`) combined with crisp `1px` `outline-variant` hairline borders. Heavy drop shadows are avoided in Dark Mode to prevent halation; Light Mode uses subtle tinted ambient elevation on floating modals and primary cards.

## Shapes

Athletic, precision-cut geometry: cards use `12px` (`md`), buttons and inputs use `8px` (`DEFAULT`), badges and pills use `9999px` (`full`) or `6px` (`sm`) for position tags.

```yaml
rounded:
  sm: 6px
  DEFAULT: 8px
  md: 12px
  lg: 16px
  xl: 24px
  full: 9999px
```

## Motion & Micro-interaction

Snappy, broadcast-grade transitions: button hover/active states settle in `120ms`, drawers and modals enter in `220ms` with smooth deceleration. Only `transform`, `opacity`, and `color` properties animate.

```yaml
motion:
  state-change:
    duration: 120ms
    delay: 0ms
    timingFunction: ease-out
  surface-enter:
    duration: 220ms
    delay: 0ms
    timingFunction: cubic-bezier(0.2, 0, 0, 1)
  surface-exit:
    duration: 150ms
    delay: 0ms
    timingFunction: cubic-bezier(0.3, 0, 1, 1)
```

## Voice & Content Strategy

- **Language:** 100% Polish UI copy ("Stare Skrzaty — Matchday Manager").
- **Tone:** Direct, energetic, football-authentic, and concise. Avoid corporate filler.
- **Terminology:** Consistent Polish football terms: *Zawodnicy* (Players), *Mecze* (Matches), *Bramki / Gole* (Goals), *Asysty* (Assists), *MVP*, *Losowanie drużyn* (Team Draw), *Boiska* (Venues/Pitches), *Sezony* (Seasons).
- **Formatting:** All scores (`4 : 6`), dates (`12.12.2026`), percentages (`94%`), and ratings (`8/10`) use `tabular-nums`.

## Components

Component implementations live as individual HTML sticker sheet files in
`components/`. Each file contains the canonical, styled HTML components with
`<!-- COMPONENT: name -->` comment markers. Read each file before use.

- **Badge** → `@components/badge.html` — `badge-numeric`, `badge-dot`
- **Button** → `@components/button.html` — `button-primary`, `button-icon`, `button-with-icon`
- **Card** → `@components/card.html` — `card-elevated`, `card-action`, `card-interactive`, `card-interactive-2`
- **Input Field** → `@components/input-field.html` — `input-field-text`, `input-field-icon`
- **Table** → `@components/table.html` — `table-standard`, `table-interactive`, `table-selectable`
## Brand Crest & Logo (Mandatory)

- **Official Club Crest:** ALWAYS use the existing official crest image at `/logo.png` (public URL: `https://stare-skrzaty-team-mp.web.app/logo.png`).
- **Rule:** Never replace, redraw, or invent an alternative crest or generic soccer icon.
- **Styling:** Render with `object-contain rounded-xl ring-1 ring-sky-400/25 shadow-lg shadow-blue-950/50`.
  - Sidebar default: `w-12 h-12` next to `STARE SKRZATY` (`Sofia Sans Condensed` / uppercase bold) and subtitle `MATCHDAY MANAGER`.
  - Mobile topbar / compact: `w-9 h-9`.
  - Loading screen / PWA install card: `w-16 h-16` to `w-24 h-24`.
