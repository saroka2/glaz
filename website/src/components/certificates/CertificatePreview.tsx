"use client";

import type { CSSProperties } from "react";
import Image from "next/image";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { CERTIFICATE_FONT_WEIGHT, type CertificateTextRun } from "@/lib/certificates/layout";
import type { CertificateDesign, CertificateTextBox } from "@/lib/types";
import { CERTIFICATE_CSS_FONT } from "@/components/certificates/useCertificateMeasure";

const EASE_OUT = [0.23, 1, 0.32, 1] as const;

export function CertificatePreview({
  design,
  designIndex,
  designCount,
  runs,
  label,
  debug,
}: {
  design: CertificateDesign;
  designIndex: number;
  designCount: number;
  runs: CertificateTextRun[];
  label: string;
  debug: boolean;
}) {
  const reduceMotion = useReducedMotion();

  return (
    <figure className="cert-preview">
      <div
        className="cert-preview-frame"
        style={
          {
            aspectRatio: `${design.width} / ${design.height}`,
            ["--cert-ratio"]: String(design.width / design.height),
          } as CSSProperties
        }
        role="img"
        aria-label={label}
      >
        <AnimatePresence initial={false}>
          <motion.div
            key={design.id}
            className="absolute inset-0"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: reduceMotion ? 0 : 0.22, ease: EASE_OUT }}
          >
            <Image
              src={design.image_url}
              alt=""
              fill
              sizes="(max-width: 1023px) 100vw, 60vw"
              quality={92}
              unoptimized
              priority
              className="object-cover"
            />
          </motion.div>
        </AnimatePresence>

        <svg
          className="absolute inset-0 h-full w-full"
          viewBox={`0 0 ${design.width} ${design.height}`}
          aria-hidden="true"
        >
          {runs.map((run) => {
            const isNominal = run.key === "nominal";
            return (
              <text
                key={run.key}
                x={run.x}
                y={run.y}
                fontSize={run.fontSize}
                fill={run.color}
                textAnchor={run.anchor}
                dominantBaseline="alphabetic"
                style={{
                  fontFamily: isNominal
                    ? "var(--font-hero), Georgia, serif"
                    : CERTIFICATE_CSS_FONT[run.font],
                  fontWeight: isNominal ? 500 : CERTIFICATE_FONT_WEIGHT[run.font],
                  fontVariantNumeric: isNominal ? "tabular-nums" : undefined,
                  letterSpacing: isNominal ? "0.02em" : undefined,
                }}
              >
                {run.text}
              </text>
            );
          })}
          {debug ? (
            <>
              <DebugBox box={design.nominal} />
              <DebugBox box={design.message} />
              <DebugBox box={design.code} />
            </>
          ) : null}
        </svg>
      </div>
      <figcaption className="mt-3 flex items-center justify-between gap-3 text-xs text-mist">
        <span>
          Дизайн «{design.name}» · {designIndex + 1} из {designCount}
        </span>
        <span>Так сертификат будет выглядеть после оформления</span>
      </figcaption>
    </figure>
  );
}

function DebugBox({ box }: { box: CertificateTextBox }) {
  const lines = box.maxLines ?? 1;
  return (
    <g fill="none" strokeWidth={1}>
      {Array.from({ length: lines }, (_, i) => {
        const baseline = box.y + i * (box.lineGap ?? 0);
        return (
          <g key={i}>
            <rect x={box.x} y={baseline - box.fontSize} width={box.width} height={box.fontSize} stroke="#ff3b8d" />
            <line x1={box.x} x2={box.x + box.width} y1={baseline} y2={baseline} stroke="#38e1ff" />
          </g>
        );
      })}
    </g>
  );
}
