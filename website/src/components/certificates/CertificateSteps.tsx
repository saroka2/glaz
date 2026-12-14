"use client";

import Image from "next/image";
import type { City, CityId, CertificateConfig, CertificateDesign, CertificateShootOption } from "@/lib/types";
import { formatNominal } from "@/lib/certificates/layout";
import {
  CERTIFICATE_SHOOT_LABELS,
  localDateString,
  RECIPIENT_NAME_MAX,
} from "@/lib/certificates/validation";

export interface CertificateFormState {
  shootType: CertificateConfig["shootTypes"][number]["id"];
  designId: string;
  denominationId: string;
  customAmount: string;
  recipientName: string;
  message: string;
  buyerName: string;
  phone: string;
  email: string;
  sendToRecipient: boolean;
  recipientEmail: string;
  deliveryDate: string;
  consent: boolean;
  offer: boolean;
}

export type CertificateFieldErrors = Partial<Record<keyof CertificateFormState, string>>;

export interface StepProps {
  form: CertificateFormState;
  update: (patch: Partial<CertificateFormState>) => void;
  errors: CertificateFieldErrors;
  config: CertificateConfig;
  idPrefix: string;
}

export interface DesignStepProps extends StepProps {
  shootTypes: CertificateShootOption[];
  designs: CertificateDesign[];
  shootLegend: string;
}

export function DesignStep({
  form,
  update,
  idPrefix,
  shootTypes,
  designs,
  shootLegend,
}: DesignStepProps) {
  return (
    <div className="grid gap-7">
      <fieldset className="min-w-0">
        <legend className="text-sm text-mist">{shootLegend}</legend>
        <div className="cert-shoot-grid mt-3">
          {shootTypes.map((option) => (
            <label key={option.id} className="cert-option cert-shoot-option">
              <input
                type="radio"
                name={`${idPrefix}-shoot`}
                value={option.id}
                checked={form.shootType === option.id}
                onChange={() => update({ shootType: option.id })}
                className="sr-only"
              />
              <span className="cert-shoot-thumb">
                <Image src={option.image_url} alt="" fill sizes="56px" className="object-cover" />
              </span>
              <span className="min-w-0">
                <span className="block text-sm text-pearl">{option.name}</span>
                <span className="mt-0.5 block text-xs leading-snug text-mist text-pretty">
                  {option.description}
                </span>
              </span>
            </label>
          ))}
        </div>
      </fieldset>

      <fieldset className="min-w-0">
        <legend className="text-sm text-mist">Дизайн сертификата</legend>
        <div className="cert-design-grid mt-3">
          {designs.map((design) => (
            <label key={design.id} className="cert-option cert-design-option">
              <input
                type="radio"
                name={`${idPrefix}-design`}
                value={design.id}
                checked={form.designId === design.id}
                onChange={() => update({ designId: design.id })}
                className="sr-only"
              />
              <span className="cert-design-thumb">
                <Image
                  src={design.image_url}
                  alt=""
                  fill
                  sizes="(max-width: 640px) 48vw, 280px"
                  quality={90}
                  unoptimized
                  className="object-cover"
                />
              </span>
              <span className="block px-1 pb-0.5 pt-2 text-sm text-pearl">{design.name}</span>
            </label>
          ))}
        </div>
      </fieldset>
    </div>
  );
}

export function AmountStep({ form, update, errors, config, idPrefix }: StepProps) {
  const isCustom = config.denominations.find((d) => d.id === form.denominationId)?.amount === null;
  return (
    <div className="grid gap-6">
      <fieldset className="min-w-0">
        <legend className="text-sm text-mist">Номинал</legend>
        <div className="cert-amount-grid mt-3">
          {config.denominations.map((d) => (
            <label key={d.id} className="cert-option cert-amount-option">
              <input
                type="radio"
                name={`${idPrefix}-denomination`}
                value={d.id}
                checked={form.denominationId === d.id}
                onChange={() => update({ denominationId: d.id })}
                className="sr-only"
              />
              <span className="block text-base text-pearl tabular-nums">{d.label}</span>
              <span className="mt-0.5 block text-xs text-mist">{d.hint}</span>
            </label>
          ))}
        </div>
      </fieldset>

      {isCustom ? (
        <Field
          id={`${idPrefix}-customAmount`}
          label="Своя сумма, ₽"
          hint={`${formatNominal(config.minAmount)}–${formatNominal(config.maxAmount)}, кратно ${config.amountStep}`}
          error={errors.customAmount}
        >
          <input
            id={`${idPrefix}-customAmount`}
            type="text"
            inputMode="numeric"
            autoComplete="off"
            placeholder="Например, 7 500"
            className="field text-base tabular-nums"
            value={form.customAmount ? formatNominal(Number(form.customAmount)) : ""}
            aria-invalid={errors.customAmount ? true : undefined}
            onChange={(e) => update({ customAmount: e.target.value.replace(/\D/g, "").slice(0, 7) })}
          />
        </Field>
      ) : null}

      <p className="text-sm leading-relaxed text-mist text-pretty">
        Сумма печатается на сертификате и засчитывается в любую услугу или товар студии.
      </p>
    </div>
  );
}

export function MessageStep({
  form,
  update,
  errors,
  config,
  idPrefix,
  overflow,
  compactCopy = false,
}: StepProps & { overflow: boolean; compactCopy?: boolean }) {
  const left = config.messageMaxLength - form.message.length;
  return (
    <div className="grid gap-5">
      <Field
        id={`${idPrefix}-recipientName`}
        label="Как обратиться к получателю"
        hint={compactCopy ? "Печатается в строке «Для»" : "Необязательно"}
        error={errors.recipientName}
      >
        <input
          id={`${idPrefix}-recipientName`}
          type="text"
          autoComplete="off"
          maxLength={RECIPIENT_NAME_MAX}
          placeholder="Дорогая Аня"
          className="field text-base"
          value={form.recipientName}
          onChange={(e) => update({ recipientName: e.target.value })}
        />
      </Field>

      <Field
        id={`${idPrefix}-message`}
        label="Поздравление"
        hint={`${form.message.length} / ${config.messageMaxLength}`}
        error={errors.message}
      >
        <textarea
          id={`${idPrefix}-message`}
          rows={4}
          maxLength={config.messageMaxLength}
          placeholder="Пусть этот взгляд напомнит, какая вселенная живёт внутри тебя"
          className="field text-base resize-none min-h-28"
          value={form.message}
          aria-describedby={`${idPrefix}-message-note`}
          aria-invalid={errors.message ? true : undefined}
          onChange={(e) => update({ message: e.target.value })}
        />
      </Field>
      <p id={`${idPrefix}-message-note`} className="-mt-2 text-xs leading-relaxed text-mist text-pretty" aria-live="polite">
        {overflow
          ? "Текст не помещается на сертификат — сократите его."
          : left <= 20
            ? `Осталось ${left} символов.`
            : compactCopy
              ? "Короткая фраза — одна‑две строки на макете ауры. Эмодзи не печатаются."
              : "Можно оставить пустым — тогда строки на сертификате останутся для подписи от руки. Эмодзи не печатаются."}
      </p>
    </div>
  );
}

export function BuyerStep({
  form,
  update,
  errors,
  idPrefix,
  cities,
  cityId,
  onCityChange,
}: StepProps & { cities: City[]; cityId: CityId; onCityChange: (id: CityId) => void }) {
  return (
    <div className="grid gap-5">
      <div className="grid gap-5 sm:grid-cols-2">
        <Field id={`${idPrefix}-buyerName`} label="Ваше имя *" error={errors.buyerName}>
          <input
            id={`${idPrefix}-buyerName`}
            type="text"
            autoComplete="name"
            className="field text-base"
            value={form.buyerName}
            aria-invalid={errors.buyerName ? true : undefined}
            onChange={(e) => update({ buyerName: e.target.value })}
          />
        </Field>
        <Field id={`${idPrefix}-phone`} label="Телефон *" error={errors.phone}>
          <input
            id={`${idPrefix}-phone`}
            type="tel"
            inputMode="tel"
            autoComplete="tel"
            className="field text-base"
            value={form.phone}
            aria-invalid={errors.phone ? true : undefined}
            onChange={(e) => update({ phone: e.target.value })}
          />
        </Field>
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <Field id={`${idPrefix}-email`} label="Email *" error={errors.email}>
          <input
            id={`${idPrefix}-email`}
            type="email"
            autoComplete="email"
            className="field text-base"
            value={form.email}
            aria-invalid={errors.email ? true : undefined}
            onChange={(e) => update({ email: e.target.value })}
          />
        </Field>
        <Field id={`${idPrefix}-city`} label="Город студии *">
          <select
            id={`${idPrefix}-city`}
            className="field text-base"
            value={cityId}
            onChange={(e) => onCityChange(e.target.value as CityId)}
          >
            {cities.map((c) => (
              <option key={c.city_id} value={c.city_id}>
                {c.city_name}
              </option>
            ))}
          </select>
        </Field>
      </div>

      <label className="booking-consent flex cursor-pointer items-start gap-3 text-sm text-mist">
        <input
          type="checkbox"
          className="booking-checkbox"
          checked={form.sendToRecipient}
          onChange={(e) => update({ sendToRecipient: e.target.checked })}
        />
        <span className="pt-0.5 leading-relaxed text-pretty">
          Отправить сертификат получателю на email в выбранный день
        </span>
      </label>

      {form.sendToRecipient ? (
        <div className="grid gap-5 sm:grid-cols-2">
          <Field id={`${idPrefix}-recipientEmail`} label="Email получателя *" error={errors.recipientEmail}>
            <input
              id={`${idPrefix}-recipientEmail`}
              type="email"
              autoComplete="off"
              className="field text-base"
              value={form.recipientEmail}
              aria-invalid={errors.recipientEmail ? true : undefined}
              onChange={(e) => update({ recipientEmail: e.target.value })}
            />
          </Field>
          <Field id={`${idPrefix}-deliveryDate`} label="Дата отправки *" error={errors.deliveryDate}>
            <input
              id={`${idPrefix}-deliveryDate`}
              type="date"
              min={localDateString()}
              className="field text-base"
              value={form.deliveryDate}
              aria-invalid={errors.deliveryDate ? true : undefined}
              onChange={(e) => update({ deliveryDate: e.target.value })}
            />
          </Field>
        </div>
      ) : (
        <p className="-mt-1 text-xs leading-relaxed text-mist text-pretty">
          Без отметки сертификат придёт вам — сможете вручить сами или распечатать.
        </p>
      )}
    </div>
  );
}

export function ReviewStep({
  form,
  update,
  errors,
  config,
  idPrefix,
  amount,
  cityName,
}: StepProps & { amount: number | null; cityName: string }) {
  const design = config.designs.find((d) => d.id === form.designId);
  const rows: [string, string][] = [
    ["Съёмка", CERTIFICATE_SHOOT_LABELS[form.shootType]],
    ["Дизайн", design ? `«${design.name}»` : "—"],
    ["Номинал", amount != null ? `${formatNominal(amount)} ₽` : "—"],
    ["Получатель", form.recipientName.trim() || "—"],
    ["Поздравление", form.message.trim() || "Без текста"],
    [
      "Отправка",
      form.sendToRecipient
        ? `${form.recipientEmail.trim()} · ${formatDate(form.deliveryDate)}`
        : `Вам на ${form.email.trim()}`,
    ],
    ["Город", cityName],
    ["Покупатель", `${form.buyerName.trim()} · ${form.phone.trim()}`],
  ];

  return (
    <div className="grid gap-6">
      <dl className="cert-review">
        {rows.map(([term, value]) => (
          <div key={term} className="cert-review-row">
            <dt className="text-mist">{term}</dt>
            <dd className="min-w-0 break-words text-pearl text-pretty">{value}</dd>
          </div>
        ))}
      </dl>

      <p className="text-sm leading-relaxed text-mist text-pretty">
        Оплата не на сайте: администратор свяжется с вами, подтвердит заказ и
        пришлёт реквизиты. Сертификат станет действительным после оплаты.
      </p>

      <div className="grid gap-4">
        <ConsentCheckbox
          id={`${idPrefix}-consent`}
          checked={form.consent}
          error={errors.consent}
          onChange={(consent) => update({ consent })}
        >
          Даю{" "}
          <LegalLink href="/consent">согласие на обработку персональных данных</LegalLink>
          . Ознакомлен(а) с <LegalLink href="/privacy">Политикой обработки ПДн</LegalLink>.
        </ConsentCheckbox>
        <ConsentCheckbox
          id={`${idPrefix}-offer`}
          checked={form.offer}
          error={errors.offer}
          onChange={(offer) => update({ offer })}
        >
          Принимаю условия <LegalLink href="/offer">публичной оферты</LegalLink> и{" "}
          <LegalLink href="/terms">пользовательского соглашения</LegalLink>.
        </ConsentCheckbox>
      </div>
    </div>
  );
}

function formatDate(value: string) {
  if (!value) return "—";
  const [y, m, d] = value.split("-");
  return `${d}.${m}.${y}`;
}

function LegalLink({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <a href={href} target="_blank" rel="noreferrer" className="text-pearl underline underline-offset-4">
      {children}
    </a>
  );
}

function ConsentCheckbox({
  id,
  checked,
  error,
  onChange,
  children,
}: {
  id: string;
  checked: boolean;
  error?: string;
  onChange: (checked: boolean) => void;
  children: React.ReactNode;
}) {
  return (
    <div>
      <label htmlFor={id} className="booking-consent flex cursor-pointer items-start gap-3 text-sm text-mist">
        <input
          id={id}
          type="checkbox"
          className="booking-checkbox"
          checked={checked}
          aria-invalid={error ? true : undefined}
          onChange={(e) => onChange(e.target.checked)}
        />
        <span className="pt-0.5 leading-relaxed text-pretty">{children}</span>
      </label>
      {error ? (
        <p className="field-error mt-2" role="alert">
          {error}
        </p>
      ) : null}
    </div>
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
        {hint ? <span className="text-xs text-mist/70 tabular-nums">{hint}</span> : null}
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
