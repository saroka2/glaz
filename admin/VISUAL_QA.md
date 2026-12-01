# Visual QA — Desktop / Tablet / Mobile

Проверено в браузере (Cursor browser + CDP device metrics).

| Viewport | Experience | Результат |
|----------|------------|-----------|
| 1440×900 | DesktopLanding | Hero cinematic, nav + city switcher + CTA, крупная типографика |
| 1920×1080 | DesktopLanding | Широкая сцена, асимметрия hero, masonry gallery |
| 390×844 | MobileLanding | Compact header, city switch под шапкой, sticky «Записаться», 2-col gallery |
| 375×812 | MobileLanding | Та же mobile-композиция (узкий iPhone) |
| 768×1024 | DesktopLanding + tablet CSS | Промежуточные отступы, без поломки сетки |

## Исправления по итогам QA

- Контраст кнопок: `text-[var(--void)]` / `bg-[var(--pearl)]`
- Mobile: отдельный `MobileLanding`, не сжатый desktop
- Sticky booking bar с safe-area
- Легче motion на mobile (без pointer parallax / тяжёлого clip-path)

## Замечания

- Next.js Dev Tools badge («N») виден только в dev — в production отсутствует.
- Реальные адреса/цены — placeholders до заполнения CMS.
- Google Sheets sync активен только после credentials (см. `GOOGLE_SHEETS_SETUP.md`).
