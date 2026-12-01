# Project Plan — Точка взгляда

meta.contentType: Reference  
Phase: Spec locked · full build awaits client approval

## Product

One commercial landing for iris macro studios in **Yekaterinburg** and **Tyumen**. Emotion + aesthetics + booking application. Brand line: cosmic uniqueness of the human iris.

## Architecture (fixed)

- One site, one URL, no `/ekb` / `/tyumen` routes
- City switcher changes branch data only
- Default city: Yekaterinburg
- Geo: suggest nearest, never force without consent
- Dual UI: `DesktopLanding` + `MobileLanding`

## Stack

Next.js (App Router) · TypeScript · Tailwind CSS 4 · GSAP / ScrollTrigger · Motion · Google Sheets CMS · `next/image`

## Current status

| Workstream | State |
|------------|-------|
| Spec docs | MASTER_PROMPT + design/data catalogs updated |
| Frontend shell | Present under `website/` |
| Dual landings | Implemented; needs composition QA |
| Hero video + stars | Implemented |
| Gallery + lightbox | Implemented |
| Cart + booking | Implemented; honesty pass pending |
| Sheets workbook | Template in `admin/` |
| Live Sheets + email | Pending credentials |
| Real city data | Pending client |

## Phases after approval

### 1 — Honesty and data

- Null/unverify prices; split EKB/Tyumen price columns
- Confirm `is_active` catalog with client
- Wire placeholders for contacts/maps/2ГИС

### 2 — Design polish

- Desktop/Mobile composition pass vs DESIGN_SYSTEM
- Hero scrim/type hierarchy
- Gallery taxonomy + Know section
- Motion budget: hero + city + drawer + lightbox only as leads

### 3 — CMS live

- Service account env
- Cache refresh policy
- Applications append + admin mail
- Status-change client mail (once)

### 4 — QA

- a11y (focus, labels, reduced motion)
- Mobile hardware (safe area, tap, sticky CTA)
- Perf (LCP hero, gallery lazy)
- Writing pass on UI strings

## Non-goals (this phase)

- Separate sites per city
- Instant calendar booking
- Invented prices/reviews
- Stock/AI irises as portfolio
- Extra skills (Expo, Swift, deploy tokens) unless asked

## Success criteria

1. Visitor understands the art product in one scroll
2. City switch correctly swaps commercial data
3. Multi-item application lands in Sheets with city + cart
4. Mobile feels designed, not scaled
5. Zero invented client facts on the public site

## Gate

No mass component rewrite until client confirms MASTER_PROMPT and supplies open data (prices, contacts, active SKUs).
