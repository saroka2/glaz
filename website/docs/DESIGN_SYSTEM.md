# DESIGN SYSTEM — ТОЧКА ВЗГЛЯДА

## Concept

**Cosmic Luxury × Optical Art × Digital Gallery**  
Глубокий тёмный холст, крупные настоящие радужки, тонкая оптическая геометрия, editorial-типографика. Без звёзд, неона и SaaS-карточек.

## Color

| Token | Hex | Role |
|-------|-----|------|
| `--void` | `#07080A` | Page background |
| `--graphite` | `#16181D` | Elevated surfaces |
| `--mist` | `#9AA3B2` | Secondary text |
| `--pearl` | `#E8EAEE` | Primary text |
| `--silver` | `#C5CAD3` | Hairlines / chrome |
| `--iris` | `#7B82B8` | Accent (cool periwinkle) |
| `--amber` | `#C48A4A` | Warm iris highlight (sparingly) |

## Typography

- **Display:** `Cormorant Garamond` — large headlines, Cyrillic, editorial  
- **UI / Body:** `Manrope` — navigation, body, forms  

Scale: display 64–96 / h2 36–48 / h3 24 / body 16–18 / caption 13  

## Layout

- Max content: 1280px  
- Section padding: clamp(72px, 12vh, 160px)  
- Asymmetric gallery grid (not uniform cards)  
- Hairline dividers instead of card chrome  

## Motion

| Token | Value |
|-------|-------|
| `--ease-out` | `cubic-bezier(0.23, 1, 0.32, 1)` |
| `--ease-in-out` | `cubic-bezier(0.77, 0, 0.175, 1)` |
| Duration UI | 180–280ms |
| Duration hero | 900–1400ms |
| City switch | 320ms parallel opacity/y |

Respect `prefers-reduced-motion`. No stagger on high-frequency UI.

## Components

- **CitySwitcher** — iOS segmented control, pearl track, graphite thumb  
- **Buttons** — pearl fill / ghost hairline; `:active` scale 0.97  
- **Lightbox** — full-bleed, Escape + swipe  
- **Forms** — underline inputs, no heavy boxes  

## Anti-patterns (banned)

Purple SaaS gradients · identical rounded-2xl cards · glassmorphism stacks · starfields · neon glow · fade-up every section · tracked ALL-CAPS eyebrows as decoration
