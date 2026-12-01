# PROJECT PLAN — ТОЧКА ВЗГЛЯДА

## Audit summary

| Area | Finding |
|------|---------|
| Existing app | Нет — проект пустой (skills, логотип, фото) |
| Stack | Next.js 15 + TypeScript + Tailwind + GSAP + Motion |
| Logo | `logo.jfif` — лист айдентики 1408×768; извлекаем mark / horizontal / dark |
| Photos | 40 файлов в `Глаза/` — макро радужек, коллажи, интерьерные mockups, lifestyle |
| Skills | frontend-design, emil-design-eng, animate, choreograph, web-design-guidelines |
| Competitors | memoriesural.ru, macrolook.ru/ekb — UX-референс, не копировать |

## Skills map

| Skill | Применение |
|-------|------------|
| frontend-design | Арт-дирекция, типографика, анти-шаблон |
| emil-design-eng | Микро-интеракции, easing, press states |
| animate / choreograph | Hero entrance, city switch, lightbox |
| web-design-guidelines | A11y / focus / forms audit |

## Architecture

- Одностраничник (`app/page.tsx`)
- `CityProvider` — Екатеринбург / Тюмень + localStorage
- Content via `lib/cms/` — mock JSON + Google Sheets adapter
- Booking API route → Sheets + email provider (mockable)
- `public/images/` — brand + eyes

## Stages

1. Docs + design tokens  
2. Asset prep  
3. Core UI (Header / Switcher / Hero)  
4. Sections  
5. Integrations (mock-first)  
6. Motion polish + QA  

## Data honesty

Цены, адреса, телефоны, координаты, 2ГИС ID — placeholders до данных заказчика.  
Каталог фильтруется по `is_active`.
