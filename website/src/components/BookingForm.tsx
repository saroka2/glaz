"use client";

import { useEffect, useId, useMemo, useRef, useState } from "react";
import { toast } from "sonner";
import { useCity } from "@/context/CityContext";
import { Button } from "@/components/ui/Button";
import { Reveal } from "@/components/Reveal";
import { SectionAtmosphere } from "@/components/SectionAtmosphere";
import { BookingContacts } from "@/components/BookingContacts";
import type { BookingType, CityId, ServiceItem } from "@/lib/types";
import { filterByCity, formatPrice } from "@/lib/format";
import { legalOperator } from "@/lib/legal";

type Status = "idle" | "loading" | "success" | "error";
type FieldErrors = Partial<Record<string, string>>;

const EVENT_TYPES = [
  "Корпоратив",
  "Свадьба",
  "День рождения",
  "Вечеринка",
  "Другое",
] as const;

function intentFromHash(): BookingType {
  if (typeof window === "undefined") return "studio";
  const hash = window.location.hash.replace(/^#/, "");
  if (hash === "booking-outbound" || hash.startsWith("booking-outbound")) {
    return "outbound";
  }
  return "studio";
}

export function BookingForm({ services }: { services: ServiceItem[] }) {
  const { city, cityId, cities, setCityId } = useCity();
  const [bookingType, setBookingType] = useState<BookingType>("studio");
  const [status, setStatus] = useState<Status>("idle");
  const [error, setError] = useState("");
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const submitting = useRef(false);
  const formRef = useRef<HTMLFormElement>(null);
  const formId = useId();

  useEffect(() => {
    const apply = () => setBookingType(intentFromHash());
    apply();
    window.addEventListener("hashchange", apply);
    return () => window.removeEventListener("hashchange", apply);
  }, []);

  const cityServices = useMemo(
    () =>
      filterByCity(services, cityId)
        .filter((s) => s.is_active)
        .sort((a, b) => a.sort_order - b.sort_order),
    [services, cityId],
  );

  function clearFieldError(key: string) {
    setFieldErrors((prev) => {
      if (!prev[key]) return prev;
      const next = { ...prev };
      delete next[key];
      return next;
    });
  }

  function validate(form: FormData): FieldErrors {
    const next: FieldErrors = {};
    const name = String(form.get("customer_name") || "").trim();
    const phone = String(form.get("phone") || "").trim();
    const email = String(form.get("email") || "").trim();
    const type = String(form.get("booking_type") || "") as BookingType;

    if (!name) next.customer_name = "Укажите имя";
    if (!phone || phone.replace(/\D/g, "").length < 10)
      next.phone = "Укажите корректный телефон";
    if (!email.includes("@")) next.email = "Укажите корректный email";
    if (type !== "studio" && type !== "outbound")
      next.booking_type = "Выберите тип заявки";

    if (type === "studio") {
      const cityValue = String(form.get("city") || "");
      if (!cityValue || !["ekb", "tyumen"].includes(cityValue))
        next.city = "Выберите город";
    }

    if (type === "outbound") {
      if (!String(form.get("venue") || "").trim())
        next.venue = "Укажите город, площадку или адрес";
      if (!String(form.get("event_type") || "").trim())
        next.event_type = "Укажите тип события";
    }

    if (!form.get("consent"))
      next.consent = "Нужно согласие на обработку персональных данных";
    if (!form.get("offer_accepted"))
      next.offer_accepted = "Нужно принять условия оферты";

    return next;
  }

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (submitting.current) return;

    const form = new FormData(e.currentTarget);
    const errors = validate(form);
    setFieldErrors(errors);
    setError("");

    if (Object.keys(errors).length) {
      const firstKey = Object.keys(errors)[0];
      const el = formRef.current?.querySelector(
        `[name="${firstKey}"], #${formId}-${firstKey}`,
      ) as HTMLElement | null;
      el?.focus?.();
      return;
    }

    submitting.current = true;
    setStatus("loading");

    const type = String(form.get("booking_type")) as BookingType;
    const selectedCity = (String(form.get("city") || cityId) ||
      cityId) as CityId;
    const formatInterest = String(form.get("format_interest") || "").trim();
    const serviceLabel =
      type === "outbound"
        ? "Выезд / мероприятие"
        : formatInterest || "Съёмка в студии";

    const payload = {
      booking_type: type,
      city: type === "studio" ? selectedCity : cityId,
      service: serviceLabel,
      product: formatInterest || undefined,
      customer_name: String(form.get("customer_name") || "").trim(),
      phone: String(form.get("phone") || "").trim(),
      email: String(form.get("email") || "").trim(),
      comment: String(form.get("comment") || "").trim() || undefined,
      venue:
        type === "outbound"
          ? String(form.get("venue") || "").trim()
          : undefined,
      event_type:
        type === "outbound"
          ? String(form.get("event_type") || "").trim()
          : undefined,
      participants_count:
        type === "outbound" && form.get("guests")
          ? Number(form.get("guests"))
          : undefined,
      consent: true,
      offer_accepted: true,
      consent_version: legalOperator.consentVersion,
      offer_version: legalOperator.offerVersion,
    };

    try {
      const res = await fetch("/api/applications", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = (await res.json()) as { error?: string; message?: string };
      if (!res.ok) {
        throw new Error(data.error || "Не удалось отправить заявку");
      }
      setStatus("success");
      formRef.current?.reset();
      toast.success("Заявка отправлена", {
        description:
          data.message ||
          "Администратор свяжется с вами, чтобы уточнить детали и подтвердить запись.",
      });
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Не удалось отправить заявку";
      setStatus("error");
      setError(message);
      toast.error(message);
    } finally {
      submitting.current = false;
    }
  }

  function selectType(next: BookingType) {
    setBookingType(next);
    clearFieldError("booking_type");
    const hash = next === "outbound" ? "booking-outbound" : "booking";
    if (typeof window !== "undefined") {
      history.replaceState(null, "", `#${hash}`);
    }
  }

  return (
    <section
      id="booking"
      className="booking-section section-pad relative overflow-hidden border-t border-[var(--hairline)]"
      aria-labelledby={`${formId}-title`}
    >
      <SectionAtmosphere place="mid" />
      {/* Same scroll target as #booking — Outbound CTA preselects via hash */}
      <span
        id="booking-outbound"
        className="absolute left-0 top-0 h-px w-px overflow-hidden"
        aria-hidden="true"
      />
      <Reveal mode="once">
        <div className="container-page booking-layout relative z-[1]">
          <header className="booking-copy min-w-0">
            <div className="mb-5 flex items-center gap-3" aria-hidden="true">
              <span className="optical-mark" />
            </div>
            <h2
              id={`${formId}-title`}
              className="display text-balance text-[clamp(2rem,4.5vw,3.4rem)] text-pearl"
            >
              Оставить заявку
            </h2>
            <p className="mt-5 max-w-md text-mist leading-relaxed text-pretty">
              Это заявка, а не мгновенный слот. Администратор свяжется с вами
              после разговора и подтвердит запись.
            </p>

            <ul className="booking-trust mt-8 space-y-4 border-t border-[var(--hairline)] pt-7">
              <li className="text-sm leading-relaxed text-mist text-pretty">
                <span className="text-pearl">Город сейчас:</span>{" "}
                {city.city_name}
              </li>
              <li className="text-sm leading-relaxed text-mist text-pretty">
                <span className="text-pearl">Ответ:</span> обычно в течение
                рабочего дня после заявки.
              </li>
              <li className="text-sm leading-relaxed text-mist text-pretty">
                <span className="text-pearl">Заявка ≠ слот:</span> запись
                появляется только после подтверждения администратором.
              </li>
            </ul>

            <BookingContacts key={city.city_id} city={city} />
          </header>

          <div className="booking-panel min-w-0">
            {status === "success" ? (
              <div className="booking-success" role="status" aria-live="polite">
                <p className="text-sm text-mist">Готово</p>
                <h3 className="display mt-3 text-[clamp(1.6rem,3vw,2.2rem)] text-pearl text-balance">
                  Заявка отправлена
                </h3>
                <p className="mt-4 max-w-md text-mist leading-relaxed text-pretty">
                  Администратор свяжется с вами, чтобы уточнить детали и
                  подтвердить запись.
                </p>
                <div className="mt-8">
                  <Button
                    type="button"
                    variant="ghost"
                    className="!rounded-sm"
                    onClick={() => setStatus("idle")}
                  >
                    Отправить ещё одну
                  </Button>
                </div>
              </div>
            ) : (
              <form
                ref={formRef}
                onSubmit={onSubmit}
                className="booking-form grid gap-6"
                noValidate
                aria-busy={status === "loading" || undefined}
              >
                <input type="hidden" name="booking_type" value={bookingType} />

                <fieldset className="min-w-0">
                  <legend className="text-sm text-mist">Тип заявки *</legend>
                  <div className="mt-3 flex flex-wrap gap-2">
                    <TypeChip
                      active={bookingType === "studio"}
                      onClick={() => selectType("studio")}
                    >
                      Съёмка в студии
                    </TypeChip>
                    <TypeChip
                      active={bookingType === "outbound"}
                      onClick={() => selectType("outbound")}
                    >
                      Выезд / мероприятие
                    </TypeChip>
                  </div>
                  {fieldErrors.booking_type ? (
                    <p className="field-error" role="alert">
                      {fieldErrors.booking_type}
                    </p>
                  ) : null}
                </fieldset>

                <div className="grid gap-5 sm:grid-cols-2">
                  <Field
                    id={`${formId}-customer_name`}
                    label="Имя"
                    error={fieldErrors.customer_name}
                  >
                    <input
                      id={`${formId}-customer_name`}
                      name="customer_name"
                      type="text"
                      autoComplete="name"
                      className="field text-base"
                      aria-invalid={fieldErrors.customer_name ? true : undefined}
                      onChange={() => clearFieldError("customer_name")}
                    />
                  </Field>
                  <Field
                    id={`${formId}-phone`}
                    label="Телефон *"
                    error={fieldErrors.phone}
                  >
                    <input
                      id={`${formId}-phone`}
                      name="phone"
                      type="tel"
                      inputMode="tel"
                      autoComplete="tel"
                      required
                      className="field text-base"
                      aria-invalid={fieldErrors.phone ? true : undefined}
                      onChange={() => clearFieldError("phone")}
                    />
                  </Field>
                </div>

                <Field
                  id={`${formId}-email`}
                  label="Email *"
                  error={fieldErrors.email}
                >
                  <input
                    id={`${formId}-email`}
                    name="email"
                    type="email"
                    autoComplete="email"
                    required
                    className="field text-base"
                    aria-invalid={fieldErrors.email ? true : undefined}
                    onChange={() => clearFieldError("email")}
                  />
                </Field>

                {bookingType === "studio" ? (
                  <>
                    <Field
                      id={`${formId}-city`}
                      label="Город *"
                      error={fieldErrors.city}
                    >
                      <select
                        id={`${formId}-city`}
                        name="city"
                        className="field text-base"
                        value={cityId}
                        aria-invalid={fieldErrors.city ? true : undefined}
                        onChange={(e) => {
                          clearFieldError("city");
                          setCityId(e.target.value as CityId, true);
                        }}
                      >
                        {cities.map((c) => (
                          <option key={c.city_id} value={c.city_id}>
                            {c.city_name}
                          </option>
                        ))}
                      </select>
                    </Field>

                    {cityServices.length > 0 ? (
                      <Field
                        id={`${formId}-format_interest`}
                        label="Интересующий формат"
                        hint="Необязательно"
                      >
                        <select
                          id={`${formId}-format_interest`}
                          name="format_interest"
                          className="field text-base"
                          defaultValue=""
                        >
                          <option value="">Не выбран</option>
                          {cityServices.map((s) => (
                            <option key={s.id} value={s.name}>
                              {s.name}
                              {s.price != null ? ` · ${formatPrice(s.price)}` : ""}
                            </option>
                          ))}
                        </select>
                      </Field>
                    ) : null}
                  </>
                ) : (
                  <>
                    <Field
                      id={`${formId}-venue`}
                      label="Город / площадка / адрес *"
                      error={fieldErrors.venue}
                    >
                      <input
                        id={`${formId}-venue`}
                        name="venue"
                        type="text"
                        className="field text-base"
                        aria-invalid={fieldErrors.venue ? true : undefined}
                        onChange={() => clearFieldError("venue")}
                      />
                    </Field>

                    <div className="grid gap-5 sm:grid-cols-2">
                      <Field
                        id={`${formId}-event_type`}
                        label="Тип события *"
                        error={fieldErrors.event_type}
                      >
                        <select
                          id={`${formId}-event_type`}
                          name="event_type"
                          className="field text-base"
                          defaultValue=""
                          aria-invalid={
                            fieldErrors.event_type ? true : undefined
                          }
                          onChange={() => clearFieldError("event_type")}
                        >
                          <option value="" disabled>
                            Выберите
                          </option>
                          {EVENT_TYPES.map((t) => (
                            <option key={t} value={t}>
                              {t}
                            </option>
                          ))}
                        </select>
                      </Field>
                      <Field
                        id={`${formId}-guests`}
                        label="Количество гостей"
                        hint="Необязательно"
                      >
                        <input
                          id={`${formId}-guests`}
                          name="guests"
                          type="number"
                          inputMode="numeric"
                          min={1}
                          max={5000}
                          className="field text-base"
                        />
                      </Field>
                    </div>
                  </>
                )}

                <Field
                  id={`${formId}-comment`}
                  label="Комментарий"
                  hint="Дата, пожелания, детали"
                >
                  <textarea
                    id={`${formId}-comment`}
                    name="comment"
                    rows={4}
                    className="field text-base resize-y min-h-24"
                  />
                </Field>

                <div className="grid gap-4">
                  <div>
                    <label
                      htmlFor={`${formId}-consent`}
                      className="booking-consent flex items-start gap-3 text-sm text-mist cursor-pointer"
                    >
                      <input
                        id={`${formId}-consent`}
                        name="consent"
                        type="checkbox"
                        required
                        className="booking-checkbox"
                        aria-invalid={fieldErrors.consent ? true : undefined}
                        onChange={() => clearFieldError("consent")}
                      />
                      <span className="text-pretty leading-relaxed pt-0.5">
                        Даю{" "}
                        <a
                          href="/consent"
                          target="_blank"
                          rel="noreferrer"
                          className="text-pearl underline underline-offset-4"
                        >
                          согласие на обработку персональных данных
                        </a>
                        . Ознакомлен(а) с{" "}
                        <a
                          href="/privacy"
                          target="_blank"
                          rel="noreferrer"
                          className="text-pearl underline underline-offset-4"
                        >
                          Политикой обработки ПДн
                        </a>
                        .
                      </span>
                    </label>
                    {fieldErrors.consent ? (
                      <p className="field-error mt-2" role="alert">
                        {fieldErrors.consent}
                      </p>
                    ) : null}
                  </div>

                  <div>
                    <label
                      htmlFor={`${formId}-offer_accepted`}
                      className="booking-consent flex items-start gap-3 text-sm text-mist cursor-pointer"
                    >
                      <input
                        id={`${formId}-offer_accepted`}
                        name="offer_accepted"
                        type="checkbox"
                        required
                        className="booking-checkbox"
                        aria-invalid={
                          fieldErrors.offer_accepted ? true : undefined
                        }
                        onChange={() => clearFieldError("offer_accepted")}
                      />
                      <span className="text-pretty leading-relaxed pt-0.5">
                        Принимаю условия{" "}
                        <a
                          href="/offer"
                          target="_blank"
                          rel="noreferrer"
                          className="text-pearl underline underline-offset-4"
                        >
                          публичной оферты
                        </a>{" "}
                        и{" "}
                        <a
                          href="/terms"
                          target="_blank"
                          rel="noreferrer"
                          className="text-pearl underline underline-offset-4"
                        >
                          пользовательского соглашения
                        </a>
                        .
                      </span>
                    </label>
                    {fieldErrors.offer_accepted ? (
                      <p className="field-error mt-2" role="alert">
                        {fieldErrors.offer_accepted}
                      </p>
                    ) : null}
                  </div>
                </div>

                <div aria-live="polite" className="min-h-[1.25rem]">
                  {status === "error" && error ? (
                    <p className="text-sm text-amber" role="alert">
                      {error}
                    </p>
                  ) : null}
                </div>

                <Button
                  type="submit"
                  disabled={status === "loading"}
                  className="booking-submit w-full sm:w-auto !rounded-sm min-h-12 px-8"
                >
                  {status === "loading" ? "Отправляем…" : "Отправить заявку"}
                </Button>
              </form>
            )}
          </div>
        </div>
      </Reveal>
    </section>
  );
}

function TypeChip({
  active,
  onClick,
  children,
}: {
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      className={`pressable focus-ring min-h-11 rounded-full px-4 py-2 text-sm transition-colors duration-200 ease-[var(--ease-out)] ${
        active
          ? "btn-solid"
          : "chip-idle border border-[var(--hairline)] text-mist"
      }`}
      aria-pressed={active}
      onClick={onClick}
    >
      {children}
    </button>
  );
}

function Field({
  id,
  label,
  hint,
  error,
  children,
}: {
  id: string;
  label: string;
  hint?: string;
  error?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="booking-field min-w-0">
      <div className="flex items-baseline justify-between gap-3">
        <label htmlFor={id} className="text-sm text-mist">
          {label}
        </label>
        {hint ? <span className="text-xs text-mist/70">{hint}</span> : null}
      </div>
      <div className="mt-1.5">{children}</div>
      {error ? (
        <p id={`${id}-error`} className="field-error" role="alert">
          {error}
        </p>
      ) : null}
    </div>
  );
}
