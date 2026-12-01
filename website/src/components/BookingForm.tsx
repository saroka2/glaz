"use client";

import { useId, useMemo, useRef, useState } from "react";
import { useCity } from "@/context/CityContext";
import { useCart } from "@/context/CartContext";
import { Button } from "@/components/ui/Button";
import { Reveal } from "@/components/Reveal";
import type { ProductItem, ServiceItem } from "@/lib/types";
import { filterByCity, formatPrice } from "@/lib/format";
import { legalOperator } from "@/lib/legal";

const PRODUCT_GROUPS: { key: string; label: string }[] = [
  { key: "print", label: "Полароид" },
  { key: "addon", label: "Дополнительно" },
  { key: "souvenir", label: "Сувениры" },
  { key: "glossy", label: "Глянец" },
  { key: "docs", label: "Документы" },
  { key: "extra", label: "Другое" },
  { key: "art", label: "Арт-объекты" },
];

type Status = "idle" | "loading" | "success" | "error";
type FieldErrors = Partial<Record<string, string>>;

export function BookingForm({
  services,
  products,
}: {
  services: ServiceItem[];
  products: ProductItem[];
}) {
  const { city, cityId } = useCity();
  const { items, clear, addItem, setQty, removeItem } = useCart();
  const [status, setStatus] = useState<Status>("idle");
  const [error, setError] = useState("");
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [catalogFilter, setCatalogFilter] = useState("shooting");
  const [filterCityId, setFilterCityId] = useState(cityId);
  const submitting = useRef(false);
  const formRef = useRef<HTMLFormElement>(null);
  const formId = useId();

  const activeServices = useMemo(
    () =>
      filterByCity(services, cityId)
        .filter((s) => s.is_active)
        .sort((a, b) => a.sort_order - b.sort_order),
    [services, cityId],
  );
  const activeProducts = useMemo(
    () =>
      filterByCity(products, cityId)
        .filter((p) => p.is_active)
        .sort((a, b) => a.sort_order - b.sort_order),
    [products, cityId],
  );
  const productGroups = useMemo(
    () =>
      PRODUCT_GROUPS.map((g) => ({
        ...g,
        items: activeProducts.filter((p) => p.category === g.key),
      })).filter((g) => g.items.length > 0),
    [activeProducts],
  );
  const catalogFilters = useMemo(() => {
    const list: { key: string; label: string }[] = [];
    if (activeServices.length) list.push({ key: "shooting", label: "Съёмка" });
    for (const g of productGroups) list.push({ key: g.key, label: g.label });
    if (list.length > 1) list.push({ key: "all", label: "Все" });
    return list;
  }, [activeServices.length, productGroups]);

  const preferredFilter = activeServices.length
    ? "shooting"
    : (productGroups[0]?.key ?? "all");
  if (filterCityId !== cityId) {
    setFilterCityId(cityId);
    setCatalogFilter(preferredFilter);
  }

  const catalogItems = useMemo(() => {
    type Row =
      | { kind: "service"; item: ServiceItem }
      | { kind: "product"; item: ProductItem };
    if (catalogFilter === "all") {
      return [
        ...activeServices.map((item): Row => ({ kind: "service", item })),
        ...activeProducts.map((item): Row => ({ kind: "product", item })),
      ];
    }
    if (catalogFilter === "shooting") {
      return activeServices.map((item): Row => ({ kind: "service", item }));
    }
    const group = productGroups.find((g) => g.key === catalogFilter);
    return (group?.items ?? []).map(
      (item): Row => ({ kind: "product", item }),
    );
  }, [
    catalogFilter,
    activeServices,
    activeProducts,
    productGroups,
  ]);

  const cartSummary = useMemo(
    () =>
      items
        .map((i) => `${i.name}${i.qty > 1 ? ` ×${i.qty}` : ""}`)
        .join("; "),
    [items],
  );

  const serviceFromCart = useMemo(() => {
    const svc = items.find((i) => i.kind === "service");
    if (svc) return svc.name;
    return items.length ? "Заявка из корзины" : "";
  }, [items]);

  function validate(form: FormData): FieldErrors {
    const next: FieldErrors = {};
    if (items.length === 0) next.cart = "Добавьте услугу или продукт в корзину";

    const date = String(form.get("preferred_date") || "");
    if (!date) next.preferred_date = "Укажите дату";

    const time = String(form.get("preferred_time") || "");
    if (!time) next.preferred_time = "Укажите время";

    const participants = Number(form.get("participants_count") || 0);
    if (!participants || participants < 1 || participants > 12) {
      next.participants_count = "От 1 до 12";
    }

    const name = String(form.get("customer_name") || "").trim();
    if (!name) next.customer_name = "Укажите имя";

    const phone = String(form.get("phone") || "").trim();
    if (!phone || phone.replace(/\D/g, "").length < 10) {
      next.phone = "Введите номер полностью";
    }

    const email = String(form.get("email") || "").trim();
    if (!email.includes("@")) next.email = "Проверьте адрес email";

    if (form.get("consent") !== "on") {
      next.consent = "Нужно отдельное согласие на обработку ПДн";
    }
    if (form.get("offer_accepted") !== "on") {
      next.offer_accepted = "Нужно принять публичную оферту";
    }

    return next;
  }

  function focusFirstError(errors: FieldErrors) {
    const order = [
      "cart",
      "preferred_date",
      "preferred_time",
      "participants_count",
      "customer_name",
      "phone",
      "email",
      "comment",
      "consent",
      "offer_accepted",
    ];
    const key = order.find((k) => errors[k]);
    if (!key || !formRef.current) return;
    const el = formRef.current.querySelector<HTMLElement>(
      `#${CSS.escape(`${formId}-${key}`)}, [name="${key}"]`,
    );
    el?.focus();
  }

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (submitting.current) return;

    const formEl = e.currentTarget;
    const form = new FormData(formEl);
    const localErrors = validate(form);
    if (Object.keys(localErrors).length) {
      setFieldErrors(localErrors);
      setError("");
      focusFirstError(localErrors);
      return;
    }

    submitting.current = true;
    setStatus("loading");
    setError("");
    setFieldErrors({});

    const payload = {
      city: cityId,
      service: serviceFromCart,
      product: cartSummary,
      cart_items: items,
      customer_name: String(form.get("customer_name") || ""),
      phone: String(form.get("phone") || ""),
      email: String(form.get("email") || ""),
      preferred_date: String(form.get("preferred_date") || ""),
      preferred_time: String(form.get("preferred_time") || ""),
      participants_count: Number(form.get("participants_count") || 1),
      comment: String(form.get("comment") || ""),
      consent: form.get("consent") === "on",
      offer_accepted: form.get("offer_accepted") === "on",
      consent_version: legalOperator.consentVersion,
      offer_version: legalOperator.offerVersion,
    };

    try {
      const res = await fetch("/api/applications", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Ошибка отправки");
      setStatus("success");
      clear();
      formEl.reset();
    } catch (err) {
      setStatus("error");
      setError(
        err instanceof Error ? err.message : "Не удалось отправить заявку",
      );
      const firstInvalid = formRef.current?.querySelector<HTMLElement>(
        ":invalid, [aria-invalid=true]",
      );
      firstInvalid?.focus();
    } finally {
      submitting.current = false;
    }
  }

  function clearFieldError(name: string) {
    setFieldErrors((prev) => {
      if (!prev[name]) return prev;
      const next = { ...prev };
      delete next[name];
      return next;
    });
  }

  function addService(s: ServiceItem) {
    addItem(
      {
        id: s.id,
        kind: "service",
        name: s.name,
        price: s.price,
        image_url: s.image_url,
      },
      { openDrawer: false },
    );
    clearFieldError("cart");
  }

  function addProduct(p: ProductItem) {
    addItem(
      {
        id: p.id,
        kind: "product",
        name: p.name,
        price: p.price,
        image_url: p.image_url,
      },
      { openDrawer: false },
    );
    clearFieldError("cart");
  }

  return (
    <section
      id="booking"
      className="section-pad border-t border-[var(--hairline)]"
      aria-labelledby={`${formId}-title`}
    >
      <Reveal mode="once">
        <div className="container-page booking-layout">
          <header className="booking-copy min-w-0">
            <div className="mb-5 flex items-center gap-3" aria-hidden="true">
              <span className="optical-mark" />
            </div>
            <h2
              id={`${formId}-title`}
              className="display text-balance text-[clamp(2rem,4.5vw,3.4rem)] text-pearl"
            >
              Оставьте заявку на съёмку
            </h2>
            <p className="mt-5 max-w-md text-mist leading-relaxed text-pretty">
              Это заявка, а не мгновенное бронирование. Администратор свяжется с
              вами и подтвердит запись. Город:{" "}
              <span className="text-pearl">{city.city_name}</span>.
            </p>
          </header>

          <div className="booking-panel min-w-0">
            {status === "success" ? (
              <div
                className="booking-success"
                role="status"
                aria-live="polite"
              >
                <p className="ui-caption">Готово</p>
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
                <input type="hidden" name="service" value={serviceFromCart} />
                <input type="hidden" name="product" value={cartSummary} />

                <div
                  id={`${formId}-cart`}
                  tabIndex={-1}
                  className="booking-cart-block outline-none"
                  aria-invalid={fieldErrors.cart ? true : undefined}
                  aria-describedby={
                    fieldErrors.cart ? `${formId}-cart-error` : undefined
                  }
                >
                  <div className="flex items-baseline justify-between gap-3">
                    <p className="text-sm text-pearl">Корзина</p>
                    {items.length > 0 ? (
                      <span className="text-xs text-mist tabular-nums">
                        {items.reduce((n, i) => n + i.qty, 0)} поз.
                      </span>
                    ) : null}
                  </div>

                  {items.length > 0 ? (
                    <ul className="mt-3 divide-y divide-[var(--hairline)] border-y border-[var(--hairline)]">
                      {items.map((item) => (
                        <li
                          key={`${item.kind}:${item.id}`}
                          className="flex items-center justify-between gap-3 py-3 text-sm min-w-0"
                        >
                          <div className="min-w-0">
                            <p className="text-pearl text-pretty break-words">
                              {item.name}
                            </p>
                            <p className="mt-0.5 text-xs text-mist">
                              {item.kind === "service" ? "Съёмка" : "Продукт"}
                              {item.price != null
                                ? ` · ${formatPrice(item.price)}`
                                : " · цена по запросу"}
                            </p>
                          </div>
                          <div className="flex shrink-0 items-center gap-1.5">
                            <button
                              type="button"
                              className="pressable focus-ring size-9 rounded-sm border border-[var(--hairline)] text-pearl"
                              aria-label={`Меньше: ${item.name}`}
                              onClick={() =>
                                setQty(item.id, item.kind, item.qty - 1)
                              }
                            >
                              −
                            </button>
                            <span className="min-w-6 text-center tabular-nums text-pearl">
                              {item.qty}
                            </span>
                            <button
                              type="button"
                              className="pressable focus-ring size-9 rounded-sm border border-[var(--hairline)] text-pearl"
                              aria-label={`Больше: ${item.name}`}
                              onClick={() =>
                                setQty(item.id, item.kind, item.qty + 1)
                              }
                            >
                              +
                            </button>
                            <button
                              type="button"
                              className="pressable focus-ring ml-1 px-2 py-2 text-xs text-mist underline-offset-4 hover:text-pearl"
                              onClick={() => removeItem(item.id, item.kind)}
                            >
                              Убрать
                            </button>
                          </div>
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p className="mt-3 text-sm text-mist text-pretty">
                      Корзина пуста — добавьте съёмку или продукт ниже.
                    </p>
                  )}

                  {fieldErrors.cart ? (
                    <p
                      id={`${formId}-cart-error`}
                      className="field-error mt-2"
                      role="alert"
                    >
                      {fieldErrors.cart}
                    </p>
                  ) : null}
                </div>

                <div className="booking-catalog">
                  <p className="text-sm text-pearl">Добавить в корзину</p>
                  <p className="mt-1 text-xs text-mist">
                    Выберите категорию и добавьте позиции.
                  </p>

                  <div
                    className="-mx-1 mt-4 flex gap-2 overflow-x-auto px-1 pb-1 scrollbar-none"
                    role="tablist"
                    aria-label="Категории каталога"
                  >
                    {catalogFilters.map((f) => (
                      <button
                        key={f.key}
                        type="button"
                        role="tab"
                        aria-selected={catalogFilter === f.key}
                        onClick={() => setCatalogFilter(f.key)}
                        className={`pressable shrink-0 rounded-full px-4 py-2 text-sm transition-colors duration-200 ease-[var(--ease-out)] focus-ring min-h-11 ${
                          catalogFilter === f.key
                            ? "btn-solid"
                            : "chip-idle border border-[var(--hairline)] text-mist"
                        }`}
                      >
                        {f.label}
                      </button>
                    ))}
                  </div>

                  <ul className="mt-3 divide-y divide-[var(--hairline)] border-y border-[var(--hairline)]">
                    {catalogItems.map((row) => {
                      if (row.kind === "service") {
                        const s = row.item;
                        const inCart = items.some(
                          (i) => i.kind === "service" && i.id === s.id,
                        );
                        return (
                          <li
                            key={`service:${s.id}`}
                            className="flex items-center justify-between gap-3 py-3 min-w-0"
                          >
                            <div className="min-w-0">
                              <p className="text-sm text-pearl text-pretty break-words">
                                {s.name}
                              </p>
                              <p className="mt-0.5 text-xs text-mist tabular-nums">
                                {s.price != null
                                  ? formatPrice(s.price)
                                  : "Цена по запросу"}
                              </p>
                            </div>
                            <button
                              type="button"
                              className="pressable focus-ring shrink-0 rounded-sm border border-[var(--hairline)] px-3 py-2 text-xs text-pearl min-h-11"
                              onClick={() => addService(s)}
                              disabled={inCart}
                            >
                              {inCart ? "В корзине" : "Добавить"}
                            </button>
                          </li>
                        );
                      }

                      const p = row.item;
                      const inCart = items.some(
                        (i) => i.kind === "product" && i.id === p.id,
                      );
                      return (
                        <li
                          key={`product:${p.id}`}
                          className="flex items-center justify-between gap-3 py-3 min-w-0"
                        >
                          <div className="min-w-0">
                            <p className="text-sm text-pearl text-pretty break-words">
                              {p.name}
                            </p>
                            <p className="mt-0.5 text-xs text-mist tabular-nums">
                              {p.price != null
                                ? formatPrice(p.price)
                                : "Цена по запросу"}
                            </p>
                          </div>
                          <button
                            type="button"
                            className="pressable focus-ring shrink-0 rounded-sm border border-[var(--hairline)] px-3 py-2 text-xs text-pearl min-h-11"
                            onClick={() => addProduct(p)}
                          >
                            {inCart ? "Ещё +" : "Добавить"}
                          </button>
                        </li>
                      );
                    })}
                  </ul>
                </div>

                <div className="grid gap-6 sm:grid-cols-2">
                  <Field
                    id={`${formId}-preferred_date`}
                    label="Желаемая дата"
                    error={fieldErrors.preferred_date}
                  >
                    <input
                      id={`${formId}-preferred_date`}
                      name="preferred_date"
                      type="date"
                      required
                      className="field"
                      aria-invalid={
                        fieldErrors.preferred_date ? true : undefined
                      }
                      aria-describedby={
                        fieldErrors.preferred_date
                          ? `${formId}-preferred_date-error`
                          : undefined
                      }
                      onChange={() => clearFieldError("preferred_date")}
                    />
                  </Field>
                  <Field
                    id={`${formId}-preferred_time`}
                    label="Предпочтительное время"
                    error={fieldErrors.preferred_time}
                  >
                    <input
                      id={`${formId}-preferred_time`}
                      name="preferred_time"
                      type="time"
                      required
                      className="field"
                      aria-invalid={
                        fieldErrors.preferred_time ? true : undefined
                      }
                      aria-describedby={
                        fieldErrors.preferred_time
                          ? `${formId}-preferred_time-error`
                          : undefined
                      }
                      onChange={() => clearFieldError("preferred_time")}
                    />
                  </Field>
                </div>

                <Field
                  id={`${formId}-participants_count`}
                  label="Количество участников"
                  error={fieldErrors.participants_count}
                >
                  <input
                    id={`${formId}-participants_count`}
                    name="participants_count"
                    type="number"
                    inputMode="numeric"
                    min={1}
                    max={12}
                    defaultValue={1}
                    required
                    className="field"
                    aria-invalid={
                      fieldErrors.participants_count ? true : undefined
                    }
                    aria-describedby={
                      fieldErrors.participants_count
                        ? `${formId}-participants_count-error`
                        : undefined
                    }
                    onChange={() => clearFieldError("participants_count")}
                  />
                </Field>

                <Field
                  id={`${formId}-customer_name`}
                  label="Имя"
                  error={fieldErrors.customer_name}
                >
                  <input
                    id={`${formId}-customer_name`}
                    name="customer_name"
                    required
                    className="field"
                    autoComplete="name"
                    placeholder="Как к вам обращаться…"
                    maxLength={120}
                    aria-invalid={
                      fieldErrors.customer_name ? true : undefined
                    }
                    aria-describedby={
                      fieldErrors.customer_name
                        ? `${formId}-customer_name-error`
                        : undefined
                    }
                    onChange={() => clearFieldError("customer_name")}
                  />
                </Field>

                <div className="grid gap-6 sm:grid-cols-2">
                  <Field
                    id={`${formId}-phone`}
                    label="Телефон"
                    error={fieldErrors.phone}
                  >
                    <input
                      id={`${formId}-phone`}
                      name="phone"
                      type="tel"
                      inputMode="tel"
                      required
                      className="field"
                      autoComplete="tel"
                      placeholder="+7…"
                      maxLength={32}
                      aria-invalid={fieldErrors.phone ? true : undefined}
                      aria-describedby={
                        fieldErrors.phone ? `${formId}-phone-error` : undefined
                      }
                      onChange={() => clearFieldError("phone")}
                    />
                  </Field>
                  <Field
                    id={`${formId}-email`}
                    label="Email"
                    error={fieldErrors.email}
                  >
                    <input
                      id={`${formId}-email`}
                      name="email"
                      type="email"
                      inputMode="email"
                      required
                      className="field"
                      autoComplete="email"
                      spellCheck={false}
                      placeholder="name@email.com…"
                      maxLength={254}
                      aria-invalid={fieldErrors.email ? true : undefined}
                      aria-describedby={
                        fieldErrors.email ? `${formId}-email-error` : undefined
                      }
                      onChange={() => clearFieldError("email")}
                    />
                  </Field>
                </div>

                <Field
                  id={`${formId}-comment`}
                  label="Комментарий"
                  hint="Необязательно"
                >
                  <textarea
                    id={`${formId}-comment`}
                    name="comment"
                    rows={3}
                    className="field resize-y min-h-[5.5rem]"
                    placeholder="Пожелания к съёмке…"
                    maxLength={1000}
                    autoComplete="off"
                  />
                </Field>

                <div className="space-y-4 pt-1">
                  {/* Отдельное согласие на ПДн (ст. 9 152-ФЗ, ред. 156-ФЗ) — не смешивать с офертой */}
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
                        aria-describedby={
                          fieldErrors.consent
                            ? `${formId}-consent-error`
                            : undefined
                        }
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
                      <p
                        id={`${formId}-consent-error`}
                        className="field-error mt-2"
                        role="alert"
                      >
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
                        aria-describedby={
                          fieldErrors.offer_accepted
                            ? `${formId}-offer_accepted-error`
                            : undefined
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
                      <p
                        id={`${formId}-offer_accepted-error`}
                        className="field-error mt-2"
                        role="alert"
                      >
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
