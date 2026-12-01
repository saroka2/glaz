import Link from "next/link";
import { legalLinks, legalOperator } from "@/lib/legal";

export function LegalDocument({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <main className="min-h-svh border-b border-[var(--hairline)]">
      <div className="container-page section-pad max-w-3xl">
        <Link href="/#top" className="ui-caption hover:text-pearl transition-colors">
          ← На главную
        </Link>
        <h1 className="display mt-6 text-[clamp(1.85rem,4vw,2.75rem)] text-pearl text-balance">
          {title}
        </h1>
        <p className="mt-3 text-sm text-mist">
          Редакция от {legalOperator.effectiveDate} · {legalOperator.brand}
        </p>

        <div className="legal-prose mt-10 space-y-5 text-mist leading-relaxed text-pretty">
          {children}
        </div>

        <nav
          aria-label="Другие документы"
          className="mt-14 border-t border-[var(--hairline)] pt-8"
        >
          <p className="mb-3 text-sm text-mist">Документы</p>
          <ul className="flex flex-col gap-2 text-sm text-pearl sm:flex-row sm:flex-wrap sm:gap-x-5 sm:gap-y-2">
            {legalLinks.map((link) => (
              <li key={link.href}>
                <Link
                  href={link.href}
                  className="link-quiet transition-colors duration-200"
                >
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </main>
  );
}

export function LegalSection({
  id,
  title,
  children,
}: {
  id?: string;
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section id={id} className="scroll-mt-24 space-y-3">
      <h2 className="text-lg text-pearl font-medium tracking-tight">{title}</h2>
      {children}
    </section>
  );
}
