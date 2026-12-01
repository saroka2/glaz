# Точка взгляда — website

Одностраничный коммерческий сайт студии макрофотографии радужки.

## Stack

Next.js 16 · TypeScript · Tailwind CSS 4 · GSAP · Motion

## Run

```bash
cd website
npm install
npm run dev
```

Откройте [http://localhost:3000](http://localhost:3000).

## Docs

- `docs/PROJECT_PLAN.md`
- `docs/DESIGN_SYSTEM.md`
- `docs/ASSET_CATALOG.md`
- `docs/INTEGRATIONS.md`

## Content

Сейчас контент из `src/lib/cms/mock-data.ts` + фото из `public/images/eyes/`.  
Google Sheets / email / 2ГИС подключаются через `.env.local` (см. `.env.example`).
