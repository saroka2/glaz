# Asset Catalog — Точка взгляда

meta.contentType: Reference  
Rule: portfolio = studio originals only. No stock. No AI irises as gallery work.

## Brand

| Asset | Path | Notes |
|-------|------|-------|
| Source logo board | `logo.jfif` (project root) | Do not invent a new mark |
| Logo crops | `website/public/images/brand/logo-full.png`, `logo-mark.png`, `logo-mark-lg.png` | Prefer mark-lg for header sharpness |
| Need | SVG/vector export | Request from client for retina chrome |

## Hero media

| Asset | Path | Role |
|-------|------|------|
| Hero loop | `website/public/videos/hero.mp4` | Source `RFV-XEJQJRPZBR.mp4`; dual-video seamless loop |
| Hero stills | CMS `is_hero` / `Галерея` | Fallback when video reduced-motion or fail |

## Eyes source folder

Source: `Глаза/` (~40 files). Optimized copies: `website/public/images/eyes/` + `catalog.json`.

### Recommended roles (semantic)

| Role | Criteria | Examples (filenames may map via catalog) |
|------|----------|------------------------------------------|
| Hero / lead iris | Strong texture, clear pupil, cinematic crop | Deep blue / amber macro singles |
| Individual | Single eye, clean background | Most close macros |
| Pair | Two eyes / couple framing | Dual-eye or side-by-side frames |
| Family | Multi-person or multi-iris collage | Family boards |
| Kids | Child iris / softer framing | Lighter, smaller iris frames |
| Products | Print, acrylic, stickers, jewelry on set | Product packshots |
| Info / know | Baked typography slides | Large readable plates only |

Exact file→category mapping lives in CMS `Галерея` and `catalog.json`. Re-audit when new shoots arrive.

### Do / don’t

- Do: soft AI video on a real still if texture/color stay faithful
- Don’t: generate new irises and present as studio portfolio
- Don’t: use competitor collage frames as our gallery content

## Competitor mood (reference only)

Dense multi-scale iris collage, monochrome skin + colored iris. Rebuild that energy with our `Глаза/` set only.

## CMS-managed media

| Sheet field | Use |
|-------------|-----|
| `url` / file link | Gallery + hero |
| `category` | individual / pair / family / kids / products / info |
| `placement` | gallery \| info |
| `is_hero` | Hero pool |
| `is_active` | Public visibility |
| `sort_order` | Display order |
| City `photo_urls` | Branch contact visuals |

## Gaps

1. Vector logo
2. Confirmed product packshots for every active SKU
3. Branch interior photos (if desired for contacts)
4. Official 2ГИС / map embeds (URLs from client)
