import { BrandLogo } from "@/components/BrandLogo";
import { settings } from "@/lib/cms/mock-data";
import { legalLinks } from "@/lib/legal";
import type { City } from "@/lib/types";

export function Footer({ cities }: { cities: City[] }) {
  return (
    <footer className="border-t border-[var(--hairline)] py-14">
      <div className="container-page grid gap-10 md:grid-cols-[1.2fr_1fr_1fr]">
        <div>
          <div className="flex items-center">
            <BrandLogo size="lg" />
          </div>
          <p className="mt-4 max-w-sm text-sm text-mist leading-relaxed">
            Художественная макрофотография радужки глаза. Екатеринбург и Тюмень.
          </p>
          {settings.instagram_url ? (
            <a
              href={settings.instagram_url}
              target="_blank"
              rel="noreferrer"
              className="mt-4 inline-flex text-sm text-pearl link-quiet transition-colors duration-200 focus-ring rounded-sm"
            >
              Instagram · @tvoi.vzgliad
            </a>
          ) : null}
        </div>

        <div>
          <p className="mb-3 text-sm text-mist">Навигация</p>
          <ul className="space-y-2 text-sm text-pearl">
            <li><a href="#gallery" className="link-quiet transition-colors duration-200">Галерея</a></li>
            <li><a href="#services" className="link-quiet transition-colors duration-200">Услуги</a></li>
            <li><a href="#aura" className="link-quiet transition-colors duration-200">Аура</a></li>
            <li><a href="#certificates" className="link-quiet transition-colors duration-200">Сертификаты</a></li>
            <li><a href="#booking" className="link-quiet transition-colors duration-200">Запись</a></li>
            <li><a href="#contacts" className="link-quiet transition-colors duration-200">Контакты</a></li>
          </ul>
        </div>

        <div>
          <p className="mb-3 text-sm text-mist">Города</p>
          <ul className="space-y-3 text-sm text-pearl">
            {cities.map((city) => (
              <li key={city.city_id}>
                <p>{city.city_name}</p>
                <p className="text-mist">{city.address}</p>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className="container-page mt-12 flex flex-col gap-4 border-t border-[var(--hairline)] pt-6 text-sm text-mist md:flex-row md:items-start md:justify-between">
        <p>© {new Date().getFullYear()} Твой взгляд</p>
        <div className="flex flex-col gap-2 sm:flex-row sm:flex-wrap sm:gap-x-5 sm:gap-y-2">
          {legalLinks.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="link-quiet transition-colors duration-200"
            >
              {link.label}
            </a>
          ))}
        </div>
      </div>
    </footer>
  );
}
