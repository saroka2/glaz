# MASTER PROMPT — ТОЧКА ВЗГЛЯДА

meta.contentType: Reference  
Audience: next development agent / design engineer  
Goal: refine and complete the commercial one-page site without inventing client data

## TL;DR

Build and refine a single one-page site for the iris macro studio **Точка взгляда** (Yekaterinburg + Tyumen). Visual language: Cosmic Luxury × Optical Art × Digital Gallery. Use only the real logo and photos from this repo. One URL, iOS city switcher, dual Desktop/Mobile compositions, Google Sheets CMS, application booking (not instant book). Do not invent prices, addresses, phones, maps, or reviews.

---

## 0. Audit of current repo (do not ignore)

The project is **not empty**. A working Next.js shell already exists under `website/`.

### What already exists

| Area | Status |
|------|--------|
| Stack | Next.js App Router, TypeScript, Tailwind 4, GSAP, Motion |
| Dual landings | `DesktopLanding` / `MobileLanding` via `useViewportMode` |
| City switch | `CityContext` + iOS-style `CitySwitcher` + soft geo prompt |
| Hero | Dual-video crossfade loop, soft vignette, rising stars, entrance timeline |
| Gallery | Filters, masonry/desktop + grid/mobile, lightbox, swipe |
| Info slides | Large `InfoHighlights` for baked-in text images |
| Services + cart | Multi-select cart (`CartContext` + drawer), booking form wired |
| CMS | `admin/Точка_взгляда_CMS.xlsx`, mock data, sheets adapter stub |
| Brand assets | Logo board crops + 40 eyes in `public/images/eyes/` |
| Honesty | Most prices `null`; addresses/phones placeholders; outbound off |

### Gaps vs this brief (priority)

1. Confirm/correct product catalog against client-approved `is_active` list (no invented SKUs as “available”)
2. Remove or null any unverified prices (example: `950` on 3D sticker until confirmed)
3. Fill city sheets with real contacts, maps, 2ГИС widgets
4. Separate city price lists in live CMS (not shared mock)
5. Tighten dual compositions so Mobile is not a shrunk Desktop
6. Gallery categories: photo macros vs products vs info (info stays out of masonry)
7. Cart UX polish: drawer gesture, a11y, reduced motion
8. Email notifications on status change (confirm / cancel once)
9. Vector logo mark (SVG) for sharp chrome at any size
10. Writing pass: UI copy per writing guidelines (no filler, active voice)

Treat this MASTER PROMPT as the **spec for the next development pass**, not a greenfield rewrite unless the client asks to restart.

---

## A. Design concept

### Subject

Premium iris macro photography studio. The product is not “a photo session”; it is the revelation that each iris is a unique optical universe.

### Audience

People seeking a gift, couple/family memory, or interior art object. They compare local studios (MemoriesUral, MacroLook) on speed, print quality, and gift formats.

### Primary job

Make the visitor feel their iris is worth an artwork, then leave a multi-item application for the chosen city.

### Positioning vs competitors

| Competitor insight (business only) | Our response |
|------------------------------------|--------------|
| MemoriesUral: city picker, gallery, gift framing | Stronger brand space; gallery as art wall, not feed |
| MacroLook: tech specs, fast print, mall booth | We sell atmosphere and authorship, not CRI charts |
| Both: 2ГИС reviews, certificates, prints | Same commercial spine; different visual language |

Do not copy their layouts, colors, or copy.

### Art direction name

**Optical Void**

Deep graphite void as gallery wall. One dominant iris as the light source. Silver hairline geometry (aperture / reticle), never neon. Pearl type on void. Warm amber only when the photo itself carries it.

### Color (locked)

| Token | Hex | Role |
|-------|-----|------|
| void | `#07080A` | Page / night wall |
| graphite | `#16181D` | Raised plane |
| surface | `#1C1F26` | Soft panels |
| mist | `#9AA3B2` | Secondary text |
| pearl | `#E8EAEE` | Primary text / solid CTA |
| silver | `#C5CAD3` | Chrome / hairlines |
| iris | `#7B82B8` | Cool accent (focus ring, mark) |
| amber | `#C48A4A` | Sparse warm highlight from real irises |

### Type

- Display: Cormorant Garamond (editorial, Cyrillic)
- UI/body: Manrope
- No Inter / Roboto / system as brand voice
- No tracked ALL-CAPS eyebrows as decoration
- Headlines: sentence case where UI, display scale for brand lines
- Line length under ~80 characters for body

### Principles

1. Brand first on the first viewport: mark + one line + one CTA + one iris plane
2. One memorable motion moment per visit (hero); elsewhere: feedback and state only
3. Hairlines and optical marks beat cards and shadows
4. Real client photos are the only hero media
5. Honesty: inactive / unconfirmed catalog rows stay hidden
6. Desktop = cinema; Mobile = vertical scenes; same system, different composition

### Banned

AI purple SaaS kits · identical rounded cards · starfields as decoration · neon glow · glassmorphism stacks · fade-up on every block · crypto/game UI · invented reviews/prices/addresses

---

## B. Desktop design plan

```
[ fixed header: mark | nav | city | cart | book ]
[ HERO full-bleed video/iris | left copy wash | optical rings ]
[ CONCEPT asymmetric: text left, 3 photo stack right ]
[ GALLERY filters + masonry columns ]
[ KNOW large info plates (readable) ]
[ SERVICES shooting list + product grid + add to cart ]
[ PROCESS 4 steps hairline sequence ]
[ CERTIFICATES split media / copy ]
[ REVIEWS city-bound 2ГИС ]
[ FAQ accordion ]
[ CONTACTS photo + data panel + route ]
[ BOOKING form + cart summary ]
[ FINAL CTA ]
[ FOOTER ]
```

Hero: edge-to-edge media; no inset cards; soft radial wash for type (no hard box edge).  
Gallery: asymmetric masonry; captions on hover (fine pointer only).  
Services: list for shoots, object grid for prints; cart is the multi-select.

Motion (desktop):

| Moment | Role | Spec |
|--------|------|------|
| Hero load | Lead | Media opacity/scale ~0.9s; title+sub overlap; CTA follows; `power3.out` / `--ease-out` |
| City switch | State | Parallel crossfade ~280ms; content already present |
| Cart drawer | Spatial | Slide from right; content static inside; `--ease-drawer` |
| Lightbox | Spatial | Fade shell; image crossfade; swipe on touch |
| Reveal | Prevent jarring | One opacity+16px rise per section, once |

Parallax: fine pointer only, small translate, interruptible GSAP overwrite.

---

## C. Mobile design plan

Not a shrunk desktop.

```
[ compact header: mark | cart | menu ]
[ city switcher full width ]
[ HERO ~92svh, copy bottom, sticky book later ]
[ CONCEPT stacked scenes ]
[ GALLERY 2-col + swipe lightbox ]
[ KNOW full-width readable plates ]
[ SERVICES vertical ]
[ PROCESS ]
[ CERT / FAQ / CONTACTS ]
[ BOOKING ]
[ sticky «Записаться» above home indicator ]
```

- Touch targets ≥44px; `touch-action: manipulation`
- Inputs ≥16px font (no iOS zoom)
- Hover gated: `@media (hover: hover) and (pointer: fine)`
- Cart: full-height sheet from right (or bottom on small phones if UX test prefers)
- Gallery swipe: distance or velocity dismiss/next
- Lighter hero motion; no pointer parallax
- `viewport-fit=cover` + `env(safe-area-inset-*)`

Tablet (768–1099): DesktopLanding with intermediate spacing; keep city switch accessible.

---

## D. User experience

### Jobs

1. Feel uniqueness (hero + concept + gallery)
2. Understand formats (services/products + know)
3. Pick city (switcher / geo suggest)
4. Multi-select cart → application
5. Trust branch (contacts + 2ГИС when real)

### Booking truth

Application, not calendar book. Admin calls first. Statuses: Новая → Ожидает звонка → На согласовании → Подтверждена / Отменена. Client email only on confirm/cancel, once.

### Cart

Add services and products; qty; persist `localStorage`; submit as `cart_items` + human summary in Sheets.

### Copy voice

Active, concrete, no “easy/simple/quick”. CTAs name the action: «Записаться», «В корзину», «Оформить заявку».

---

## E. Technical architecture

### Stack (keep)

Next.js App Router · TypeScript · Tailwind 4 · GSAP + ScrollTrigger · Motion · `next/image` · Sheets adapter + mock fallback

### Key modules

| Path | Role |
|------|------|
| `HomeShell` | CityProvider + CartProvider + viewport split |
| `DesktopLanding` / `MobileLanding` | Two compositions, one CMS |
| `lib/cms/*` | mock + sheets + cache |
| `api/applications` | validate, append Sheets, notify admin |
| `admin/Точка_взгляда_CMS.xlsx` | CMS template |

### Data honesty rules

- Prices: only from city sheet cells; else show «Цена по запросу»
- Contacts/maps/2ГИС: placeholders until filled
- Catalog: `is_active` / `Можно в заявке`
- Outbound shooting: `outbound_shooting_enabled` flag only

### Security

Service account private key only in server env. Never expose Sheets write credentials to the client. See `admin/GOOGLE_SHEETS_SETUP.md`.

### Perf

Animate `transform`/`opacity` only. Pause hero stars offscreen. Lazy gallery. Direct imports (no barrel bloat). Prefer CSS press feedback over Motion on buttons.

### A11y (web-design-guidelines)

Skip link · focus-visible · labels · aria on icon/cart buttons · live regions on form status · reduced-motion variants · semantic buttons/links

---

## F. Implementation prompt (for the next agent)

Copy this block when the client says «go»:

```text
You are refining «Точка взгляда» at c:\Users\паха\Desktop\точка взгляда\website
per MASTER_PROMPT.md, DESIGN_SYSTEM.md, PROJECT_PLAN.md, ASSET_CATALOG.md,
admin/DATA_STRUCTURE.md.

Follow skills: frontend-design, emil-design-eng, animate, choreograph,
animation-performance, gestures, apple-design, mobile-native,
web-design-guidelines, composition-patterns, react-best-practices,
writing-guidelines.

Hard constraints:
- One page, two cities via switcher (no /ekb /tyumen routes)
- Dual Desktop/Mobile compositions
- Real logo + photos only; no generated fake irises as portfolio
- No invented prices/addresses/phones/reviews
- Unconfirmed catalog items stay inactive
- Booking = application → Sheets; admin confirms by phone
- Prefer polish of existing components over rewrite

Priority order:
1) Data honesty pass (null unverified prices; wire city sheets)
2) Mobile composition QA vs Desktop
3) Gallery taxonomy + info placement
4) Cart/drawer a11y + gesture polish
5) Sheets live credentials + email status mail
6) Visual QA against DESIGN_SYSTEM anti-patterns
```

---

## Open questions for the client

1. Final price lists for EKB and Tyumen (all active SKUs)
2. Exact addresses, phones, hours, map URLs, 2ГИС widget IDs
3. Confirm product list: which of Polaroid / stickers / jewelry / canvas / acrylic / outbound are live
4. Confirm whether `950 ₽` on 3D sticker is official
5. Admin notification email + customer email provider
6. Prefer vector logo source if available
7. Hero: keep `RFV-XEJQJRPZBR.mp4` or swap stills from CMS

---

## Deliverable locations

| File | Path |
|------|------|
| This prompt | `MASTER_PROMPT.md` |
| Design system | `DESIGN_SYSTEM.md` |
| Project plan | `PROJECT_PLAN.md` |
| Asset catalog | `ASSET_CATALOG.md` |
| CMS structure | `admin/DATA_STRUCTURE.md` (+ root `DATA_STRUCTURE.md` pointer) |
| Sheets setup | `admin/GOOGLE_SHEETS_SETUP.md` |
| Workbook | `admin/Точка_взгляда_CMS.xlsx` |
