# Integrations setup

## Google Sheets CMS

1. Create a spreadsheet with sheets: Cities, Services, Products, Gallery, Homepage, Certificates, ReviewsConfig, FAQ, Applications, Settings.
2. Create a Google Cloud service account, share the sheet with its email.
3. Put credentials in `.env.local` (see `.env.example`).
4. Set `GOOGLE_SHEETS_ENABLED=true`.
5. Complete `src/lib/cms/sheets-adapter.ts` with googleapis reads/writes.

Until then the site runs on `mock-data.ts`.

## Email

Set `ADMIN_EMAIL` and `MAIL_PROVIDER`. Wire `src/lib/mail.ts`.

Status emails to clients must fire only when Applications.status changes to `confirmed` or `cancelled` (Apps Script trigger or server sync + idempotency).

## 2GIS / Maps / Geo

Fill Cities.latitude/longitude, map_url, two_gis_url, two_gis_widget in Sheets. Geo prompt stays client-side.

## Yandex Metrika

Set `NEXT_PUBLIC_YANDEX_METRIKA_ID` only with a real counter ID.
