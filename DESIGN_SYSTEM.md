# Design System — Точка взгляда

meta.contentType: Reference  
Status: Locked for next build pass (Optical Void)

## Concept

**Optical Void** — cosmic luxury without kit sci-fi. The iris is the only light. Graphite gallery wall, pearl type, silver hairlines, cool iris accent. Atmosphere comes from real macro texture, not star stickers.

Tagline direction: «Твоя вселенная — в твоих глазах.»

## Color

| Token | Hex | Use |
|-------|-----|-----|
| `--void` | `#07080A` | Page background |
| `--graphite` | `#16181D` | Elevated planes |
| `--surface` | `#1C1F26` | Soft panels / inputs |
| `--mist` | `#9AA3B2` | Secondary text |
| `--pearl` | `#E8EAEE` | Primary text, solid CTA |
| `--silver` | `#C5CAD3` | Borders, chrome |
| `--iris` | `#7B82B8` | Focus / cool accent |
| `--amber` | `#C48A4A` | Warm note from photos only |

Contrast: pearl on void for body; mist for captions. CTAs: pearl fill + void text, or hairline pearl outline.

## Typography

| Role | Face | Notes |
|------|------|-------|
| Display | Cormorant Garamond | Brand, hero, section titles |
| Body / UI | Manrope | Nav, forms, prices, captions |

Scale (desktop → mobile fluid): display ~clamp(2.5rem, 6vw, 5rem); section ~clamp(1.75rem, 3vw, 2.75rem); body 1rem / 1.6; caption 0.875rem.

Avoid: ALL-CAPS decorative labels, single-word italic accent gimmicks, Inter/Roboto as brand.

## Layout

- Max content width ~1200–1320px for text blocks; media may bleed
- Desktop: asymmetric columns, masonry gallery
- Mobile: one column, full-bleed media, sticky book CTA
- Radius: 0–4px for chrome; large radius only for city pill / avatar chips
- Borders: 1px `silver` at low opacity, not soft grey SaaS shadows

## Components

### Header

Logo mark (real asset) left. Desktop: text nav + city switch + cart + book. Mobile: mark + cart + menu; city switch under header or in menu.

### City switcher

iOS segmented control: Екатеринбург | Тюмень. Active pill slides (`transform`, ~200ms `--ease-out`). Content crossfade in parallel. Manual choice beats geo.

### Buttons

- Primary: pearl fill, void text, `:active` scale(0.97), 100–160ms
- Ghost: hairline border
- Never `transition: all`

### Cards

Default: no cards. Use only when interaction needs a container (cart line, form field group). Prefer list + hairline over identical rounded tiles.

### Gallery

Filters: Продукты → Детские → Семейные → Парные → Индивидуальные → Все (order locked unless client revises). Info slides: separate readable section, not tiny masonry tiles. Lightbox: keyboard, focus trap, swipe next/prev.

### Cart drawer

From right; overlay opacity linked to open state. Content not staggered. Vaul-like curve or Motion spring on release if drag-enabled.

### Forms

Labels visible. Errors specific. Consent checkbox required. Inputs ≥16px on coarse pointers.

## Motion tokens

```css
--ease-out: cubic-bezier(0.23, 1, 0.32, 1);
--ease-in-out: cubic-bezier(0.77, 0, 0.175, 1);
--ease-drawer: cubic-bezier(0.32, 0.72, 0, 1);
```

| Interaction | Duration | Notes |
|-------------|----------|-------|
| Press | 100–160ms | scale 0.97 |
| Switch / dropdown | 150–250ms | ease-out |
| Drawer | 200–500ms | ease-drawer |
| Hero entrance | ≤1s | once per visit |
| Section reveal | ≤500ms | once, opacity + small Y |

Rules: no `scale(0)`; no `ease-in` on UI; no stagger on city switch content; `prefers-reduced-motion` → opacity only; hover motion only on fine pointer.

## Choreography (hero)

| Element | Role | Starts | Duration | Motion |
|---------|------|--------|----------|--------|
| Video/iris | Lead | 0 | ~900ms | opacity + scale 1.04→1 |
| Title | Support | ~120ms | ~600ms | opacity + 12px rise |
| Subtitle | Support | ~200ms | ~500ms | opacity + 8px rise |
| CTA | Support | ~280ms | ~500ms | opacity + 6px rise |
| Stars | Decoration | 0 | continuous | fade only / canvas |
| Scrim | Static | — | — | soft radial, no hard edge |

## Optical marks

Thin concentric rings / reticle lines at low opacity. Use sparingly near hero and section anchors. Never full starfield.

## Writing

Active voice. Sentence case. CTAs say the outcome. Empty states invite action. No filler adjectives. Prefer «Записаться» over «Отправить».

## Anti-patterns (reject on review)

Cream + terracotta AI look · acid neon on black · broadsheet density · SaaS card grids · glassmorphism stacks · glow blobs · middle-dot meta chrome · arrow suffixes on every link · inventing client data
