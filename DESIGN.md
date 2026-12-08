# Caliber design: "Blue hour"

Premium and cinematic. Applies to the student app; `/rais` keeps its own look.

## Colour (tokens in `src/index.css`)

| Role | Dark (default) | Light |
|---|---|---|
| Ground `--c-bg` | `#070b1f` | `#f4f5fb` |
| Surface | `#0e1433` | `#ffffff` |
| Ink | `#f5f3ee` | `#0a0f2e` |
| Accent | `#ffb548` lit-window amber | `#2f3fd0` ultramarine |

Feature fields use a solid ultramarine `#2436b8` with white text.

## Type

Archivo for display, with the wide cut (`.title-card`, `font-stretch: 122%`) for titles and large numbers. Inter for body and controls.

## Shape

Pill buttons, 1.25 to 1.75rem corners on large surfaces. Canvas width 1320px.

## Layout

App: top navigation, large page title, content on the wide canvas. Lead with the one thing the student should read or do.

Inner screens share `src/components/ui/`: `PageHeader` (title, description, actions), `StatRow` (large figures split by hairlines) and `Tabs` (underlined, sliding marker). Separate sections with hairlines rather than nesting cards.

## Imagery

- Campus photos live in `src/data/campusPhotos.ts` with their credits; the landing footer lists them. Never show one campus for another.
- Student scenes in `src/assets/scenes/` are AI-generated, blue hour with amber light. Never present them as real students.
- `PhotoBanner` carries screen titles; Settings stays plain.

## Motion

Library: `motion/react`, ease `[0.16, 1, 0.3, 1]`. `MotionConfig reducedMotion="user"` wraps the student app.

- Landing: hero camera push, pinned caliper "reading" scene, name drift, stacking journey sheets.
- App: short screen transition, sliding nav marker, score count-up.
- Scroll scenes need a static reduced-motion form.

## Rules

- No eyebrow labels above headings.
- The caliper scale is the measuring motif; do not replace it with rings or glow bars.
- Sample data stays labelled as a sample.
