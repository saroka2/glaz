"use client";

import { useEffect, useId, useMemo, useRef, useState, useSyncExternalStore } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { toast } from "sonner";
import { useCity } from "@/context/CityContext";
import { Button } from "@/components/ui/Button";
import { legalOperator } from "@/lib/legal";
import { buildCertificateRuns, formatNominal } from "@/lib/certificates/layout";
import {
  amountError,
  CERTIFICATE_PRODUCT_LABELS,
  deliveryDateError,
  isValidEmail,
  localDateString,
  sanitizeCertificateText,
} from "@/lib/certificates/validation";
import type { CertificateConfig, CertificateProduct, CityId } from "@/lib/types";
import {
  certificateDefaultsForProduct,
  certificateDesignsFor,
  certificateShootTypesFor,
} from "@/components/certificates/certificateProduct";
import { CertificatePreview } from "@/components/certificates/CertificatePreview";
import { useCertificateMeasure } from "@/components/certificates/useCertificateMeasure";
import {
  AmountStep,
  BuyerStep,
  DesignStep,
  MessageStep,
  ReviewStep,
  type CertificateFieldErrors,
  type CertificateFormState,
} from "@/components/certificates/CertificateSteps";

const STEPS = [
  { id: "design", title: "Съёмка и дизайн" },
  { id: "amount", title: "Номинал" },
  { id: "message", title: "Поздравление" },
  { id: "buyer", title: "Ваши данные" },
  { id: "review", title: "Проверка" },
] as const;

const EASE_OUT = [0.23, 1, 0.32, 1] as const;

const noopSubscribe = () => () => {};

type Issued = { applicationId: string; code: string; url: string; message: string };

const PRODUCTS: CertificateProduct[] = ["iris", "aura"];

function initialState(config: CertificateConfig, product: CertificateProduct = "iris"): CertificateFormState {
  const { shootType, designId } = certificateDefaultsForProduct(config, product);
  return {
    shootType,
    designId,
    denominationId: config.denominations.find((d) => d.amount === 3000)?.id ?? config.denominations[0]?.id ?? "",
    customAmount: "",
    recipientName: "",
    message: "",
    buyerName: "",
    phone: "",
    email: "",
    sendToRecipient: false,
    recipientEmail: "",
    deliveryDate: "",
    consent: false,
    offer: false,
  };
}

export function CertificateBuilder({ config }: { config: CertificateConfig }) {
  const { city, cityId, cities, setCityId } = useCity();
  const idPrefix = useId().replace(/:/g, "");
  const reduceMotion = useReducedMotion();
  const measure = useCertificateMeasure();

  const [product, setProduct] = useState<CertificateProduct>("iris");
  const [form, setForm] = useState(() => initialState(config, "iris"));
  const [step, setStep] = useState(0);
  const [errors, setErrors] = useState<CertificateFieldErrors>({});
  const [submitting, setSubmitting] = useState(false);
  const [issued, setIssued] = useState<Issued | null>(null);
  const debug = useSyncExternalStore(
    noopSubscribe,
    () => new URLSearchParams(window.location.search).has("certDebug"),
    () => false,
  );
  const headingRef = useRef<HTMLHeadingElement>(null);
  const previewRef = useRef<HTMLDivElement>(null);
  const movedByUser = useRef(false);

  useEffect(() => {
    if (!movedByUser.current) return;
    headingRef.current?.focus({ preventScroll: true });
    const stacked = window.matchMedia("(max-width: 1023px)").matches;
    const target = stacked ? previewRef.current : headingRef.current;
    target?.scrollIntoView({
      block: stacked ? "start" : "nearest",
      behavior: reduceMotion ? "auto" : "smooth",
    });
  }, [step, issued, reduceMotion]);

  const productShootTypes = useMemo(
    () => certificateShootTypesFor(config, product),
    [config, product],
  );
  const productDesigns = useMemo(
    () => certificateDesignsFor(config, product),
    [config, product],
  );

  useEffect(() => {
    const syncFromHash = () => {
      if (window.location.hash !== "#certificates-aura") return;
      setProduct("aura");
      setForm((prev) => ({ ...prev, ...certificateDefaultsForProduct(config, "aura") }));
    };
    syncFromHash();
    window.addEventListener("hashchange", syncFromHash);
    return () => window.removeEventListener("hashchange", syncFromHash);
  }, [config]);

  function selectProduct(next: CertificateProduct) {
    if (next === product) return;
    setProduct(next);
    setForm((prev) => ({ ...prev, ...certificateDefaultsForProduct(config, next) }));
  }

  const designIndex = Math.max(0, productDesigns.findIndex((d) => d.id === form.designId));
  const design = productDesigns[designIndex] ?? productDesigns[0] ?? config.designs[0];
  const denomination = config.denominations.find((d) => d.id === form.denominationId);
  const amount =
    denomination?.amount ?? (form.customAmount ? Number(form.customAmount) : null);

  const layout = useMemo(
    () =>
      buildCertificateRuns(
        design,
        {
          amount,
          message: form.message,
          recipientName: form.recipientName,
          code: issued?.code ?? null,
        },
        measure,
      ),
    [design, amount, form.message, form.recipientName, issued, measure],
  );

  function update(patch: Partial<CertificateFormState>) {
    const clean = { ...patch };
    if (clean.message !== undefined) clean.message = sanitizeCertificateText(clean.message);
    if (clean.recipientName !== undefined) clean.recipientName = sanitizeCertificateText(clean.recipientName);
    setForm((prev) => ({ ...prev, ...clean }));
    setErrors((prev) => {
      const keys = Object.keys(clean) as (keyof CertificateFormState)[];
      if (!keys.some((k) => prev[k] || (k === "denominationId" && prev.customAmount))) return prev;
      const next = { ...prev };
      for (const k of keys) delete next[k];
      if (keys.includes("denominationId")) delete next.customAmount;
      return next;
    });
  }

  function validateStep(index: number): CertificateFieldErrors {
    const next: CertificateFieldErrors = {};
    const id = STEPS[index].id;
    if (id === "amount") {
      const problem = amountError(amount, config);
      if (problem) next.customAmount = problem;
    }
    if (id === "message" && layout.messageOverflow) {
      next.message = "Текст не помещается на сертификат — сократите его";
    }
    if (id === "buyer") {
      if (!form.buyerName.trim()) next.buyerName = "Укажите имя";
      if (form.phone.replace(/\D/g, "").length < 10) next.phone = "Укажите корректный телефон";
      if (!isValidEmail(form.email)) next.email = "Укажите корректный email";
      if (form.sendToRecipient) {
        if (!isValidEmail(form.recipientEmail)) next.recipientEmail = "Укажите email получателя";
        const dateProblem = deliveryDateError(form.deliveryDate, localDateString());
        if (dateProblem) next.deliveryDate = dateProblem;
      }
    }
    if (id === "review") {
      if (!form.consent) next.consent = "Нужно согласие на обработку персональных данных";
      if (!form.offer) next.offer = "Нужно принять условия оферты";
    }
    return next;
  }

  /** `delay` covers the step exit animation when the error lives on another step. */
  function focusFirstError(found: CertificateFieldErrors, delay = 0) {
    const key = Object.keys(found)[0];
    if (!key) return;
    window.setTimeout(() => document.getElementById(`${idPrefix}-${key}`)?.focus(), delay);
  }

  function goTo(index: number) {
    movedByUser.current = true;
    setErrors({});
    setStep(index);
  }

  function next() {
    const found = validateStep(step);
    setErrors(found);
    if (Object.keys(found).length) {
      focusFirstError(found);
      return;
    }
    goTo(Math.min(step + 1, STEPS.length - 1));
  }

  async function submit() {
    if (submitting) return;
    for (let i = 0; i < STEPS.length; i++) {
      const found = validateStep(i);
      if (Object.keys(found).length) {
        if (i !== step) goTo(i);
        setErrors(found);
        focusFirstError(found, i !== step ? 350 : 0);
        return;
      }
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/applications", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          booking_type: "certificate",
          city: cityId,
          service: `Подарочный сертификат · ${CERTIFICATE_PRODUCT_LABELS[product]}`,
          customer_name: form.buyerName.trim(),
          phone: form.phone.trim(),
          email: form.email.trim(),
          certificate_design_id: form.designId,
          certificate_shoot_type: form.shootType,
          certificate_product: product,
          certificate_amount: amount,
          certificate_message: form.message.trim() || undefined,
          recipient_name: form.recipientName.trim() || undefined,
          recipient_email: form.sendToRecipient ? form.recipientEmail.trim() : undefined,
          delivery_date: form.sendToRecipient ? form.deliveryDate : undefined,
          consent: true,
          offer_accepted: true,
          consent_version: legalOperator.consentVersion,
          offer_version: legalOperator.offerVersion,
        }),
      });
      const data = (await res.json()) as {
        error?: string;
        message?: string;
        application_id?: string;
        certificate_code?: string;
        certificate_url?: string;
      };
      if (!res.ok || !data.application_id || !data.certificate_code || !data.certificate_url) {
        throw new Error(data.error || "Не удалось оформить сертификат");
      }
      movedByUser.current = true;
      setIssued({
        applicationId: data.application_id,
        code: data.certificate_code,
        url: data.certificate_url,
        message: data.message ?? "",
      });
      toast.success("Сертификат оформлен", {
        description: `Код ${data.certificate_code}. Администратор свяжется с вами для оплаты.`,
      });
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Не удалось оформить сертификат");
    } finally {
      setSubmitting(false);
    }
  }

  function restart() {
    movedByUser.current = true;
    setIssued(null);
    setForm((prev) => ({
      ...initialState(config, product),
      buyerName: prev.buyerName,
      phone: prev.phone,
      email: prev.email,
    }));
    setErrors({});
    setStep(0);
  }

  function changeCity(id: CityId) {
    setCityId(id, true);
  }

  const stepProps = { form, update, errors, config, idPrefix };
  const previewLabel = [
    `Превью сертификата, дизайн «${design.name}»`,
    amount != null ? `номинал ${formatNominal(amount)} рублей` : "номинал не выбран",
    form.recipientName.trim() ? `для: ${form.recipientName.trim()}` : "",
    form.message.trim() ? `поздравление: ${form.message.trim()}` : "",
    issued ? `код ${issued.code}` : "",
  ]
    .filter(Boolean)
    .join(", ");

  return (
    <div className="cert-builder">
      <div ref={previewRef} className="cert-builder-preview">
        <CertificatePreview
          design={design}
          designIndex={designIndex}
          designCount={productDesigns.length}
          runs={layout.runs}
          label={previewLabel}
          debug={debug}
        />
      </div>

      <div className="cosmic-glass cert-builder-panel">
        {issued ? (
          <div className="cert-builder-success" role="status" aria-live="polite">
            <p className="text-sm text-mist">Готово</p>
            <h3 ref={headingRef} tabIndex={-1} className="display mt-2 text-[clamp(1.6rem,3vw,2.2rem)] text-pearl text-balance outline-none">
              Сертификат оформлен
            </h3>
            <p className="mt-4 text-sm text-mist">
              Код сертификата:{" "}
              <span className="text-pearl tracking-[0.18em] tabular-nums">{issued.code}</span>
            </p>
            <p className="mt-4 leading-relaxed text-mist text-pretty">{issued.message}</p>
            <div className="mt-7 flex flex-wrap gap-3">
              <Button href={issued.url} className="!rounded-sm min-h-12 px-6">
                Открыть сертификат
              </Button>
              <Button variant="ghost" className="!rounded-sm min-h-12 px-6" onClick={restart}>
                Оформить ещё один
              </Button>
            </div>
          </div>
        ) : (
          <>
            <div
              id="certificates-aura"
              className="cert-product-tabs scroll-mt-[calc(var(--header-h)+0.75rem)]"
              role="tablist"
              aria-label="Тип подарочного сертификата"
            >
              {PRODUCTS.map((id) => {
                const active = product === id;
                return (
                  <button
                    key={id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    className="cert-product-tab focus-ring"
                    data-active={active ? "" : undefined}
                    onClick={() => selectProduct(id)}
                  >
                    {CERTIFICATE_PRODUCT_LABELS[id]}
                  </button>
                );
              })}
            </div>

            <ol className="cert-steps mt-5" aria-label="Шаги оформления">
              {STEPS.map((s, i) => {
                const state = i === step ? "current" : i < step ? "done" : "todo";
                return (
                  <li key={s.id}>
                    <button
                      type="button"
                      className="cert-step focus-ring"
                      data-state={state}
                      disabled={i > step}
                      aria-current={i === step ? "step" : undefined}
                      onClick={() => goTo(i)}
                    >
                      <span className="cert-step-index tabular-nums">{i + 1}</span>
                      <span className="cert-step-title">{s.title}</span>
                    </button>
                  </li>
                );
              })}
            </ol>

            <div className="mt-6 min-w-0">
              <p className="text-xs text-mist tabular-nums">
                Шаг {step + 1} из {STEPS.length}
              </p>
              <h3
                ref={headingRef}
                tabIndex={-1}
                className="display mt-1 text-[clamp(1.45rem,2.6vw,1.9rem)] text-pearl outline-none"
              >
                {STEPS[step].title}
              </h3>

              <AnimatePresence mode="wait" initial={false}>
                <motion.div
                  key={STEPS[step].id}
                  className="mt-5"
                  initial={reduceMotion ? { opacity: 0 } : { opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: reduceMotion ? 0.1 : 0.18, ease: EASE_OUT }}
                >
                  {STEPS[step].id === "design" ? (
                    <DesignStep
                      {...stepProps}
                      shootTypes={productShootTypes}
                      designs={productDesigns}
                      shootLegend={
                        product === "aura" ? "На что подарок" : "На какую съёмку подарок"
                      }
                    />
                  ) : null}
                  {STEPS[step].id === "amount" ? <AmountStep {...stepProps} /> : null}
                  {STEPS[step].id === "message" ? (
                    <MessageStep
                      {...stepProps}
                      overflow={layout.messageOverflow}
                      compactCopy={product === "aura"}
                    />
                  ) : null}
                  {STEPS[step].id === "buyer" ? (
                    <BuyerStep {...stepProps} cities={cities} cityId={cityId} onCityChange={changeCity} />
                  ) : null}
                  {STEPS[step].id === "review" ? (
                    <ReviewStep {...stepProps} amount={amount} cityName={city.city_name} />
                  ) : null}
                </motion.div>
              </AnimatePresence>
            </div>

            <div className="cert-builder-nav">
              {step > 0 ? (
                <Button variant="ghost" className="!rounded-sm min-h-12 px-6" onClick={() => goTo(step - 1)}>
                  Назад
                </Button>
              ) : (
                <span />
              )}
              {step < STEPS.length - 1 ? (
                <Button className="!rounded-sm min-h-12 px-8" onClick={next}>
                  Далее
                </Button>
              ) : (
                <Button className="!rounded-sm min-h-12 px-8" onClick={submit} disabled={submitting}>
                  {submitting ? "Оформляем…" : "Оформить сертификат"}
                </Button>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
